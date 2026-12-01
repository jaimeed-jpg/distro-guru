# 🐧 DistroGuru

**Recomendador de distribuciones Linux con IA local.**

DistroGuru analiza las especificaciones de tu PC y tus necesidades, y usa un
modelo de lenguaje ejecutado localmente con [Ollama](https://ollama.com) para
recomendarte las **2 o 3 distribuciones GNU/Linux** que mejor encajan contigo,
explicando el porqué, el entorno de escritorio sugerido y consejos de instalación.

> 🔒 Todo ocurre en tu equipo: no se envía ningún dato a la nube. La IA corre en local.

---

## ✨ Características

- 🖥️ **Formulario de hardware**: RAM, capacidad y tipo de disco (SSD/HDD), CPU, GPU.
- 🎯 **Perfil de uso**: experiencia con Linux, dual-boot con Windows, necesidades
  (gaming, desarrollo, edición, oficina, servidor, multimedia…).
- 🤖 **Recomendaciones con IA local** vía la API de Ollama.
- 🎨 **Interfaz cuidada** con tema claro/oscuro, responsive y sin dependencias.
- 📋 **Historial de la sesión** y opción de copiar la respuesta.
- ⚙️ **Configuración** de la URL de Ollama y selección del modelo instalado.

---

## 🧩 Requisitos

- [Ollama](https://ollama.com/download) instalado y en ejecución.
- Un modelo descargado, por ejemplo:
  ```bash
  ollama pull llama3.2
  ```
- Python 3 (para el servidor estático de desarrollo).

---

## 🚀 Puesta en marcha

1. **Clona el repositorio:**
   ```bash
   git clone https://github.com/jaimeed-jpg/distro-guru.git
   cd distro-guru
   ```

2. **Arranca Ollama** (si no está ya corriendo):
   ```bash
   ollama serve
   ```

3. **Levanta el servidor local:**
   ```bash
   python3 serve.py          # http://localhost:8080
   python3 serve.py 9000     # o en otro puerto
   ```

4. Abre **http://localhost:8080** en el navegador, pulsa ⚙ para comprobar la
   conexión con Ollama y elige un modelo. ¡Listo!

> 💡 Si Ollama no responde por CORS, arranca con el origen permitido:
> ```bash
> OLLAMA_ORIGINS="http://localhost:8080" ollama serve
> ```

---

## 🗂️ Estructura del proyecto

```
.
├── index.html   # Interfaz (formulario, ajustes, panel de resultados)
├── styles.css   # Estilos y temas (claro/oscuro)
├── app.js       # Lógica: conexión con Ollama y generación del prompt
├── serve.py     # Servidor estático mínimo (Python, sin dependencias)
└── README.md
```

---

## 🔧 Cómo funciona

1. `app.js` consulta `GET /api/tags` de Ollama para listar los modelos disponibles.
2. Al pulsar **Recomendar**, construye un *prompt* con los datos del formulario.
3. Lo envía a `POST /api/chat` y muestra la respuesta en streaming formateada en Markdown.

La URL de Ollama es configurable (por defecto `http://localhost:11434`).

---

## 🛠️ Tecnologías

- HTML, CSS y JavaScript *vanilla* (sin frameworks ni build).
- Servidor estático en Python (`http.server`).
- [Ollama](https://ollama.com) como backend de IA local.

---

## 📄 Licencia

Este proyecto está bajo la licencia **MIT**. Consulta el archivo [LICENSE](LICENSE)
para más detalles.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
