#!/usr/bin/env python3
"""Genera imágenes con un Fooocus que corre en Google Colab, por su link de Gradio.

Uso:
  python fooocus.py inspect  --host https://XXXX.gradio.live
  python fooocus.py generate --host https://XXXX.gradio.live --prompt "..." [opciones]

No fija ningún número interno: lee /config del servidor, busca el botón
Generate y sus dos pasos ("set task" y "generate") y encuentra cada control
por su elem_id, su etiqueta o su id. Necesita el paquete websockets.
"""
import argparse, asyncio, base64, datetime, json, mimetypes, os, random, re, string, sys
import urllib.parse, urllib.request

try:
    import websockets
except ImportError:
    raise SystemExit("Falta el paquete websockets: pip install websockets")


def get(url):
    with urllib.request.urlopen(url, timeout=60) as r:
        return r.read()


def find_steps(cfg):
    comps = {c["id"]: c for c in cfg["components"]}
    btn = next(c["id"] for c in cfg["components"]
               if c.get("props", {}).get("elem_id") == "generate_button")
    deps = list(enumerate(cfg["dependencies"]))
    chain = [(i, d) for i, d in deps if btn in d["targets"]
             or any(isinstance(t, list) and t and t[0] == btn for t in d["targets"])]
    # "set task": el paso del botón con más entradas (todos los controles)
    set_i, set_d = max(chain, key=lambda x: len(x[1]["inputs"]))
    # "generate": el paso que corre justo después de "set task"
    gen_i, gen_d = next((i, d) for i, d in deps if d.get("trigger_after") == set_i)
    return comps, set_i, set_d, gen_i, gen_d


def describe(comps, dep):
    rows = []
    for pos, cid in enumerate(dep["inputs"]):
        c = comps[cid]
        p = c.get("props", {})
        choices = p.get("choices")
        if choices:
            choices = [ch[1] if isinstance(ch, (list, tuple)) else ch for ch in choices]
        value = p.get("value")
        if isinstance(value, str) and len(value) > 80:
            value = value[:80] + "…"
        rows.append({"pos": pos, "id": cid, "type": c.get("type"), "label": p.get("label"),
                     "elem_id": p.get("elem_id"), "visible": p.get("visible", True),
                     "value": value, "choices": choices})
    return rows


def index_keys(comps, dep):
    """Mapa de elem_id, etiqueta e id (como texto) a id de componente. La primera aparición gana."""
    keys = {}
    for cid in dep["inputs"]:
        p = comps[cid].get("props", {})
        for k in (p.get("elem_id"), p.get("label"), str(cid)):
            if k and k not in keys:
                keys[k] = cid
    return keys


def pick_choice(comp, wanted):
    for ch in comp.get("props", {}).get("choices", []):
        val = ch[1] if isinstance(ch, (list, tuple)) else ch
        if str(val).startswith(wanted):
            return val
    raise SystemExit(f"No encontré la opción {wanted!r} en {comp.get('props', {}).get('label')!r}")


def data_url(path):
    mime = mimetypes.guess_type(path)[0] or "image/png"
    with open(path, "rb") as f:
        return f"data:{mime};base64," + base64.b64encode(f.read()).decode()


def parse_value(text):
    try:
        return json.loads(text)
    except ValueError:
        return text


def split_kv(item, flag):
    if "=" not in item:
        raise SystemExit(f"{flag} espera CLAVE=VALOR, recibí {item!r}")
    return item.split("=", 1)


def build_inputs(comps, dep, args):
    keys = index_keys(comps, dep)

    def cid_for(key):
        if key not in keys:
            raise SystemExit(f"Este Fooocus no tiene el control {key!r}; revisa la salida de inspect")
        return keys[key]

    data = {cid: comps[cid].get("props", {}).get("value") for cid in dep["inputs"]}
    seed = str(args.seed if args.seed is not None else random.randint(1, 2**31 - 1))
    base = {
        "positive_prompt": args.prompt,
        "negative_prompt": args.negative,
        "Image Number": args.n,
        "Seed": seed,
        "Performance": args.performance,
    }
    for k, v in base.items():
        data[cid_for(k)] = v
    if args.styles is not None:
        data[cid_for("Selected Styles")] = [s.strip() for s in args.styles.split(",") if s.strip()]
    if args.aspect:
        cid = cid_for("Aspect Ratios")
        data[cid] = pick_choice(comps[cid], args.aspect)
    for item in args.set or []:
        k, v = split_kv(item, "--set")
        data[cid_for(k)] = parse_value(v)
    for item in args.image or []:
        k, path = split_kv(item, "--image")
        data[cid_for(k)] = data_url(path)
    for item in args.sketch or []:
        k, paths = split_kv(item, "--sketch")
        image, mask = paths.split(",", 1)
        data[cid_for(k)] = {"image": data_url(image), "mask": data_url(mask)}
    return [data[cid] for cid in dep["inputs"]], seed


async def call(ws_url, fn_index, payload, session):
    last = None
    async with websockets.connect(ws_url, max_size=None, open_timeout=60, ping_interval=None) as ws:
        while True:
            msg = json.loads(await asyncio.wait_for(ws.recv(), timeout=1800))
            kind = msg.get("msg")
            if kind == "send_hash":
                await ws.send(json.dumps({"fn_index": fn_index, "session_hash": session}))
            elif kind == "send_data":
                await ws.send(json.dumps({"fn_index": fn_index, "session_hash": session,
                                          "data": payload, "event_data": None}))
            elif kind == "process_generating":
                last = msg.get("output")
            elif kind == "process_completed":
                out = msg.get("output") or last or {}
                if out.get("error"):
                    raise SystemExit(f"Error del servidor: {out['error']}")
                return out
            elif kind == "queue_full":
                raise SystemExit("La cola está llena; prueba en un rato")


def gallery_files(output, comps, gen_d):
    files = []
    for cid, value in zip(gen_d["outputs"], output.get("data", [])):
        if comps[cid].get("type") != "gallery" or not value:
            continue
        if isinstance(value, dict):
            value = value.get("value") or []
        for item in value:
            if isinstance(item, (list, tuple)):
                item = item[0]
            name = item.get("name") if isinstance(item, dict) else item
            if name and name not in files:
                files.append(name)
    return files


def log_files(host):
    """Respaldo: las imágenes del día según outputs/<fecha>/log.html."""
    day = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d")
    try:
        html = get(f"{host}/file=/content/Fooocus/outputs/{day}/log.html").decode("utf8", "ignore")
    except Exception:
        return []
    return [f"/content/Fooocus/outputs/{day}/{n}" for n in sorted(set(re.findall(r"[\w\-]+\.png", html)))]


async def generate(host, args):
    cfg = json.loads(get(host + "/config"))
    comps, set_i, set_d, gen_i, gen_d = find_steps(cfg)
    payload, seed = build_inputs(comps, set_d, args)
    ws_url = host.replace("https://", "wss://").replace("http://", "ws://") + "/queue/join"
    session = "".join(random.choices(string.ascii_lowercase + string.digits, k=11))
    before = set(log_files(host))
    await call(ws_url, set_i, payload, session)       # 1) carga la tarea
    out = await call(ws_url, gen_i, [None], session)  # 2) la ejecuta, misma sesión
    files = gallery_files(out, comps, gen_d) or [f for f in log_files(host) if f not in before]
    if not files:
        raise SystemExit("Terminó sin imágenes; revisa la salida de Colab")
    os.makedirs(args.out, exist_ok=True)
    print(f"seed {seed}", file=sys.stderr)
    for i, name in enumerate(files, 1):
        dest = os.path.join(args.out, f"fooocus_{seed}_{i}{os.path.splitext(name)[1] or '.png'}")
        urllib.request.urlretrieve(f"{host}/file={urllib.parse.quote(name)}", dest)
        print(dest)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    ins = sub.add_parser("inspect", help="lista los controles que recibe Generate")
    ins.add_argument("--host", required=True)
    ins.add_argument("--find", help="muestra solo los que contengan este texto")

    gen = sub.add_parser("generate", help="genera imágenes")
    gen.add_argument("--host", required=True)
    gen.add_argument("--prompt", required=True)
    gen.add_argument("--negative", default="")
    gen.add_argument("--n", type=int, default=1, help="cantidad de imágenes")
    gen.add_argument("--seed", type=int)
    gen.add_argument("--aspect", default="1024×1024", help="ej. 1024×1024, 896×1152")
    gen.add_argument("--performance", default="Speed", help="Speed, Quality, Extreme Speed...")
    gen.add_argument("--styles", help="lista separada por comas; vacío = sin estilos")
    gen.add_argument("--set", action="append", help="CONTROL=VALOR (VALOR en JSON o texto)")
    gen.add_argument("--image", action="append", help="CONTROL=ruta.png (imagen como data URL)")
    gen.add_argument("--sketch", action="append", help="CONTROL=imagen.png,mascara.png (Inpaint)")
    gen.add_argument("--out", default="fooocus_salida")
    args = ap.parse_args()

    host = args.host.rstrip("/")
    if args.cmd == "inspect":
        cfg = json.loads(get(host + "/config"))
        comps, set_i, set_d, gen_i, _ = find_steps(cfg)
        print(f"set task = fn_index {set_i}, generate = fn_index {gen_i}", file=sys.stderr)
        for row in describe(comps, set_d):
            if not args.find or args.find.lower() in json.dumps(row, ensure_ascii=False).lower():
                print(json.dumps(row, ensure_ascii=False))
    else:
        asyncio.run(generate(host, args))


if __name__ == "__main__":
    main()
