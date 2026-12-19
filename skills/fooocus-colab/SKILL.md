---
name: fooocus-colab
description: Genera imágenes con un Fooocus que el usuario tiene corriendo en Google Colab, usando el link público de Gradio (https://….gradio.live) que te pasa. Úsala cuando te pidan imágenes con Fooocus o te pasen un link gradio.live de Fooocus, también con imagen de referencia (Image Prompt) o repintando una zona (Inpaint).
---

# Fooocus en Colab por su link de Gradio

El usuario levanta Fooocus en Google Colab y te pasa el link `https://XXXX.gradio.live`. Fooocus no tiene una API REST oficial, pero ese link expone la cola de Gradio (versión 3): tú cargas los controles de la interfaz con el pedido y descargas las imágenes. El script `scripts/fooocus.py` hace todo eso.

## Antes de empezar

- Pide el link si no te lo dieron. Cambia cada vez que Colab se reinicia y deja de funcionar cuando Colab se desconecta: si falla la conexión, pide uno nuevo.
- El script necesita Python 3 y el paquete `websockets` (`pip install websockets`).
- Quien tenga el link comparte la cola: si hay otra generación en curso, la tuya espera.

## Generar

```bash
python scripts/fooocus.py generate --host https://XXXX.gradio.live \
  --prompt "a small red lighthouse on a rocky cliff at sunset, watercolor" \
  --n 2 --aspect 1024×1024 --performance Speed --out fooocus_salida
```

- `--prompt` en inglés suele dar mejores resultados; tradúcelo si el usuario escribe en otro idioma.
- `--negative`: lo que no debe aparecer.
- `--n`: cantidad de imágenes. `--seed`: semilla fija para repetir o variar una imagen; el script imprime la semilla usada.
- `--aspect`: el comienzo de una opción de "Aspect Ratios", como `1024×1024`, `896×1152` (vertical) o `1152×896` (horizontal). Usa el signo `×`.
- `--performance`: `Speed` (alrededor de un minuto por imagen en una T4), `Quality` o `Extreme Speed`, según lo que liste `inspect`.
- `--styles`: estilos separados por comas, por ejemplo `"Fooocus V2,Fooocus Sharp"`. `--styles ""` quita todos.
- `--out`: carpeta donde quedan las imágenes. Guárdalas donde el usuario pida y muéstraselas.

Para variar una imagen que le gustó, repite el pedido con la misma `--seed` y cambia solo lo que pidió.

## Ver los controles

Los nombres e ids cambian entre versiones de Fooocus. Para ver qué recibe Generate:

```bash
python scripts/fooocus.py inspect --host https://XXXX.gradio.live
python scripts/fooocus.py inspect --host https://XXXX.gradio.live --find Weight
```

Cada línea trae `pos`, `id`, `type`, `label`, `elem_id`, `value` y `choices`. Para cambiar cualquier control usa `--set CONTROL=VALOR`, donde CONTROL es el `elem_id`, la etiqueta o el `id`, y VALOR va en JSON (`true`, `0.8`, `"texto"`). Si varios controles comparten etiqueta (hay varios llamados "Image"), usa el `id`.

## Imagen de referencia (Image Prompt)

1. Con `inspect`, encuentra:
   - el checkbox con etiqueta "Input Image";
   - un textbox oculto (`visible: false`) cuyo valor por defecto es `"uov"`: es la pestaña activa;
   - los espacios de Image Prompt: cada uno es una imagen seguida de sus controles "Stop At", "Weight" y un radio con opciones como `ImagePrompt`, `FaceSwap`, `PyraCanny` y `CPDS` (prueba `--find ImagePrompt`).
2. Genera con esos ids:

```bash
python scripts/fooocus.py generate --host https://XXXX.gradio.live --prompt "..." \
  --set "Input Image=true" --set '<id pestaña>="ip"' \
  --image "<id imagen>=referencia.png" --set "<id weight>=0.8" --set "<id stop>=0.6" \
  --set '<id tipo>="ImagePrompt"'
```

Usa `ImagePrompt` para estilo o personaje, `FaceSwap` para mantener una cara, `PyraCanny` para seguir bordes y composición, y `CPDS` para seguir la estructura.

## Repintar una zona (Inpaint)

1. Con `inspect`, encuentra el lienzo de Inpaint (una imagen con `elem_id` `inpaint_canvas` o parecida), el textbox `inpaint_additional_prompt` y, como en Image Prompt, el checkbox "Input Image" y el textbox oculto de la pestaña.
2. Arma una máscara del mismo tamaño que la imagen: blanco donde hay que repintar y negro donde no. Si el usuario solo describe la zona, créala tú, por ejemplo con Pillow.
3. Genera:

```bash
python scripts/fooocus.py generate --host https://XXXX.gradio.live --prompt "brown leather jacket" \
  --set "Input Image=true" --set '<id pestaña>="inpaint"' \
  --sketch "<id lienzo>=imagen.png,mascara.png" \
  --set 'inpaint_additional_prompt="brown leather jacket"'
```

Para combinar Inpaint con una referencia, carga también un espacio de Image Prompt; algunas versiones tienen un checkbox para mezclar los dos.

## Si algo falla

| Síntoma | Qué hacer |
| --- | --- |
| No conecta o da 404 | Colab se desconectó o el link cambió. Pide el link nuevo. |
| "La cola está llena" o espera mucho | Hay otra generación en curso. Espera y reintenta. |
| "Este Fooocus no tiene el control …" | Corre `inspect` y usa el nombre o id que tenga esta versión. |
| "Terminó sin imágenes" | Revisa el pedido y pide al usuario que mire la salida de la celda en Colab. |
| Error del servidor con una imagen | La imagen debe ser PNG o JPG; para Inpaint, imagen y máscara del mismo tamaño. |

Referencia general de cómo hablar con apps de Gradio: https://gradio.app/guides/getting-started-with-the-python-client (describe versiones nuevas; Fooocus usa la cola por websocket de Gradio 3, que es la que implementa este script).
