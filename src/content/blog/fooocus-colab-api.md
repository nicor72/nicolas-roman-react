---
title: Cómo correr Fooocus gratis en Google Colab y usarlo por API
description: Levanta Fooocus en una GPU gratuita de Google Colab y genera imágenes desde el navegador, desde un script de Python o desde un agente.
date: 2026-12-19
lang: es
tags: [Fooocus, Google Colab, Stable Diffusion, Python, Agentes]
---

Con una cuenta de Google y unos 15 minutos puedes tener Fooocus generando imágenes en una GPU gratuita de Colab, y después pedirle imágenes desde un script o un agente.

[Fooocus](https://github.com/lllyasviel/Fooocus) es una interfaz sencilla para Stable Diffusion XL: escribes un prompt, eliges un estilo y genera. Tu computador no necesita GPU, porque todo corre en Google Colab. La guía tiene tres partes:

1. Levantar Fooocus en Colab a mano (lo principal).
2. Pedirle imágenes desde un agente, que maneja la API por ti (y el script que usa, por si quieres correrlo tú).
3. Opcional: manejar Colab desde Claude Code con su servidor MCP, para quien quiera ir más allá.

## Paso 1: abrir el cuaderno y poner la celda que funciona hoy

El cuaderno oficial sirve de base, pero su celda original falla en el Colab actual, que trae una versión de Python más nueva de la que Fooocus soporta. La celda de abajo crea un Python 3.10 aparte con `uv` y arranca Fooocus con él.

1. Abre el [cuaderno oficial de Fooocus en Colab](https://colab.research.google.com/github/lllyasviel/Fooocus/blob/main/fooocus_colab.ipynb), el que enlaza el README del [repositorio de Fooocus](https://github.com/lllyasviel/Fooocus).
2. Ve a **Archivo → Guardar una copia en Drive**, así trabajas en tu propia copia.
3. Ve a **Entorno de ejecución → Cambiar tipo de entorno de ejecución** y elige **GPU T4**.
4. Borra el contenido de la celda y pega este:

```python
!pip install -q uv
%cd /content
!rm -rf Fooocus && git clone -q https://github.com/lllyasviel/Fooocus.git
%cd /content/Fooocus
!uv venv --seed --python 3.10 /content/py310
!/content/py310/bin/python -m pip install -q pygit2==1.15.1 supervision
!/content/py310/bin/python -m pip install -q -r requirements_versions.txt
!/content/py310/bin/python -m pip install -q fastapi==0.104.1 starlette==0.27.0 pydantic==2.8.2
!MPLBACKEND=Agg /content/py310/bin/python entry_with_update.py --share --always-high-vram
```

5. Ve a **Entorno de ejecución → Ejecutar todas**.

> **Opcional:** si usas Claude Code, Claude puede hacer este paso por ti en tu cuaderno. La sección [Opcional: manejar Colab desde Claude Code](#opcional-manejar-colab-desde-claude-code), al final, explica cómo.

Las versiones fijas de `fastapi`, `starlette` y `pydantic` evitan un choque con la versión de Gradio que usa Fooocus. `MPLBACKEND=Agg` evita un error de gráficos en un entorno sin pantalla.

Para las ediciones Anime o Realistic, agrega `--preset anime` o `--preset realistic` al final de la última línea.

## Paso 2: esperar el link y abrir Fooocus

Cuando la instalación termina, la salida de la celda muestra un link público que termina en `.gradio.live`. Ábrelo en el navegador y tendrás Fooocus listo para generar.

```text
Running on public URL: https://xxxxxxxxxxxxxxxxxx.gradio.live
```

La primera vez tarda más, porque descarga el modelo base (unos 7 GB). Ten en cuenta cómo funciona Colab gratis:

- **La pestaña debe quedar abierta.** Si la cierras o Colab detecta inactividad, desconecta el entorno y Fooocus se apaga.
- **Una GPU a la vez.** La cuenta gratuita no deja tener dos cuadernos con GPU al mismo tiempo, y hay un límite diario de uso.
- **El link cambia en cada arranque** y muere cuando Colab desconecta, mucho antes del plazo de 72 horas que anuncia Gradio para los links de `gradio.live`. Cada vez que vuelvas a ejecutar la celda, copia el nuevo.
- **Quien tenga el link puede usar tu Fooocus.** Compártelo solo con quien quieras.

## Opcional: guardar las imágenes en Drive

Fooocus guarda cada imagen en `/content/Fooocus/outputs`, que se borra cuando Colab desconecta. Para conservarlas, conecta tu Drive y haz que esa carpeta apunte a una carpeta de Drive.

Agrega una celda nueva antes de la principal y ejecútala; Colab te pedirá permiso para usar tu Drive:

```python
from google.colab import drive
drive.mount('/content/drive')
```

En la celda principal, justo antes de la última línea (la que arranca Fooocus), agrega:

```python
!mkdir -p /content/drive/MyDrive/fooocus_outputs
!rm -rf /content/Fooocus/outputs && ln -s /content/drive/MyDrive/fooocus_outputs /content/Fooocus/outputs
```

Desde ahí, cada imagen queda también en la carpeta **fooocus_outputs** de tu Drive, ordenada por día.

## Paso 3: pedirle imágenes desde un agente

Lo más simple es pegarle el link de Gradio a tu agente y pedirle lo que quieres, por ejemplo "genera 2 imágenes de X en este Fooocus". Fooocus no trae una API REST oficial, así que el agente escribe y corre por su cuenta un pequeño script en Python que habla con el link. Tú no instalas nada.

Si quieres entender qué hace el agente por dentro, o generar desde tu propia terminal, abajo está ese script.

### Cómo funciona por dentro

- **La configuración está en `/config`.** Ahí aparecen todos los controles de la interfaz y los pasos que se ejecutan al apretar cada botón.
- **El botón Generate dispara una cadena de pasos.** Los dos que importan son "set task", que recibe unos 150 valores (prompt, estilos, tamaño, semilla y el resto de los controles), y "generate", que ejecuta esa tarea.
- **Los pasos se piden por la cola de Gradio**, un websocket en `/queue/join`. Cada paso se identifica con un número (`fn_index`) y los dos deben ir con el mismo `session_hash`, porque "generate" usa la tarea que dejó "set task" en esa sesión.
- **Las imágenes terminadas** vuelven como rutas en la galería de salida y se bajan con `<link>/file=<ruta>`. También quedan listadas en `outputs/<fecha>/log.html`.

Los números de cada paso y de cada control pueden cambiar entre versiones de Fooocus. Por eso el script no los fija: los lee desde `/config` en cada ejecución y busca los controles por su nombre.

### El script

Guárdalo como `fooocus_api.py`. Si lo corres tú, necesitas el paquete `websockets` (`pip install websockets`), porque Fooocus recibe los pedidos por un websocket.

```python
#!/usr/bin/env python3
"""Genera imágenes con un Fooocus que corre en Colab (link gradio.live).

Uso:
  python fooocus_api.py --host https://XXXX.gradio.live \
      --prompt "a lighthouse on a cliff at sunset, watercolor" --n 1

No fija ningún número interno: lee /config del servidor y busca solo
el botón Generate y sus dos pasos ("set task" y "generate").
"""
import argparse, asyncio, json, os, random, string, urllib.parse, urllib.request

import websockets


def get_json(url):
    with urllib.request.urlopen(url, timeout=60) as r:
        return json.load(r)


def find_steps(cfg):
    comps = {c["id"]: c for c in cfg["components"]}
    btn = next(c["id"] for c in cfg["components"]
               if c["props"].get("elem_id") == "generate_button")
    deps = list(enumerate(cfg["dependencies"]))
    chain = [(i, d) for i, d in deps if btn in d["targets"]]
    # "set task": el paso del botón con más entradas (todos los controles)
    set_i, set_d = max(chain, key=lambda x: len(x[1]["inputs"]))
    # "generate": el paso que corre justo después de "set task"
    gen_i, gen_d = next((i, d) for i, d in deps if d.get("trigger_after") == set_i)
    return comps, set_i, set_d, gen_i, gen_d


def pick_choice(comp, wanted):
    """Busca una opción de radio/dropdown que empiece con el texto dado."""
    for ch in comp["props"].get("choices", []):
        val = ch[1] if isinstance(ch, (list, tuple)) else ch
        if str(val).startswith(wanted):
            return val
    raise SystemExit(f"No encontré la opción {wanted!r}")


def build_inputs(comps, dep, args):
    # Controles por elem_id o por etiqueta, que no cambian entre arranques
    by_key = {}
    for i in dep["inputs"]:
        p = comps[i]["props"]
        for k in (p.get("elem_id"), p.get("label")):
            if k and k not in by_key:
                by_key[k] = i
    over = {
        "positive_prompt": args.prompt,
        "negative_prompt": args.negative,
        "Image Number": args.n,
        "Seed": str(args.seed if args.seed is not None else random.randint(1, 2**31 - 1)),
        "Performance": args.performance,
    }
    if args.styles is not None:
        over["Selected Styles"] = [s.strip() for s in args.styles.split(",") if s.strip()]
    if args.aspect:
        over["Aspect Ratios"] = pick_choice(comps[by_key["Aspect Ratios"]], args.aspect)
    data = {i: comps[i]["props"].get("value") for i in dep["inputs"]}
    for k, v in over.items():
        if k not in by_key:
            raise SystemExit(f"Este Fooocus no tiene el control {k!r}")
        data[by_key[k]] = v
    return [data[i] for i in dep["inputs"]], over["Seed"]


async def call(ws_url, fn_index, payload, session):
    last = None
    async with websockets.connect(ws_url, max_size=None, open_timeout=60,
                                  ping_interval=None) as ws:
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
    """Rutas de las imágenes terminadas, sacadas de la galería de salida."""
    files = []
    for comp_id, value in zip(gen_d["outputs"], output.get("data", [])):
        if comps[comp_id]["type"] != "gallery" or not value:
            continue
        if isinstance(value, dict):  # actualización tipo {"value": [...]}
            value = value.get("value") or []
        for item in value:
            if isinstance(item, (list, tuple)):
                item = item[0]
            name = item.get("name") if isinstance(item, dict) else item
            if name and name not in files:
                files.append(name)
    return files


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--host", required=True, help="https://XXXX.gradio.live")
    ap.add_argument("--prompt", required=True)
    ap.add_argument("--negative", default="")
    ap.add_argument("--n", type=int, default=1, help="cantidad de imágenes")
    ap.add_argument("--seed", type=int)
    ap.add_argument("--aspect", default="1024×1024", help="ej. 1024×1024, 1152×896")
    ap.add_argument("--performance", default="Speed", help="Speed, Quality, Extreme Speed...")
    ap.add_argument("--styles", help="lista separada por comas; vacío = sin estilos")
    ap.add_argument("--out", default="salida")
    args = ap.parse_args()

    host = args.host.rstrip("/")
    cfg = get_json(host + "/config")
    comps, set_i, set_d, gen_i, gen_d = find_steps(cfg)
    payload, seed = build_inputs(comps, set_d, args)

    ws_url = host.replace("https://", "wss://").replace("http://", "ws://") + "/queue/join"
    session = "".join(random.choices(string.ascii_lowercase + string.digits, k=11))
    await call(ws_url, set_i, payload, session)        # 1) carga la tarea
    out = await call(ws_url, gen_i, [None], session)   # 2) la ejecuta (mismo session_hash)

    os.makedirs(args.out, exist_ok=True)
    files = gallery_files(out, comps, gen_d)
    if not files:
        raise SystemExit("Terminó sin imágenes; revisa el log de Colab")
    for i, name in enumerate(files, 1):
        dest = os.path.join(args.out, f"fooocus_{seed}_{i}.png")
        urllib.request.urlretrieve(f"{host}/file={urllib.parse.quote(name)}", dest)
        print(dest)


if __name__ == "__main__":
    asyncio.run(main())
```

### Ejemplo de uso

```bash
python fooocus_api.py --host https://xxxxxxxxxxxxxxxxxx.gradio.live \
  --prompt "a small red lighthouse on a rocky cliff at sunset, soft watercolor illustration" \
  --n 1 --out salida
```

Con el modo Speed, una imagen de 1024×1024 tarda alrededor de un minuto en una T4. El script imprime la ruta de cada imagen guardada. Las opciones `--aspect`, `--performance`, `--seed`, `--negative` y `--styles` cambian lo mismo que sus controles en la interfaz; si no las pasas, usa los valores por defecto de Fooocus.

Quien más use el mismo link comparte la cola: si hay otra generación en curso, la tuya espera su turno.

### Funciones avanzadas

Para cosas como Image Prompt (usar una imagen de referencia) o Inpaint (repintar una zona con una máscara), el agente puede leer `/config`, buscar esos controles por su etiqueta (por ejemplo "Input Image") y agregarlos a los valores de "set task" del mismo modo.

## Opcional: manejar Colab desde Claude Code

Si usas Claude Code, el servidor MCP de Colab le deja ejecutar celdas en tu cuaderno, así que Claude puede instalar Fooocus, arrancarlo y leer el link por ti. Igual necesitas el computador encendido y la pestaña de Colab abierta en el navegador, por eso el camino manual sigue siendo el principal.

### 1. Instalar uv y el servidor MCP

Instala `uv` con su instalador oficial. En macOS o Linux:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

En Windows (PowerShell):

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

Luego agrega el [servidor MCP de Colab](https://github.com/googlecolab/colab-mcp) a Claude Code para todos tus proyectos:

```bash
claude mcp add -s user colab -- uvx git+https://github.com/googlecolab/colab-mcp
```

Abre tu copia del cuaderno en el navegador, inicia Claude Code y sigue las indicaciones del servidor para conectarlo con esa pestaña. Desde ahí Claude puede leer y ejecutar celdas.

### 2. Lanzar Fooocus en segundo plano

La herramienta que ejecuta celdas (`run_code_cell`) espera a que la celda termine. La celda original de Fooocus nunca termina, porque deja el servidor corriendo, así que Claude se quedaría esperando. La solución es dividirla en tres celdas:

1. Las líneas de instalación de la celda del Paso 1, todas menos la última.
2. Una celda que arranca Fooocus en segundo plano y guarda su salida en un archivo:

```python
import subprocess
log = open('/content/fooocus.log', 'w')
subprocess.Popen(
    ['bash', '-c', 'cd /content/Fooocus && MPLBACKEND=Agg /content/py310/bin/python entry_with_update.py --share --always-high-vram'],
    stdout=log, stderr=subprocess.STDOUT)
```

3. Una celda que busca el link en ese archivo. Si todavía no aparece, Claude la vuelve a ejecutar al rato:

```python
!grep -o "https://[a-z0-9]*\.gradio\.live" /content/fooocus.log | tail -1
```

Para leer lo que imprimió una celda sin volver a ejecutarla, Claude puede usar `get_cells` con la opción `includeOutputs`.

Con el link en la mano, Claude usa el script del Paso 3 para generar.

### 3. Darle instrucciones desde el teléfono con Remote Control

Si dejas Claude Code corriendo con Remote Control, puedes darle instrucciones desde otro lugar, como Claude Duet o Claude Desktop. En la terminal de tu computador, en la carpeta donde quieras trabajar, ejecuta:

```bash
claude remote-control
```

Déjalo corriendo y conecta esa sesión desde la app. Desde ahí puedes pedir algo como "levanta Fooocus en mi Colab y genera 3 imágenes de X". Como el servidor MCP necesita la pestaña de Colab abierta, el computador debe seguir encendido con el navegador abierto.

## Problemas comunes

| Síntoma | Causa probable | Qué hacer |
| --- | --- | --- |
| La celda falla instalando paquetes | Se usó la celda original con el Python de Colab | Usa la celda del Paso 1, que crea su propio Python 3.10 |
| No aparece el link | La instalación o la descarga del modelo sigue en curso | Espera; la primera vez puede tardar varios minutos |
| El link dejó de responder | Colab desconectó el entorno | Vuelve a ejecutar todas las celdas y usa el link nuevo |
| Colab avisa que no hay GPU disponible | Se alcanzó el límite de uso gratuito | Espera unas horas o usa otra cuenta |
| El script se queda esperando | Hay otra generación en la cola | Espera tu turno; cada imagen tarda alrededor de un minuto |
| El script dice que falta un control | Otra versión de Fooocus nombra distinto ese control | Busca el nombre nuevo en `/config` y ajústalo en el script |

Con esto tienes un generador de imágenes gratuito que puedes usar desde el navegador, desde un script o desde un agente. Cuando lo apagues, solo pierdes el link: la próxima vez ejecutas la celda de nuevo y sigues donde quedaste.
