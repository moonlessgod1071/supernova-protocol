(() => {
  const THRESHOLD_SECONDS = 671; // 10:71
  const KEY = "tmd_supernova_elapsed_s";
  const STATE_KEY = "tmd_supernova_state"; // "pill" | "open" | "closed"

  let bar = null;
  let pill = null;

  // Mini 1071 specimen vial SVG
  const VIAL_SVG =
    '<svg class="tmd-sn-vial" viewBox="0 0 28 36" fill="none" shape-rendering="crispEdges" aria-hidden="true">' +
    // Emerald top status LED
    '<rect x="13" y="1" width="2" height="2" fill="#2ef28b"/>' +
    // Glass dome ampoule
    '<path d="M6 12 C6 7 9.5 5 14 5 C18.5 5 22 7 22 12 L22 30 L6 30 Z" stroke="#c77dff" stroke-width="1.2" fill="rgba(139,43,226,0.16)" shape-rendering="geometricPrecision"/>' +
    // Glass specular highlight
    '<rect x="8" y="9" width="1" height="16" fill="#ede6f8" fill-opacity="0.22"/>' +
    // Pedestal base
    '<rect x="4" y="30" width="20" height="3" fill="#180b2e" stroke="#8b2be2" stroke-width="1"/>' +
    // Pixel-art two-hemisphere brain (unmistakable folds + central fissure + stem)
    // Top outline / crown
    '<rect x="10" y="13" width="3" height="1" fill="#f0e9fa"/>' +
    '<rect x="15" y="13" width="3" height="1" fill="#f0e9fa"/>' +
    // Upper lobes
    '<rect x="9" y="14" width="4" height="2" fill="#e879f9"/>' +
    '<rect x="15" y="14" width="4" height="2" fill="#e879f9"/>' +
    '<rect x="13" y="14" width="2" height="1" fill="#3b0f6b"/>' +
    // Mid lobes with dark sulci folds
    '<rect x="8" y="16" width="5" height="4" fill="#c026d3"/>' +
    '<rect x="15" y="16" width="5" height="4" fill="#c026d3"/>' +
    '<rect x="13" y="15" width="2" height="8" fill="#2a0a4d"/>' +
    // Bright gyri ridges
    '<rect x="9" y="16" width="2" height="1" fill="#f5d0fe"/>' +
    '<rect x="17" y="16" width="2" height="1" fill="#f5d0fe"/>' +
    '<rect x="10" y="18" width="2" height="1" fill="#ff2bd6"/>' +
    '<rect x="16" y="18" width="2" height="1" fill="#ff2bd6"/>' +
    // Sulci indentations
    '<rect x="9" y="17" width="1" height="1" fill="#4c117a"/>' +
    '<rect x="18" y="17" width="1" height="1" fill="#4c117a"/>' +
    '<rect x="11" y="19" width="1" height="1" fill="#4c117a"/>' +
    '<rect x="16" y="19" width="1" height="1" fill="#4c117a"/>' +
    // Lower temporal lobes
    '<rect x="9" y="20" width="4" height="3" fill="#9333ea"/>' +
    '<rect x="15" y="20" width="4" height="3" fill="#9333ea"/>' +
    '<rect x="10" y="21" width="2" height="1" fill="#d946ef"/>' +
    '<rect x="16" y="21" width="2" height="1" fill="#d946ef"/>' +
    // Brainstem + twin neural tendrils to base
    '<rect x="12" y="23" width="4" height="3" fill="#7e22ce"/>' +
    '<rect x="13" y="24" width="2" height="4" fill="#a855f7"/>' +
    '<rect x="9" y="25" width="2" height="3" fill="#6b21a8"/>' +
    '<rect x="17" y="25" width="2" height="3" fill="#6b21a8"/>' +
    '<rect x="10" y="28" width="8" height="1" fill="#ff2bd6" fill-opacity="0.7"/>' +
    '</svg>';

  const CABLE_SVG =
    '<svg class="tmd-sn-cable" viewBox="0 0 34 22" fill="none" aria-hidden="true">' +
    '<path d="M0 11 C11 11 14 5 34 5" stroke="#ff2bd6" stroke-width="1.5" stroke-opacity="0.85"/>' +
    '<path d="M0 11 C11 11 14 17 34 17" stroke="#b44cff" stroke-width="1.1" stroke-opacity="0.55"/>' +
    '<circle cx="17" cy="7.2" r="1.6" fill="#f0e9fa"/>' +
    '</svg>';

  const BG_NET_SVG =
    '<svg class="tmd-sn-bg-net" viewBox="0 0 1080 54" preserveAspectRatio="none" fill="none" aria-hidden="true">' +
    '<path d="M180 6 L225 42 L268 14 L310 46" stroke="#b44cff" stroke-opacity="0.24" stroke-width="0.8"/>' +
    '<path d="M760 44 L805 10 L848 38 L890 12" stroke="#b44cff" stroke-opacity="0.24" stroke-width="0.8"/>' +
    '<circle cx="225" cy="42" r="1.8" fill="#c77dff" fill-opacity="0.5"/>' +
    '<circle cx="268" cy="14" r="1.5" fill="#ff2bd6" fill-opacity="0.6"/>' +
    '<circle cx="805" cy="10" r="1.8" fill="#c77dff" fill-opacity="0.5"/>' +
    '<circle cx="848" cy="38" r="1.5" fill="#ff2bd6" fill-opacity="0.6"/>' +
    '</svg>';

  function fmt(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function removePill() {
    pill?.remove();
    pill = null;
  }

  function removeBar() {
    bar?.remove();
    bar = null;
  }

  function renderPill(elapsed) {
    removeBar();
    if (!pill) {
      let segs = "";
      for (let i = 0; i < 10; i++) segs += '<span class="tmd-sn-seg"></span>';
      pill = document.createElement("button");
      pill.type = "button";
      pill.className = "tmd-sn-pill";
      pill.setAttribute("aria-label", "Supernova 10:71 session timer");
      pill.innerHTML =
        '<span class="tmd-sn-led" aria-hidden="true"></span>' +
        '<span class="tmd-sn-pill-body">' +
        '<span class="tmd-sn-pill-top">' +
        '<span class="tmd-sn-pill-label">SIGNAL</span>' +
        '<span class="tmd-sn-pill-val">' +
        '<span class="tmd-sn-time">00:00</span>' +
        '<span class="tmd-sn-pill-sep">/</span>' +
        '<span class="tmd-sn-num-10">10</span><span class="tmd-sn-num-col">:</span><span class="tmd-sn-num-71">71</span>' +
        '</span>' +
        '</span>' +
        '<span class="tmd-sn-segs">' + segs + '</span>' +
        '</span>' +
        '<span class="tmd-sn-socket" aria-hidden="true"></span>';
      pill.addEventListener("click", () => {
        if (Number(sessionStorage.getItem(KEY) || "0") >= THRESHOLD_SECONDS) {
          sessionStorage.setItem(STATE_KEY, "open");
          renderBar();
        }
      });
      document.body.appendChild(pill);
    }
    const clamped = Math.min(elapsed, THRESHOLD_SECONDS);
    const filled = Math.min(10, Math.floor((clamped / THRESHOLD_SECONDS) * 10));
    const timeEl = pill.querySelector(".tmd-sn-time");
    if (timeEl) timeEl.textContent = fmt(clamped);
    pill.querySelectorAll(".tmd-sn-seg").forEach((el, idx) => {
      el.classList.toggle("is-on", idx < filled);
    });
  }

  function renderBar() {
    removePill();
    if (bar) return;
    const seq =
      '<span class="tmd-sn-seq">' +
      '<span>TOTAL MARKET DOMINANCE</span><span class="tmd-sn-gem">◆</span>' +
      '<span>SIGNAL 10:71 LOCKED</span><span class="tmd-sn-gem">◆</span>' +
      '<span>HOMUNCULUS SERUM DOSAGE 1:1 · SOUL INBOUND</span><span class="tmd-sn-gem">◆</span>' +
      '<span>TMD-FRACTURE // 1071.TRADE</span><span class="tmd-sn-gem">◆</span>' +
      '</span>';

    bar = document.createElement("aside");
    bar.className = "tmd-supernova-bar";
    bar.setAttribute("role", "status");
    bar.innerHTML =
      BG_NET_SVG +
      '<div class="tmd-sn-left">' +
      VIAL_SVG +
      '<div class="tmd-sn-id-stack">' +
      '<div class="tmd-sn-id-top"><span class="tmd-sn-led"></span><span>SUPERNOVA</span></div>' +
      '<div class="tmd-sn-id-main"><span class="tmd-sn-num-10">10</span><span class="tmd-sn-num-col">:</span><span class="tmd-sn-num-71">71</span></div>' +
      '</div>' +
      '</div>' +
      CABLE_SVG +
      '<div class="tmd-supernova-track"><div class="tmd-supernova-marquee">' + seq + seq + '</div></div>' +
      CABLE_SVG +
      '<div class="tmd-sn-right">' +
      '<a class="tmd-sn-link" href="https://1071.trade" target="_blank" rel="noopener noreferrer">' +
      '<span class="tmd-sn-link-arrow">▶</span><span>1071.TRADE</span>' +
      '</a>' +
      '<button type="button" class="tmd-supernova-btn tmd-sn-min" aria-label="Minimize">–</button>' +
      '<button type="button" class="tmd-supernova-btn tmd-sn-close" aria-label="Close">×</button>' +
      '</div>';

    bar.querySelector(".tmd-sn-min")?.addEventListener("click", () => {
      sessionStorage.setItem(STATE_KEY, "pill");
      renderPill(THRESHOLD_SECONDS);
    });
    bar.querySelector(".tmd-sn-close")?.addEventListener("click", () => {
      removeBar();
      sessionStorage.setItem(STATE_KEY, "closed");
    });
    document.body.appendChild(bar);
  }

  window.__tmdTriggerSupernova = () => {
    sessionStorage.setItem(KEY, String(THRESHOLD_SECONDS));
    sessionStorage.setItem(STATE_KEY, "open");
    renderBar();
  };

  window.__tmdSetSupernovaElapsed = (seconds) => {
    const s = Math.max(0, Number(seconds) || 0);
    sessionStorage.setItem(KEY, String(s));
    if (s >= THRESHOLD_SECONDS) {
      sessionStorage.setItem(STATE_KEY, "open");
      renderBar();
    } else {
      sessionStorage.setItem(STATE_KEY, "pill");
      renderPill(s);
    }
  };

  const state = sessionStorage.getItem(STATE_KEY);
  const initialElapsed = Number(sessionStorage.getItem(KEY) || "0");

  if (state === "closed") return;
  if (state === "open" || initialElapsed >= THRESHOLD_SECONDS) {
    renderBar();
    return;
  }

  renderPill(initialElapsed);

  const timer = setInterval(() => {
    if (document.hidden) return;
    const elapsed = Number(sessionStorage.getItem(KEY) || "0") + 1;
    sessionStorage.setItem(KEY, String(elapsed));
    if (elapsed >= THRESHOLD_SECONDS) {
      clearInterval(timer);
      if (sessionStorage.getItem(STATE_KEY) !== "closed") {
        sessionStorage.setItem(STATE_KEY, "open");
        renderBar();
      }
    } else if (sessionStorage.getItem(STATE_KEY) !== "closed") {
      renderPill(elapsed);
    }
  }, 1000);
})();
