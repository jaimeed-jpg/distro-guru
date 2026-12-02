/**
 * DistroGuru - Frontend Logic (app.js)
 */

document.addEventListener("DOMContentLoaded", () => {
  // --- DOM elements ---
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

  // Actions and results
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

  // --- 1. Light / Dark theme ---
  const savedTheme = localStorage.getItem("distroguru_theme") || "dark";
  htmlEl.setAttribute("data-theme", savedTheme);

  themeBtn.addEventListener("click", () => {
    const current = htmlEl.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    htmlEl.setAttribute("data-theme", next);
    localStorage.setItem("distroguru_theme", next);
  });

  // --- 2. Hardware control sync ---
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

  // --- 3. Real-time profile generation ---
  function updateProfile() {
    const ram = ramInput.value;
    const disk = diskSizeSelect.value;
    const cpu = cpuInput.value.trim() || "Generic processor";
    const exp = experienceSelect.options[experienceSelect.selectedIndex].text;
    
    let tier = "Balanced";
    let tierClass = "is-mid";
    if (ram <= 4 || currentStorage === "hdd" || currentStorage === "emmc") {
      tier = "Low-end / Lightweight";
      tierClass = "is-low";
    } else if (ram >= 16 && (currentStorage === "nvme" || currentStorage === "ssd")) {
      tier = "High Performance";
      tierClass = "is-high";
    }

    profileBadge.textContent = tier;
    profileBadge.className = "profile__badge " + tierClass;
    
    profileText.innerHTML = `PC with <strong>${ram} GB RAM</strong>, <strong>${disk} GB (${currentStorage.toUpperCase()})</strong> disk, CPU: <em>${cpu}</em>. Experience: <strong>${exp}</strong>.`;
  }
  updateProfile();

  // --- 4. Ollama connection ---
  async function checkOllamaConnection() {
    const baseUrl = ollamaUrlInput.value.trim().replace(/\/$/, "");
    footerUrl.textContent = baseUrl;
    connBadge.setAttribute("data-state", "checking");
    connText.textContent = "Connecting…";
    modelHint.textContent = "checking...";

    try {
      const res = await fetch(`${baseUrl}/api/tags`, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) throw new Error("HTTP error " + res.status);
      const data = await res.json();
      
      modelSelect.innerHTML = "";
      if (!data.models || data.models.length === 0) {
        modelSelect.innerHTML = "<option>No models installed in Ollama</option>";
        modelSelect.disabled = true;
        modelHint.textContent = "no models";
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
      connText.textContent = "Connected";
    } catch (err) {
      connBadge.setAttribute("data-state", "error");
      connText.textContent = "Disconnected";
      modelSelect.innerHTML = "<option>Cannot connect to Ollama</option>";
      modelSelect.disabled = true;
      modelHint.textContent = "disconnected";
    }
  }

  connectBtn.addEventListener("click", checkOllamaConnection);
  reloadModelsBtn.addEventListener("click", checkOllamaConnection);
  modelSelect.addEventListener("change", () => {
    modelHint.textContent = modelSelect.value;
  });

  // Start check on load
  checkOllamaConnection();

  // --- 5. Analysis and LLM request ---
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
      showToast("Select a valid Ollama model first.");
      return;
    }

    const specs = {
      ram: ramInput.value + " GB",
      storage: `${diskSizeSelect.value} GB (${currentStorage.toUpperCase()})`,
      cpu: cpuInput.value.trim() / 1 || cpuInput.value.trim() || "Not specified",
      gpu: (gpuInput.value.trim() ? gpuInput.value.trim() + " " : "") + `(${currentGpu})`,
      experience: experienceSelect.options[experienceSelect.selectedIndex].text,
      dualboot: dualbootCheck.checked ? "Yes" : "No",
      needs: Array.from(needsContainer).filter(b => b.checked).map(b => b.parentNode.textContent.trim()).join(", "),
      notes: notesInput.value.trim() || "None"
    };

    const systemPrompt = `You are DistroGuru, a friendly and precise expert in GNU/Linux distributions. Recommend the 2 or 3 best Linux distributions for the user's hardware and needs. Clearly explain why they fit, which desktop environment you'd recommend, and give brief installation tips. Respond in English with clean, well-structured Markdown.`;

    const userPrompt = `Analyze my machine and give me your recommendations:
- RAM: ${specs.ram}
- Storage: ${specs.storage}
- Processor (CPU): ${specs.cpu}
- Graphics (GPU): ${specs.gpu}
- Linux experience: ${specs.experience}
- Dual-boot with Windows: ${specs.dualboot}
- Main use: ${specs.needs}
- Notes: ${specs.notes}`;

    showStatus("loading");
    loadingText.textContent = `Generating recommendation with ${model}…`;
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

      if (!response.ok) throw new Error("Ollama response error: " + response.status);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      showStatus("success");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        
        // Ollama sends newline-separated JSON lines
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
            // Ignore broken partial-stream lines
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
        showToast("Generation stopped.");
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
        errorText.textContent = "Error communicating with Ollama: " + err.message;
      }
      stopBtn.disabled = true;
    }
  }

  analyzeBtn.addEventListener("click", startAnalysis);
  retryBtn.addEventListener("click", startAnalysis);
  stopBtn.addEventListener("click", () => {
    if (abortController) abortController.abort();
  });

  // --- Formatting and action utilities ---
  function formatMarkdown(text) {
    // Safe, lightweight conversion to readable HTML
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
      showToast("Copied to clipboard!");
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
