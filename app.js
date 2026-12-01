/**
 * DistroGuru - Frontend Logic (app.js)
 */

document.addEventListener("DOMContentLoaded", () => {
  // --- Elementos DOM ---
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById("themeBtn");
  const connBadge = document.getElementById("connBadge");
  const connText = document.getElementById("connText");
  const footerUrl = document.getElementById("footerUrl");

  const ollamaUrlInput = document.getElementById("ollamaUrl");
  const connectBtn = document.getElementById("connectBtn");
  const modelSelect = document.getElementById("modelSelect");
  const reloadModelsBtn = document.getElementById("reloadModelsBtn");
  const modelHint = document.getElementById("modelHint");
  const modelMeta = document.getElementById("modelMeta");

  // Hardware inputs
  const ramInput = document.getElementById("ram");
  const ramOut = document.getElementById("ramOut");
  const ramChips = document.querySelectorAll("#ramChips .chip");
  const storageSeg = document.querySelectorAll("#storageSeg .seg__btn");
  const diskSizeSelect = document.getElementById("diskSize");
  const diskOut = document.getElementById("diskOut");
  const cpuInput = document.getElementById("cpu");
  const gpuSeg = document.querySelectorAll("#gpuSeg .seg__btn");
  const gpuInput = document.getElementById("gpu");
  const experienceSelect = document.getElementById("experience");
  const dualbootCheck = document.getElementById("dualboot");
  const needsContainer = document.querySelectorAll("#needs input");
  const notesInput = document.getElementById("notes");

  // Acciones y resultados
  const analyzeBtn = document.getElementById("analyzeBtn");
  const profileBadge = document.querySelector("#profile .profile__badge");
  const profileText = document.querySelector("#profile .profile__text");
  
  const statusIdle = document.getElementById("statusIdle");
  const statusLoading = document.getElementById("statusLoading");
  const loadingText = document.getElementById("loadingText");
  const statusError = document.getElementById("statusError");
  const errorText = document.getElementById("errorText");
  const retryBtn = document.getElementById("retryBtn");

  const outputEl = document.getElementById("output");
  const rawOutputEl = document.getElementById("rawOutput");
  const copyBtn = document.getElementById("copyBtn");
  const rawBtn = document.getElementById("rawBtn");
  const stopBtn = document.getElementById("stopBtn");
  const historyList = document.getElementById("history");
  const toast = document.getElementById("toast");

  let currentStorage = "ssd";
  let currentGpu = "igpu";
  let abortController = null;
  let lastRawResponse = "";
  let sessionHistory = [];

  // --- 1. Tema Claro / Oscuro ---
  const savedTheme = localStorage.getItem("distroguru_theme") || "dark";
  htmlEl.setAttribute("data-theme", savedTheme);

  themeBtn.addEventListener("click", () => {
    const current = htmlEl.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    htmlEl.setAttribute("data-theme", next);
    localStorage.setItem("distroguru_theme", next);
  });

  // --- 2. Sincronización de Controles de Hardware ---
  function updateRam(val) {
    ramInput.value = val;
    ramOut.textContent = val + " GB";
    ramChips.forEach(chip => {
      if (chip.dataset.ram == val) chip.classList.add("is-active");
      else chip.classList.remove("is-active");
    });
    updateProfile();
  }

  ramInput.addEventListener("input", (e) => updateRam(e.target.value));
  ramChips.forEach(chip => {
    chip.addEventListener("click", () => updateRam(chip.dataset.ram));
  });

  storageSeg.forEach(btn => {
    btn.addEventListener("click", () => {
      storageSeg.forEach(b => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      currentStorage = btn.dataset.storage;
      updateProfile();
    });
  });

  diskSizeSelect.addEventListener("change", () => {
    diskOut.textContent = diskSizeSelect.value >= 1000 ? (diskSizeSelect.value / 1000) + " TB" : diskSizeSelect.value + " GB";
    updateProfile();
  });

  gpuSeg.forEach(btn => {
    btn.addEventListener("click", () => {
      gpuSeg.forEach(b => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      currentGpu = btn.dataset.gpu;
      updateProfile();
    });
  });

  [cpuInput, gpuInput, experienceSelect, dualbootCheck, notesInput].forEach(el => {
    el.addEventListener("input", updateProfile);
    el.addEventListener("change", updateProfile);
  });

  needsContainer.forEach(box => {
    box.addEventListener("change", updateProfile);
  });

  // --- 3. Generación del Perfil en Tiempo Real ---
  function updateProfile() {
    const ram = ramInput.value;
    const disk = diskSizeSelect.value;
    const cpu = cpuInput.value.trim() || "Procesador genérico";
    const exp = experienceSelect.options[experienceSelect.selectedIndex].text;
    
    let tier = "Equilibrado";
    let tierClass = "is-mid";
    if (ram <= 4 || currentStorage === "hdd" || currentStorage === "emmc") {
      tier = "Recursos Bajos / Ligero";
      tierClass = "is-low";
    } else if (ram >= 16 && (currentStorage === "nvme" || currentStorage === "ssd")) {
      tier = "Alto Rendimiento";
      tierClass = "is-high";
    }

    profileBadge.textContent = tier;
    profileBadge.className = "profile__badge " + tierClass;
    
    profileText.innerHTML = `PC con <strong>${ram} GB RAM</strong>, disco <strong>${disk} GB (${currentStorage.toUpperCase()})</strong>, CPU: <em>${cpu}</em>. Experiencia: <strong>${exp}</strong>.`;
  }
  updateProfile();

  // --- 4. Conexión con Ollama ---
  async function checkOllamaConnection() {
    const baseUrl = ollamaUrlInput.value.trim().replace(/\/$/, "");
    footerUrl.textContent = baseUrl;
    connBadge.setAttribute("data-state", "checking");
    connText.textContent = "Conectando…";
    modelHint.textContent = "comprobando...";

    try {
      const res = await fetch(`${baseUrl}/api/tags`, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) throw new Error("Error HTTP " + res.status);
      const data = await res.json();
      
      modelSelect.innerHTML = "";
      if (!data.models || data.models.length === 0) {
        modelSelect.innerHTML = "<option>No hay modelos instalados en Ollama</option>";
        modelSelect.disabled = true;
        modelHint.textContent = "sin modelos";
      } else {
        data.models.forEach(m => {
          const opt = document.createElement("option");
          opt.value = m.name;
          opt.textContent = m.name;
          modelSelect.appendChild(opt);
        });
        modelSelect.disabled = false;
        modelHint.textContent = modelSelect.value;
      }

      connBadge.setAttribute("data-state", "connected");
      connText.textContent = "Conectado";
    } catch (err) {
      connBadge.setAttribute("data-state", "error");
      connText.textContent = "Sin conexión";
      modelSelect.innerHTML = "<option>Imposible conectar con Ollama</option>";
      modelSelect.disabled = true;
      modelHint.textContent = "desconectado";
    }
  }

  connectBtn.addEventListener("click", checkOllamaConnection);
  reloadModelsBtn.addEventListener("click", checkOllamaConnection);
  modelSelect.addEventListener("change", () => {
    modelHint.textContent = modelSelect.value;
  });

  // Iniciar comprobación al cargar
  checkOllamaConnection();

  // --- 5. Análisis y Petición al LLM ---
  function showStatus(state) {
    statusIdle.hidden = state !== "idle";
    statusLoading.hidden = state !== "loading";
    statusError.hidden = state !== "error";
    outputEl.hidden = state !== "success";
  }

  async function startAnalysis() {
    const baseUrl = ollamaUrlInput.value.trim().replace(/\/$/, "");
    const model = modelSelect.value;

    if (!model || modelSelect.disabled) {
      showToast("Selecciona un modelo de Ollama válido primero.");
      return;
    }

    const specs = {
      ram: ramInput.value + " GB",
      storage: `${diskSizeSelect.value} GB (${currentStorage.toUpperCase()})`,
      cpu: cpuInput.value.trim() / 1 || cpuInput.value.trim() || "No especificado",
      gpu: (gpuInput.value.trim() ? gpuInput.value.trim() + " " : "") + `(${currentGpu})`,
      experience: experienceSelect.options[experienceSelect.selectedIndex].text,
      dualboot: dualbootCheck.checked ? "Sí" : "No",
      needs: Array.from(needsContainer).filter(b => b.checked).map(b => b.parentNode.textContent.trim()).join(", "),
      notes: notesInput.value.trim() || "Ninguna"
    };

    const systemPrompt = `Eres DistroGuru, un experto amigable y preciso en distribuciones GNU/Linux. Recomienda las 2 o 3 mejores distribuciones Linux para el hardware y necesidades del usuario. Explica claramente por qué encajan, qué entorno de escritorio recomendarías y da consejos breves de instalación. Responde en español con formato Markdown limpio y bien estructurado.`;

    const userPrompt = `Analiza mi equipo y dame tus recomendaciones:
- RAM: ${specs.ram}
- Almacenamiento: ${specs.storage}
- Procesador (CPU): ${specs.cpu}
- Gráfica (GPU): ${specs.gpu}
- Experiencia con Linux: ${specs.experience}
- Dual-boot con Windows: ${specs.dualboot}
- Uso principal: ${specs.needs}
- Notas: ${specs.notes}`;

    showStatus("loading");
    loadingText.textContent = `Generando recomendación con ${model}…`;
    stopBtn.disabled = false;
    copyBtn.disabled = true;
    rawBtn.disabled = true;
    abortController = new AbortController();

    let fullText = "";

    try {
      const response = await fetch(`${baseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
          ],
          stream: true
        }),
        signal: abortController.signal
      });

      if (!response.ok) throw new Error("Error en la respuesta de Ollama: " + response.status);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      showStatus("success");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        
        // Ollama manda líneas JSON separadas por saltos de línea
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const json = JSON.parse(line);
            if (json.message && json.message.content) {
              fullText += json.message.content;
              outputEl.innerHTML = formatMarkdown(fullText);
            }
          } catch (e) {
            // Ignorar líneas rotas de stream parcial
          }
        }
      }

      lastRawResponse = fullText;
      copyBtn.disabled = false;
      rawBtn.disabled = false;
      stopBtn.disabled = true;
      addHistory(model, specs);

    } catch (err) {
      if (err.name === "AbortError") {
        showToast("Generación detenida.");
        if (fullText) {
          showStatus("success");
          lastRawResponse = fullText;
          copyBtn.disabled = false;
          rawBtn.disabled = false;
        } else {
          showStatus("idle");
        }
      } else {
        showStatus("error");
        errorText.textContent = "Error al comunicarse con Ollama: " + err.message;
      }
      stopBtn.disabled = true;
    }
  }

  analyzeBtn.addEventListener("click", startAnalysis);
  retryBtn.addEventListener("click", startAnalysis);
  stopBtn.addEventListener("click", () => {
    if (abortController) abortController.abort();
  });

  // --- Utilidades de Formato y Acciones ---
  function formatMarkdown(text) {
    // Conversión segura y ligera a HTML legible
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/### (.*?)\n/g, "<h3>$1</h3>")
      .replace(/## (.*?)\n/g, "<h2>$1</h2>")
      .replace(/# (.*?)\n/g, "<h1>$1</h1>")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\n/g, "<br>");
  }

  copyBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(lastRawResponse).then(() => {
      showToast("¡Copiado al portapapeles!");
    });
  });

  let rawMode = false;
  rawBtn.addEventListener("click", () => {
    rawMode = !rawMode;
    if (rawMode) {
      rawOutputEl.textContent = lastRawResponse;
      rawOutputEl.hidden = false;
      outputEl.hidden = true;
      rawBtn.classList.add("is-active");
    } else {
      rawOutputEl.hidden = true;
      outputEl.hidden = false;
      rawBtn.classList.remove("is-active");
    }
  });

  function addHistory(model, specs) {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    sessionHistory.unshift({ time, model, specs });
    renderHistory();
  }

  function renderHistory() {
    historyList.innerHTML = "";
    sessionHistory.forEach(item => {
      const li = document.createElement("li");
      li.className = "history__item";
      li.innerHTML = `<span><strong>${item.time}</strong> (${item.model}) - RAM: ${item.specs.ram}</span>`;
      historyList.appendChild(li);
    });
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-visible");
    setTimeout(() => toast.classList.remove("is-visible"), 3000);
  }
});