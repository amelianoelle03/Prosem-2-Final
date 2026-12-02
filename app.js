(() => {
  const config = window.ART_EXHIBITION;
  const $ = (q) => document.querySelector(q);
  const views = [...document.querySelectorAll(".view")];
  const video = $("#webcam");
  let model, cachedModel, modelPromise, stream, cameraStarting = false, loopActive = false, stableLabel = "", displayedLabel = "", streak = 0, currentCategory = null, currentWork = null;
  const escapeHtml = (value = "") => String(value).replace(/[&<>\"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const isSmileLabel = (label) => /smil|grin/i.test(label);
  const displayLabel = (label) => label === "Close mouthed smile" ? "Smile" : label;
  const categoryForLabel = (label) => config.categories.find((category) => category.labels.includes(label))
    || (isSmileLabel(label) ? config.categories.find((category) => category.id === "happy") : null);

  function showView(name) {
    views.forEach((view) => { view.hidden = view.id !== name; });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  document.querySelectorAll("[data-show]").forEach((button) => button.addEventListener("click", () => showView(button.dataset.show)));
  document.querySelectorAll("[data-home]").forEach((link) => link.addEventListener("click", (event) => { event.preventDefault(); showView("home"); }));
  document.querySelectorAll("[data-start]").forEach((button) => button.addEventListener("click", () => { showView("experience"); startCamera(); }));
  $("[data-stop]").addEventListener("click", stopCamera);

  function renderCollection() {
    const entries = config.categories.flatMap((category) => category.labels.map((label) => ({
      category,
      label,
      work: category.works.find((item) => item.labels.includes(label))
    })));
    $(`[data-collection]`).innerHTML = entries.map(({ category, label, work }, i) => {
      const card = work
        ? `<button class="collection-card" data-work="${escapeHtml(category.id)}:${escapeHtml(work.id)}" data-label="${escapeHtml(label)}"><img src="${escapeHtml(work.image)}" alt="${escapeHtml(work.imageAlt || work.title)}"><span class="eyebrow">${escapeHtml(label)}</span><strong>${escapeHtml(work.title)}</strong><span>${escapeHtml(work.artist)} · ${escapeHtml(work.date)}</span><p class="collection-description">${escapeHtml(work.description)}</p></button>`
        : `<div class="empty-card"><strong>No artwork assigned yet</strong><p>Add an artwork for the “${escapeHtml(label)}” label in content.js.</p></div>`;
      return `<section class="collection-section"><header><span>${String(i + 1).padStart(2, "0")}</span><div><h3>${escapeHtml(label)}</h3><p>Teachable Machine class label</p></div></header><div class="collection-cards">${card}</div></section>`;
    }).join("");
    $(`[data-collection]`).querySelectorAll("[data-work]").forEach((card) => card.addEventListener("click", () => {
      const [categoryId, workId] = card.dataset.work.split(":");
      const category = config.categories.find((item) => item.id === categoryId);
      const work = category?.works.find((item) => item.id === workId);
      if (!category || !work) return;
      currentCategory = category;
      currentWork = work;
      displayedLabel = card.dataset.label || work.labels[0] || category.labels[0];
      displayWork(category, work, displayedLabel);
      showView("experience");
    }));
  }

  function loadModel() {
    if (cachedModel) return Promise.resolve(cachedModel);
    if (!modelPromise) {
      modelPromise = (async () => {
        if (!window.tmImage) throw new Error("The TensorFlow.js or Teachable Machine library did not load. Check your internet connection and reload.");
        const base = config.modelUrl;
        const loadedModel = await tmImage.load(`${base}model.json`, `${base}metadata.json`);
        const labels = loadedModel.getClassLabels();
        const configuredLabels = config.categories.flatMap((category) => category.labels);
        const unmatched = configuredLabels.filter((label) => !labels.includes(label) && !isSmileLabel(label));
        const unconfigured = labels.filter((label) => !configuredLabels.includes(label) && !isSmileLabel(label));
        if (unmatched.length || unconfigured.length) throw new Error(`Model labels must exactly match content.js. Missing from model: ${unmatched.join(", ") || "none"}. Missing from configuration: ${unconfigured.join(", ") || "none"}.`);
        cachedModel = loadedModel;
        return loadedModel;
      })().catch((error) => {
        modelPromise = null;
        throw error;
      });
    }
    return modelPromise;
  }

  async function startCamera() {
    if (stream || cameraStarting) return;
    cameraStarting = true;
    document.querySelectorAll("[data-start]").forEach((button) => { button.disabled = true; });
    const status = $("[data-status]");
    $("[data-loading]").hidden = false;
    status.textContent = "Opening the camera and preparing the image model…";
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera access is unavailable. Open this site on localhost or HTTPS in a supported browser.");
      // Fetch and initialize the model while the visitor responds to the camera prompt.
      const modelTask = loadModel().then((value) => ({ value }), (error) => ({ error }));
      // Start camera only after the visitor's explicit button click.
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: "user" }, width: { ideal: 640 }, height: { ideal: 480 } }
      });
      video.srcObject = stream;
      await video.play();
      $("[data-video-placeholder]").hidden = true;
      $("[data-camera-status]").textContent = "CAMERA ON";
      $("[data-stop]").disabled = false;
      const loaded = await modelTask;
      if (loaded.error) throw loaded.error;
      model = loaded.value;
      $("[data-loading]").hidden = true;
      status.textContent = "Model ready. Keep your face centered in even light; try one clear expression at a time.";
      cameraStarting = false;
      loopActive = true; classifyLoop();
    } catch (error) {
      cameraStarting = false;
      $("[data-loading]").hidden = true;
      status.textContent = error.name === "NotAllowedError" ? "Camera permission was denied. Allow camera access in your browser settings, then try again." : (error.message || "Could not start the camera or load the model.");
      stopCamera(false);
    }
  }

  async function classifyLoop() {
    while (loopActive && model) {
      if (video.readyState < 2) {
        await new Promise((resolve) => setTimeout(resolve, 120));
        continue;
      }
      try {
        const predictions = await model.predict(video);
        const winner = predictions.reduce((best, value) => value.probability > best.probability ? value : best);
        const confidence = winner.probability;
        $("[data-prediction]").textContent = displayLabel(winner.className);
        $("[data-confidence]").textContent = `${Math.round(confidence * 100)}%`;
        $("[data-meter]").style.width = `${Math.max(0, Math.min(100, confidence * 100))}%`;
        if (confidence >= config.confidenceThreshold) {
          streak = winner.className === stableLabel ? streak + 1 : 1;
          stableLabel = winner.className;
          if (streak >= config.consecutivePredictions && displayedLabel !== stableLabel) {
            const category = categoryForLabel(stableLabel);
            if (category) {
              currentCategory = category;
              displayedLabel = stableLabel;
              const work = category.works.find((item) => item.labels.includes(stableLabel))
                || (isSmileLabel(stableLabel) ? category.works.find((item) => item.id === "mona-lisa") : null);
              displayWork(category, work || null, stableLabel);
            }
          }
        } else { stableLabel = ""; streak = 0; }
      } catch (error) {
        $("[data-status]").textContent = `Classification paused: ${error.message}`;
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, config.predictionIntervalMs));
    }
  }

  function displayWork(category, work, label = displayedLabel) {
    if (!work) {
      $(`[data-art-placeholder]`).innerHTML = `<span>${escapeHtml(category.section.toUpperCase())}</span><small>Predicted expression: ${escapeHtml(label)}. The corresponding image has not been uploaded yet.</small>`;
      $(`[data-art-placeholder]`).hidden = false;
      $(`[data-current-art]`).hidden = true;
      $(`[data-art-emotion]`).textContent = `Predicted expression · ${displayLabel(label)}`;
      $(`[data-art-title]`).textContent = "Artwork awaiting upload";
      $(`[data-art-artist]`).textContent = "Artwork image awaiting upload";
      $(`[data-art-description]`).textContent = "Add this painting's local image and verified metadata in content.js to display it here.";
      $(`[data-art-connection]`).textContent = "";
      $(`[data-art-index]`).textContent = "IMAGE NEEDED";
      return;
    }
    currentCategory = category;
    currentWork = work;
    const img = $(`[data-current-art]`);
    img.classList.remove("is-changing");
    img.src = work.image;
    img.alt = work.imageAlt || `${work.title} by ${work.artist}`;
    img.hidden = false;
    requestAnimationFrame(() => img.classList.add("is-changing"));
    $(`[data-art-placeholder]`).hidden = true;
    $(`[data-art-emotion]`).textContent = `Predicted expression · ${displayLabel(label || category.labels[0])}`;
    $(`[data-art-title]`).textContent = work.title || "[Artwork title]";
    $(`[data-art-artist]`).textContent = [work.artist || "[Artist]", work.date || "[Date]"].join(" · ");
    $(`[data-art-description]`).textContent = work.description || "[Add a short historical description in content.js.]";
    $(`[data-art-connection]`).textContent = work.connection || "[Add an explanation of the emotional connection in content.js.]";
    $(`[data-art-index]`).textContent = "01 / 01";
  }

  function stopCamera(updateStatus = true) {
    loopActive = false;
    cameraStarting = false;
    if (stream) stream.getTracks().forEach((track) => track.stop());
    stream = null; model = null; video.srcObject = null;
    $("[data-video-placeholder]").hidden = false;
    $("[data-camera-status]").textContent = "CAMERA OFF";
    $("[data-stop]").disabled = true;
    document.querySelectorAll("[data-start]").forEach((button) => { button.disabled = false; });
    $("[data-loading]").hidden = true;
    if (updateStatus) $("[data-status]").textContent = "Camera stopped. Start again whenever you are ready.";
  }
  window.addEventListener("pagehide", () => stopCamera(false));
  renderCollection();
})();
