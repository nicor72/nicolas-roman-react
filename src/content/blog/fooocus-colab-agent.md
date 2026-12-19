---
title: How to run Fooocus for free on Google Colab and use it with an agent
description: Start Fooocus on a free Google Colab GPU, give the link to your agent and ask it for the images you want, with nothing to install.
date: 2026-12-19
lang: en
key: fooocus-colab
tags: [Fooocus, Google Colab, Stable Diffusion, Agents]
---

> **If you'd rather not read:** it's all in [this skill](https://github.com/nicor72/nicolas-roman-react/tree/master/skills/fooocus-colab) (written in Spanish, which any agent reads fine). Give it to your favorite agent together with your Fooocus link.

With a Google account and about 15 minutes you can have Fooocus making images on a free Colab GPU, and then ask an agent for images.

[Fooocus](https://github.com/lllyasviel/Fooocus) is a simple interface for Stable Diffusion XL: you write a prompt, pick a style and it generates. Your computer needs no GPU, because everything runs on Google Colab. The guide has three parts:

1. Start Fooocus on Colab by hand (the main part).
2. Give the link to your agent and ask it for images.
3. Optional: drive Colab from Claude Code with its MCP server, for those who want to go further.

## Step 1: open the notebook and paste the cell that works today

The official notebook is the starting point, but its original cell fails on today's Colab, which ships a newer Python than Fooocus supports. The cell below creates a separate Python 3.10 with `uv` and starts Fooocus with it.

1. Open the [official Fooocus Colab notebook](https://colab.research.google.com/github/lllyasviel/Fooocus/blob/main/fooocus_colab.ipynb), the one linked from the README of the [Fooocus repository](https://github.com/lllyasviel/Fooocus).
2. Go to **File → Save a copy in Drive**, so you work on your own copy.
3. Go to **Runtime → Change runtime type** and pick **T4 GPU**.
4. Clear the cell and paste this:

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

5. Go to **Runtime → Run all**.

> **Optional:** if you use Claude Code, Claude can do this step for you in your notebook. The section [Optional: drive Colab from Claude Code](#optional-drive-colab-from-claude-code), at the end, explains how.

The pinned versions of `fastapi`, `starlette` and `pydantic` avoid a clash with the Gradio version that Fooocus uses. `MPLBACKEND=Agg` avoids a graphics error in an environment with no screen.

For the Anime or Realistic editions, add `--preset anime` or `--preset realistic` at the end of the last line.

## Step 2: wait for the link and open Fooocus

When the install finishes, the cell output shows a public link that ends in `.gradio.live`. Open it in your browser and Fooocus is ready to generate.

```text
Running on public URL: https://xxxxxxxxxxxxxxxxxx.gradio.live
```

The first run takes longer, because it downloads the base model (about 7 GB). Keep in mind how free Colab works:

- **The tab has to stay open.** If you close it or Colab sees no activity, it disconnects the runtime and Fooocus shuts down.
- **One GPU at a time.** The free account doesn't allow two notebooks with a GPU at once, and there is a daily usage limit.
- **The link changes on every start** and dies when Colab disconnects, long before the 72 hours that Gradio announces for `gradio.live` links. Every time you run the cell again, copy the new one.
- **Anyone with the link can use your Fooocus.** Share it only with people you want to.

## Optional: save the images to Drive

Fooocus saves every image in `/content/Fooocus/outputs`, which is wiped when Colab disconnects. To keep them, connect your Drive and point that folder to a Drive folder.

Add a new cell before the main one and run it; Colab will ask for permission to use your Drive:

```python
from google.colab import drive
drive.mount('/content/drive')
```

In the main cell, right before the last line (the one that starts Fooocus), add:

```python
!mkdir -p /content/drive/MyDrive/fooocus_outputs
!rm -rf /content/Fooocus/outputs && ln -s /content/drive/MyDrive/fooocus_outputs /content/Fooocus/outputs
```

From then on, every image also lands in the **fooocus_outputs** folder of your Drive, sorted by day.

## Step 3: give the link to your agent

Copy the `.gradio.live` link and paste it to your agent together with what you want. Any agent that can run code and reach the internet will do. Some requests that work:

- "This is my Fooocus: `https://xxxx.gradio.live`. Make 2 images of a red lighthouse on a cliff at sunset, watercolor style, at 1024×1024."
- "Make 4 versions in portrait format, in Quality mode."
- "I like the second one. Use the same seed and only change the sky to a storm."
- "Drop the styles and try a European comic look, with ink and pastel colors."

The agent sends you the images and can save them wherever you tell it. If Colab disconnects, the link stops working: run the cell again and give it the new link.

Under the hood, Fooocus has no official API, so the agent talks straight to the Gradio link: it fills the same controls as the interface with your request and downloads the finished images. It does this with a small script that it writes on its own, with nothing for you to install.

If your agent doesn't know how to talk to a Gradio link, also give it the [official guide to Gradio's Python client](https://gradio.app/guides/getting-started-with-the-python-client) along with the link. Fooocus uses an old version of Gradio, so the agent may have to adapt a few details.

### With a reference image or repainting an area

Fooocus also has Image Prompt (use an image as a reference) and Inpaint (repaint only part of an image). The agent can use them if you give it the image:

- "Use this image as a character reference and draw them in profile and from behind, with the same clothes."
- "In this image, repaint only the jacket so it's brown leather and leave the rest as it is."

For Inpaint, the agent builds the mask of the area you describe.

## Optional: drive Colab from Claude Code

If you use Claude Code, the Colab MCP server lets it run cells in your notebook, so Claude can install Fooocus, start it and read the link for you. You still need your computer on and the Colab tab open in the browser, which is why the manual way is still the main one.

### 1. Install uv and the MCP server

Install `uv` with its official installer. On macOS or Linux:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

On Windows (PowerShell):

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

Then add the [Colab MCP server](https://github.com/googlecolab/colab-mcp) to Claude Code for all your projects:

```bash
claude mcp add -s user colab -- uvx git+https://github.com/googlecolab/colab-mcp
```

Open your copy of the notebook in the browser, start Claude Code and follow the server's prompts to connect it to that tab. From there Claude can read and run cells.

### 2. Start Fooocus in the background

The tool that runs cells (`run_code_cell`) waits for the cell to finish. The original Fooocus cell never finishes, because it leaves the server running, so Claude would sit waiting. The fix is to split it into three cells:

1. The install lines from the Step 1 cell, all but the last one.
2. A cell that starts Fooocus in the background and saves its output to a file:

```python
import subprocess
log = open('/content/fooocus.log', 'w')
subprocess.Popen(
    ['bash', '-c', 'cd /content/Fooocus && MPLBACKEND=Agg /content/py310/bin/python entry_with_update.py --share --always-high-vram'],
    stdout=log, stderr=subprocess.STDOUT)
```

3. A cell that looks for the link in that file. If it isn't there yet, Claude runs it again a little later:

```python
!grep -o "https://[a-z0-9]*\.gradio\.live" /content/fooocus.log | tail -1
```

To read what a cell printed without running it again, Claude can use `get_cells` with the `includeOutputs` option.

With the link in hand, Claude makes the images as in Step 3.

### 3. Give it instructions from your phone with Remote Control

If you leave Claude Code running with Remote Control, you can give it instructions from somewhere else, like Claude Duet or Claude Desktop. In your computer's terminal, in the folder where you want to work, run:

```bash
claude remote-control
```

Leave it running and connect to that session from the app. From there you can ask for something like "start Fooocus in my Colab and make 3 images of X". Since the MCP server needs the Colab tab open, the computer has to stay on with the browser open.

## Common problems

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| The cell fails while installing packages | The original cell ran with Colab's Python | Use the Step 1 cell, which creates its own Python 3.10 |
| The link doesn't show up | The install or the model download is still running | Wait; the first time can take several minutes |
| The link stopped responding | Colab disconnected the runtime | Run all the cells again and use the new link |
| Colab says no GPU is available | You reached the free usage limit | Wait a few hours or use another account |
| The agent keeps waiting | Another generation is in the queue | Wait; in Speed mode each image takes about a minute on a T4 |
| The agent can't find a control | Another Fooocus version names it differently | Ask it to check the link's controls and use the new name |

With this you have a free image generator you can use from the browser or from your agent. When you shut it down you only lose the link: next time you run the cell again and pick up where you left off.
