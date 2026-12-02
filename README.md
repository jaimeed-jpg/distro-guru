# 🐧 DistroGuru

**Linux distribution recommender powered by local AI.**

DistroGuru analyzes your PC's specifications and your needs, then uses a
language model running locally with [Ollama](https://ollama.com) to recommend
the **2–3 GNU/Linux distributions** that fit you best, explaining why, the
suggested desktop environment, and brief installation tips.

> 🔒 Everything happens on your machine: no data is sent to the cloud. The AI runs locally.

---

## ✨ Features

- 🖥️ **Hardware form**: RAM, disk capacity and type (SSD/HDD), CPU, GPU.
- 🎯 **Usage profile**: Linux experience, dual-boot with Windows, needs
  (gaming, development, editing, office, server, multimedia…).
- 🤖 **Local AI recommendations** via the Ollama API.
- 🎨 **Polished UI** with light/dark theme, responsive and dependency-free.
- 📋 **Session history** and the option to copy the response.
- ⚙️ **Settings** for the Ollama URL and model selection.

---

## 🧩 Requirements

- [Ollama](https://ollama.com/download) installed and running.
- A downloaded model, for example:
  ```bash
  ollama pull llama3.2
  ```
- Python 3 (for the development static server).

---

## 🚀 Getting started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/jaimeed-jpg/distro-guru.git
   cd distro-guru
   ```

2. **Start Ollama** (if it isn't already running):
   ```bash
   ollama serve
   ```

3. **Start the local server:**
   ```bash
   python3 serve.py          # http://localhost:8080
   python3 serve.py 9000     # or another port
   ```

4. Open **http://localhost:8080** in your browser, click ⚙ to check the
   connection to Ollama and pick a model. You're all set!

> 💡 If Ollama doesn't respond due to CORS, start it with the allowed origin:
> ```bash
> OLLAMA_ORIGINS="http://localhost:8080" ollama serve
> ```

---

## 🗂️ Project structure

```
.
├── index.html   # UI (form, settings, results panel)
├── styles.css   # Styles and themes (light/dark)
├── app.js       # Logic: Ollama connection and prompt generation
├── serve.py     # Minimal static server (Python, no dependencies)
├── LICENSE
└── README.md
```

---

## 🔧 How it works

1. `app.js` calls Ollama's `GET /api/tags` to list the available models.
2. When you click **Recommend**, it builds a *prompt* from the form data.
3. It sends it to `POST /api/chat` and renders the streamed response as Markdown.

The Ollama URL is configurable (defaults to `http://localhost:11434`).

---

## 🛠️ Tech stack

- HTML, CSS and vanilla JavaScript (no frameworks, no build step).
- Static server in Python (`http.server`).
- [Ollama](https://ollama.com) as the local AI backend.

---

## 📄 License

This project is licensed under the **MIT** license. See the [LICENSE](LICENSE)
file for details.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
