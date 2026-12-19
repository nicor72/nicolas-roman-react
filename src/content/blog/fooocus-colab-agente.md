---
title: Cómo correr Fooocus gratis en Google Colab y usarlo con un agente
description: Levanta Fooocus en una GPU gratuita de Google Colab, pásale el link a tu agente y pídele las imágenes que quieras, sin instalar nada.
date: 2026-12-19
lang: es
key: fooocus-colab
tags: [Fooocus, Google Colab, Stable Diffusion, Agentes]
---

> **Si no quieres leer:** todo está en [esta skill](https://github.com/nicor72/nicolas-roman-react/tree/master/skills/fooocus-colab). Pásasela a tu agente favorito junto con tu link de Fooocus.

Con una cuenta de Google y unos 15 minutos puedes tener Fooocus generando imágenes en una GPU gratuita de Colab, y después pedirle imágenes a un agente.

[Fooocus](https://github.com/lllyasviel/Fooocus) es una interfaz sencilla para Stable Diffusion XL: escribes un prompt, eliges un estilo y genera. Tu computador no necesita GPU, porque todo corre en Google Colab. La guía tiene tres partes:

1. Levantar Fooocus en Colab a mano (lo principal).
2. Pasarle el link a tu agente y pedirle las imágenes.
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

## Paso 3: pasarle el link a tu agente

Copia el link `.gradio.live` y pégaselo a tu agente junto con lo que quieres. Sirve cualquier agente que pueda ejecutar código y conectarse a internet. Algunos pedidos que funcionan:

- "Este es mi Fooocus: `https://xxxx.gradio.live`. Genera 2 imágenes de un faro rojo en un acantilado al atardecer, estilo acuarela, en 1024×1024."
- "Hazme 4 versiones en formato vertical, en modo Quality."
- "Me gusta la segunda. Usa la misma semilla y cambia solo el cielo por una tormenta."
- "Sácale los estilos y prueba con un look de cómic europeo, con tinta y colores pastel."

El agente te devuelve las imágenes y puede guardarlas donde le digas. Si Colab se desconecta, el link deja de funcionar: vuelve a ejecutar la celda y pásale el link nuevo.

Por dentro, Fooocus no trae una API oficial, así que el agente habla directo con el link de Gradio: llena los mismos controles de la interfaz con tu pedido y descarga las imágenes terminadas. Lo hace con un pequeño script que escribe por su cuenta, sin que tengas que instalar nada.

Si tu agente no sabe cómo hablar con un link de Gradio, pásale también la [guía oficial del cliente de Python de Gradio](https://gradio.app/guides/getting-started-with-the-python-client) junto con el link. Fooocus usa una versión antigua de Gradio, así que puede que el agente tenga que adaptar algunos detalles.

### Con una imagen de referencia o repintando una zona

Fooocus también tiene Image Prompt (usar una imagen como referencia) e Inpaint (repintar solo una parte). El agente puede usarlos si le pasas la imagen:

- "Usa esta imagen como referencia de personaje y genéralo de perfil y de espalda, con la misma ropa."
- "En esta imagen, repinta solo la chaqueta para que sea de cuero café y deja el resto igual."

Para Inpaint, el agente arma la máscara de la zona que le describes.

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

Con el link en la mano, Claude genera las imágenes como en el Paso 3.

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
| El agente se queda esperando | Hay otra generación en la cola | Espera; con el modo Speed cada imagen tarda alrededor de un minuto en una T4 |
| El agente no encuentra un control | Otra versión de Fooocus lo nombra distinto | Pídele que revise los controles del link y use el nombre nuevo |

Con esto tienes un generador de imágenes gratuito que puedes usar desde el navegador o desde tu agente. Cuando lo apagues, solo pierdes el link: la próxima vez ejecutas la celda de nuevo y sigues donde quedaste.
