/* ==========================================================================
   Dynamic UI, Modals, Gallery, Guestbook, Customization & Classic Mode
   ========================================================================== */

(function () {
  const data = window.PORTFOLIO_DATA || {};
  const store = window.AjiStore;
  const audio = window.AjiAudio;
  const mg = window.AjiMiniGames;
  const ic = (name, size = 15) => (window.AjiIcons ? window.AjiIcons.svg(name, size) : "");

  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalTag = document.getElementById("modalTag");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const toastStack = document.getElementById("toastStack");

  const lightbox = document.getElementById("lightbox");
  const lightboxImgWrap = document.getElementById("lightboxImgWrap");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxCloseBtn = document.getElementById("lightboxCloseBtn");
  const lightboxPrevBtn = document.getElementById("lightboxPrevBtn");
  const lightboxNextBtn = document.getElementById("lightboxNextBtn");

  let activeModal = null;
  let typewriterTimer = null;
  let vizBars = [];
  let lightboxList = [];
  let lightboxIdx = 0;

  let worldHooks = {
    onWarp: () => {},
    onWarpToNpc: () => {},
    onStatsChange: () => {},
    onCatFeed: () => {},
    onCelebrate: () => {},
    onLangChange: () => {},
    onThemeChange: () => {},
    getThemeMode: () => "auto",
  };

  function setWorldHooks(hooks) {
    worldHooks = { ...worldHooks, ...hooks };
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const s = Math.floor(sec);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  function formatDateId(iso) {
    try {
      return new Date(iso).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "";
    }
  }

  function showToast(text, variant = "gold") {
    const el = document.createElement("div");
    el.className = `toast ${variant}`;
    el.textContent = text;
    toastStack.appendChild(el);
    setTimeout(() => el.remove(), 2900);
  }

  function avatarSvg(mood = "smile") {
    const app = store.state.appearance;
    const hoodie = app.hoodieColor || "#3b82f6";
    const hoodieDark = app.hoodieDark || "#2563eb";
    const acc = app.accessory || "glasses";
    const mouth =
      mood === "happy"
        ? `<rect x="6" y="7" width="4" height="1" fill="#e07a5f"/><rect x="7" y="8" width="2" height="1" fill="#e07a5f"/>`
        : mood === "excited"
        ? `<rect x="6" y="7" width="4" height="2" fill="#e07a5f"/><rect x="7" y="7" width="2" height="1" fill="#fff8ea"/>`
        : `<rect x="7" y="7" width="2" height="1" fill="#e07a5f"/>`;

    const accessorySvg =
      acc === "glasses"
        ? `<rect x="4" y="5" width="3" height="2" fill="none" stroke="#ffd166" stroke-width="0.6"/>
           <rect x="9" y="5" width="3" height="2" fill="none" stroke="#ffd166" stroke-width="0.6"/>
           <rect x="7" y="5.7" width="2" height="0.5" fill="#ffd166"/>`
        : acc === "cap"
        ? `<rect x="3" y="1" width="10" height="3" fill="#e07a5f"/><rect x="9" y="3" width="6" height="1.2" fill="#c94f35"/>`
        : acc === "headphone"
        ? `<rect x="2" y="3" width="1.6" height="4" fill="#72efdd"/><rect x="12.4" y="3" width="1.6" height="4" fill="#72efdd"/><rect x="3" y="1" width="10" height="1.2" fill="#72efdd"/>`
        : acc === "crown"
        ? `<rect x="4" y="0" width="8" height="2" fill="#ffd166"/><rect x="4" y="-1" width="1.6" height="1.4" fill="#ffd166"/><rect x="7.2" y="-1.4" width="1.6" height="1.8" fill="#ffd166"/><rect x="10.4" y="-1" width="1.6" height="1.4" fill="#ffd166"/>`
        : "";

    return `
      <svg viewBox="0 -2 16 18" class="pixel-svg" aria-hidden="true">
        <rect x="4" y="1" width="8" height="2" fill="#231942"/>
        <rect x="3" y="2" width="10" height="3" fill="#231942"/>
        <rect x="3" y="5" width="2" height="2" fill="#231942"/>
        <rect x="11" y="5" width="2" height="2" fill="#231942"/>
        <rect x="4" y="4" width="8" height="5" fill="#f7c8a0"/>
        <rect x="5" y="6" width="1" height="1" fill="#1d243b"/>
        <rect x="10" y="6" width="1" height="1" fill="#1d243b"/>
        ${mouth}
        ${accessorySvg}
        <rect x="3" y="9" width="10" height="5" fill="${hoodie}"/>
        <rect x="6" y="9" width="4" height="5" fill="#fff6e5"/>
        <rect x="2" y="10" width="2" height="4" fill="${hoodieDark}"/>
        <rect x="12" y="10" width="2" height="4" fill="${hoodieDark}"/>
        <rect x="4" y="11" width="1" height="1" fill="#ffd166"/>
      </svg>
    `;
  }

  function updateHudAvatar() {
    const chip = document.querySelector(".avatar-chip");
    if (chip) chip.innerHTML = avatarSvg("smile");
  }

  function clearTypewriter() {
    if (typewriterTimer) {
      clearInterval(typewriterTimer);
      typewriterTimer = null;
    }
  }

  function copyToClipboard(val) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).catch(() => fallbackCopy(val));
    } else {
      fallbackCopy(val);
    }
    audio.playCoin();
    showToast(`📋 Disalin: ${val}`, "emerald");
  }

  function fallbackCopy(val) {
    const inp = document.createElement("input");
    inp.value = val;
    document.body.appendChild(inp);
    inp.select();
    document.execCommand("copy");
    inp.remove();
  }

  /* ------------------------------------------------------------------------
     LIGHTBOX
     ------------------------------------------------------------------------ */
  function openLightbox(list, startIndex = 0) {
    lightboxList = list;
    lightboxIdx = startIndex;
    renderLightboxItem();
    lightbox.classList.remove("hidden");
    audio.playCamera();
  }

  function renderLightboxItem() {
    const item = lightboxList[lightboxIdx];
    if (!item) return;
    if (item.src) {
      lightboxImgWrap.innerHTML = `<img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.title)}" />`;
    } else {
      lightboxImgWrap.innerHTML = `
        <div class="lb-placeholder" style="background:${item.placeholderGradient || "linear-gradient(135deg,#2563eb,#72efdd)"}">
          <span>${item.placeholderIcon || "📸"}</span>
          <small>Taruh foto aslimu di assets/gallery/</small>
        </div>`;
    }
    lightboxCaption.innerHTML = `
      <strong>${escapeHtml(item.title)}</strong>
      <span class="lb-date">${escapeHtml(item.date || "")}</span>
      <p>${escapeHtml(item.caption || "")}</p>
    `;
  }

  function closeLightbox() {
    lightbox.classList.add("hidden");
  }

  lightboxCloseBtn.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  lightboxPrevBtn.addEventListener("click", () => {
    if (!lightboxList.length) return;
    lightboxIdx = (lightboxIdx - 1 + lightboxList.length) % lightboxList.length;
    audio.playBlip();
    renderLightboxItem();
  });
  lightboxNextBtn.addEventListener("click", () => {
    if (!lightboxList.length) return;
    lightboxIdx = (lightboxIdx + 1) % lightboxList.length;
    audio.playBlip();
    renderLightboxItem();
  });

  /* ------------------------------------------------------------------------
     MODAL ROUTER
     ------------------------------------------------------------------------ */
  function isModalOpen() {
    return Boolean(activeModal);
  }

  function getActiveModal() {
    return activeModal;
  }

  function closeModal(silent = false) {
    if (!activeModal) return;
    clearTypewriter();
    if (mg) mg.cleanupCurrent();
    modalBackdrop.classList.add("hidden");
    activeModal = null;
    if (!silent) audio.playClose();
  }

  modalCloseBtn.addEventListener("click", () => closeModal());
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  function openModal(id, customTag = "", customTitle = "") {
    clearTypewriter();
    if (mg) mg.cleanupCurrent();
    activeModal = id;
    modalBody.innerHTML = "";
    modalBackdrop.classList.remove("hidden");
    modalBody.scrollTop = 0;

    const map = {
      about: ["ZONA 01 · PROFILE", "About Me — Aji Sanjaya", renderAbout],
      funfact: ["ZONA 02 · CONTACT", "Fun Fact & Kontak", renderFunFact],
      classmates: ["ZONA 03 · CLASS", "Kelas XII Al-Biruni & Teman", renderClassmates],
      music: ["ZONA 04 · AUDIO", "Musik & Pencarian Online", renderMusic],
      cahaya: ["ZONA 05 · PROJECT 01", "CV.CAHAYA ABADI", () => renderProject("cahaya")],
      smastic: ["ZONA 06 · PROJECT 02", "SMASTIC V2 — Portal Sekolah", () => renderProject("smastic")],
      gallery: ["ZONA 07 · GALLERY", "Galeri Foto", renderGallery],
      arcade: ["ZONA 08 · ARCADE", "Teka-Teki & Mini-Game", renderArcade],
      guestbook: ["COMMUNITY · GUESTBOOK", "Komentar Pengunjung", renderGuestbook],
      customize: ["PERSONALIZE", "Kustomisasi Karakter & Suasana", renderCustomize],
      achievements: ["COLLECTION", "Lencana Pencapaian", renderAchievements],
      npc_teacher: ["NPC · GURU TIK / KKA", "Inspirasi Awal Belajar Web", renderNpcTeacher],
      npc_friend: ["NPC · XII AL-BIRUNI", "Obrolan Teman Kelas", renderNpcFriend],
      eterious: ["COHORT · ETERIOUS", "Angkatan ETERIOUS (67 NPC)", renderEteriousDirectory],
      journey: ["CODING LAB · TIMELINE", "Perjalanan Belajar Aji", renderJourney],
      observatory: ["OBSERVATORY · ACHIEVEMENTS", "Menara Bintang & Lencana", renderObservatory],
      catpark: ["CAT SANCTUARY", "Taman Kucing Mochi", renderCatPark],
      coffee: ["COZY CORNER", "Kedai Kopi & Inspirasi", renderCoffee],
      palette: ["QUICK SEARCH", "Pencarian Cepat (Ctrl + K)", renderCommandPalette],
      help: ["GUIDE", "Panduan Bermain", renderHelp],
      quick: ["OVERVIEW", "Ringkasan Portofolio", renderQuickSummary],
      quiz: ["MINI-GAME · QUIZ", "Teka-Teki & Kuis Santai", () => mg.renderQuizGame(modalBody, { onBack: () => openModal("arcade") })],
      memory: ["MINI-GAME · MEMORY", "Flip & Match", () => mg.renderMemoryGame(modalBody, { onBack: () => openModal("arcade"), onCelebrate: (m) => { showToast(m, "emerald"); worldHooks.onCelebrate(); } })],
      fishing: ["MINI-GAME · POND", "Mancing untuk Mochi", () => mg.renderFishingGame(modalBody, { onBack: () => openModal("arcade"), onFishCaught: (f) => { worldHooks.onCatFeed(f); worldHooks.onStatsChange(); } })],
    };

    const entry = map[id];
    if (!entry) {
      closeModal(true);
      return;
    }

    modalTag.textContent = customTag || entry[0];
    modalTitle.textContent = customTitle || entry[1];
    entry[2]();
    audio.playOpen();

    if (id === "gallery" || id === "classmates") {
      store.state.hasOpenedGallery = true;
      store.save();
      store.unlockAchievement("gallery_fan");
    }

    bindCommonModalButtons();
  }

  function bindCommonModalButtons() {
    modalBody.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.jump;
        closeModal(true);
        worldHooks.onWarp(target, true);
      });
    });
    modalBody.querySelectorAll("[data-open]").forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn.dataset.open));
    });
    modalBody.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal());
    });
    modalBody.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => copyToClipboard(btn.dataset.copy));
    });
  }

  /* ------------------------------------------------------------------------
     1. ABOUT ME (Typewriter RPG Dialogue + Expression Switch)
     ------------------------------------------------------------------------ */
  function renderAbout() {
    const paras = data.aboutParagraphs || [];
    modalBody.innerHTML = `
      <div class="rpg-dialogue">
        <div class="npc-frame">
          <div class="npc-portrait" id="aboutPortrait">${avatarSvg("happy")}</div>
          <div class="npc-label">${escapeHtml(data.profile.name)}</div>
          <div class="npc-sublabel">Siswa · XII Al-Biruni</div>
          <button class="hud-pill-btn skip-type-btn" id="skipTypeBtn" type="button">⏩ Tampilkan Semua</button>
        </div>
        <div class="dialogue-text" id="aboutDialogueText"></div>
      </div>
      <div class="modal-footer-actions">
        <button class="pixel-btn btn-emerald" data-jump="funfact" type="button">Fun Fact ${ic("arrowRight", 14)}</button>
        <button class="pixel-btn btn-gold" data-open="journey" type="button">${ic("compass", 14)} Timeline</button>
        <button class="pixel-btn btn-dark" data-jump="classmates" type="button">${ic("school", 14)} Kelas</button>
      </div>
    `;

    const box = modalBody.querySelector("#aboutDialogueText");
    const portrait = modalBody.querySelector("#aboutPortrait");
    const skipBtn = modalBody.querySelector("#skipTypeBtn");

    let pIdx = 0;
    let cIdx = 0;
    const pEls = paras.map((p) => {
      const el = document.createElement("p");
      if (p.style === "greeting") el.className = "greeting-line";
      if (p.style === "closing") el.className = "closing-line";
      box.appendChild(el);
      return el;
    });

    function showAll() {
      clearTypewriter();
      paras.forEach((p, i) => { pEls[i].textContent = p.text; });
      if (portrait) portrait.innerHTML = avatarSvg("happy");
      if (skipBtn) skipBtn.classList.add("hidden");
    }

    skipBtn.onclick = showAll;

    typewriterTimer = setInterval(() => {
      if (pIdx >= paras.length) {
        showAll();
        return;
      }
      const cur = paras[pIdx];
      if (cIdx === 0 && portrait) portrait.innerHTML = avatarSvg(cur.mood || "smile");
      cIdx += 3;
      pEls[pIdx].textContent = cur.text.slice(0, cIdx);
      if (cIdx >= cur.text.length) {
        pIdx += 1;
        cIdx = 0;
      }
    }, 20);
  }

  /* ------------------------------------------------------------------------
     2. FUN FACT & SOSIAL
     ------------------------------------------------------------------------ */
  function renderFunFact() {
    const factsHtml = (data.funFacts || [])
      .map(
        (f) => `
      <div class="info-tile">
        <span class="tile-icon">${f.icon}</span>
        <div>
          <div class="tile-label">${escapeHtml(f.label)}</div>
          <div class="tile-value">
            ${escapeHtml(f.value)}
            ${f.linkUrl ? `<a class="inline-link" href="${escapeHtml(f.linkUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(f.linkText)}</a>` : ""}
          </div>
        </div>
      </div>`
      )
      .join("");

    const socialsHtml = (data.socials || [])
      .map((s) => {
        if (s.type === "copy") {
          return `
            <button class="social-card copy-card" data-copy="${escapeHtml(s.copyValue)}" type="button">
              <span class="social-badge ${s.cls}">${escapeHtml(s.badge)}</span>
              <div class="social-info">
                <div class="social-platform">${escapeHtml(s.platform)}</div>
                <div class="social-handle">${escapeHtml(s.handle)}</div>
              </div>
              <span class="social-arrow">Salin</span>
            </button>`;
        }
        return `
          <a class="social-card" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">
            <span class="social-badge ${s.cls}">${escapeHtml(s.badge)}</span>
            <div class="social-info">
              <div class="social-platform">${escapeHtml(s.platform)}</div>
              <div class="social-handle">${escapeHtml(s.handle)}</div>
            </div>
            <span class="social-arrow">↗</span>
          </a>`;
      })
      .join("");

    modalBody.innerHTML = `
      <div class="stats-grid">${factsHtml}</div>
      <div class="section-divider"><span>🔗 KONTAK &amp; SOSIAL MEDIA</span></div>
      <div class="social-grid">${socialsHtml}</div>
      <div class="modal-footer-actions">
        <button class="pixel-btn btn-gold" data-jump="cahaya" type="button">Lihat Proyek ${ic("arrowRight", 14)}</button>
        <button class="pixel-btn btn-emerald" data-open="guestbook" type="button">${ic("message", 14)} Tulis Komentar</button>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     3. KELAS XII AL-BIRUNI & TEMAN-TEMAN
     ------------------------------------------------------------------------ */
  function renderClassmates() {
    const cls = data.classInfo || {};
    const hlHtml = (cls.highlights || [])
      .map(
        (h) => `
      <div class="info-tile">
        <span class="tile-icon">${h.icon}</span>
        <div>
          <div class="tile-label">${escapeHtml(h.title)}</div>
          <div class="tile-value small-val">${escapeHtml(h.text)}</div>
        </div>
      </div>`
      )
      .join("");

    const friendsHtml = (cls.friends || [])
      .map(
        (f) => `
      <div class="friend-card">
        <div class="friend-avatar">${f.icon || "😊"}</div>
        <div class="friend-meta">
          <div class="friend-name">${escapeHtml(f.name)}</div>
          <div class="friend-role">${escapeHtml(f.role)}</div>
          <p>${escapeHtml(f.note)}</p>
          ${f.ig ? `<a class="inline-link" href="https://instagram.com/${escapeHtml(f.ig)}" target="_blank" rel="noopener noreferrer">@${escapeHtml(f.ig)}</a>` : ""}
        </div>
      </div>`
      )
      .join("");

    modalBody.innerHTML = `
      <div class="class-hero">
        <div class="class-badge-big">🎓</div>
        <div>
          <div class="project-kicker">${escapeHtml(cls.school)}</div>
          <h3>Kelas ${escapeHtml(cls.name)}</h3>
          <p>${escapeHtml(cls.description)}</p>
          <p class="class-motto">“${escapeHtml(cls.motto)}”</p>
          <a class="pixel-btn btn-gold btn-sm" href="${escapeHtml(cls.instagramUrl)}" target="_blank" rel="noopener noreferrer">
            📸 IG Kelas @${escapeHtml(cls.instagram)}
          </a>
        </div>
      </div>

      <div class="section-divider"><span>✨ CERITA &amp; SUASANA KELAS</span></div>
      <div class="stats-grid">${hlHtml}</div>

      <div class="section-divider"><span>🤝 TEMAN-TEMAN &amp; SOSOK BERARTI</span></div>
      <div class="friends-grid">${friendsHtml}</div>

      <details class="music-guide mt-14">
        <summary>🛠️ Cara Menambahkan Nama Teman-Temanmu</summary>
        <p>Buka file <code>config/portfolio-data.js</code> → cari bagian <code>classInfo.friends</code> lalu tambahkan nama, peran, catatan seru, dan username IG temanmu!</p>
      </details>

      <div class="modal-footer-actions">
        <button class="pixel-btn btn-gold" data-open="eterious" type="button">${ic("users", 14)} Direktori ETERIOUS (67)</button>
        <button class="pixel-btn btn-emerald" data-open="gallery" type="button">${ic("image", 14)} Galeri Foto</button>
        <button class="pixel-btn btn-dark" data-open="guestbook" type="button">${ic("message", 14)} Komentar</button>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     4. PROJECTS (Screenshot / Mockup + Like + Live/Repo Links)
     ------------------------------------------------------------------------ */
  function renderProject(projectId) {
    const p = (data.projects || []).find((item) => item.id === projectId);
    if (!p) return;

    const likes = Number(store.state.projectLikes[p.id]) || 0;
    const isLiked = store.state.projectLikes[`liked_${p.id}`];

    const mediaHtml = p.screenshot
      ? `<div class="project-screenshot"><img src="${escapeHtml(p.screenshot)}" alt="${escapeHtml(p.title)}" /></div>`
      : p.mockType === "cahaya"
      ? `
        <div class="project-mockup">
          <div class="mock-topbar">
            <span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>
            <span class="mock-title">CV. CAHAYA ABADI</span>
            <span class="mock-pill">🌙 Dark</span>
          </div>
          <div class="mock-grid">
            <div class="mock-stat"><small>Total Utang</small><strong>Rp 42,5 jt</strong></div>
            <div class="mock-stat accent"><small>Terbayar</small><strong>68%</strong></div>
          </div>
          <div class="mock-bars" aria-hidden="true">
            <span style="height:36%"></span><span style="height:62%"></span><span style="height:48%"></span>
            <span style="height:82%"></span><span style="height:55%"></span><span style="height:92%"></span>
          </div>
          <div class="mock-row"><span>Cicilan #04</span><span class="mock-badge">Bertahap ✓</span></div>
        </div>`
      : "";

    const bodyContent =
      p.features && p.features.length
        ? `
          <div class="smastic-header">
            <div>
              <div class="project-kicker">${escapeHtml(p.kicker)}</div>
              <h3>${escapeHtml(p.title)}</h3>
              <p>${escapeHtml(p.description)}</p>
            </div>
            <div class="feature-counter-badge">${p.features.length} FITUR AKTIF</div>
          </div>
          ${p.screenshot ? `<div class="project-screenshot wide"><img src="${escapeHtml(p.screenshot)}" alt="${escapeHtml(p.title)}" /></div>` : ""}
          <div class="features-grid">
            ${p.features.map((f) => `<div class="feature-item"><span>${f.icon}</span>${escapeHtml(f.text)}</div>`).join("")}
          </div>`
        : `
          <div class="project-hero">
            ${mediaHtml}
            <div class="project-details">
              <div class="project-kicker">${escapeHtml(p.kicker)}</div>
              <h3>${escapeHtml(p.title)}</h3>
              <p>${escapeHtml(p.description)}</p>
              <div class="chip-list">
                ${(p.tech || []).map((t) => `<span class="chip">${escapeHtml(t)}</span>`).join("")}
              </div>
              <div class="mini-feature-list">
                ${(p.highlights || []).map((h) => `<div>${escapeHtml(h)}</div>`).join("")}
              </div>
            </div>
          </div>`;

    const actionLinks = `
      ${p.liveUrl ? `<a class="pixel-btn btn-emerald" href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer">${ic("globe", 14)} Buka Website Live</a>` : ""}
      ${p.repoUrl ? `<a class="pixel-btn btn-dark" href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener noreferrer">Source Code</a>` : ""}
    `;

    modalBody.innerHTML = `
      ${bodyContent}
      <div class="project-like-bar">
        <button class="pixel-btn ${isLiked ? "btn-gold" : "btn-dark"}" id="projLikeBtn" type="button">
          ${ic("heart", 14)} ${isLiked ? "Disukai" : "Suka Proyek"} <span id="projLikeCount">${likes}</span>
        </button>
        ${p.liveUrl ? `<a class="inline-link" href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.liveUrl)}</a>` : ""}
      </div>
      <div class="modal-footer-actions">
        ${actionLinks}
        <button class="pixel-btn btn-gold" data-jump="${p.id === "cahaya" ? "smastic" : "gallery"}" type="button">
          ${p.id === "cahaya" ? "SMASTIC V2" : "Galeri Foto"} ${ic("arrowRight", 14)}
        </button>
        <button class="pixel-btn btn-dark" data-close="true" type="button">Kembali</button>
      </div>
    `;

    modalBody.querySelector("#projLikeBtn").onclick = () => {
      if (store.state.projectLikes[`liked_${p.id}`]) {
        showToast("Kamu sudah menyukai proyek ini! ♥", "pink");
        return;
      }
      store.state.projectLikes[`liked_${p.id}`] = true;
      store.state.projectLikes[p.id] = (Number(store.state.projectLikes[p.id]) || 0) + 1;
      store.save();
      audio.playCoin();
      showToast(`♥ Terima kasih sudah menyukai ${p.shortLabel}!`, "pink");
      renderProject(p.id);
      bindCommonModalButtons();
    };
  }

  /* ------------------------------------------------------------------------
     5. GALERI FOTO (Filter + Lightbox + Tambah Foto Preview)
     ------------------------------------------------------------------------ */
  let galleryFilter = "all";

  function getAllPhotos() {
    return Array.isArray(data.photos) ? data.photos : [];
  }

  function renderGallery() {
    const cats = data.galleryCategories || [{ id: "all", label: "Semua" }];
    const allPhotos = getAllPhotos();
    const filtered = galleryFilter === "all" ? allPhotos : allPhotos.filter((ph) => ph.category === galleryFilter);

    modalBody.innerHTML = `
      <div class="gallery-toolbar">
        <div class="cat-tabs">
          ${cats
            .map(
              (c) => `<button class="cat-tab ${galleryFilter === c.id ? "active" : ""}" data-cat="${c.id}" type="button">${escapeHtml(c.label)}</button>`
            )
            .join("")}
        </div>
      </div>

      ${
        filtered.length
          ? `<div class="gallery-grid" id="galleryGrid">
              ${filtered
                .map(
                  (ph, i) => `
                <button class="photo-card" data-pidx="${i}" type="button">
                  <div class="photo-thumb">
                    <img src="${escapeHtml(ph.src)}" alt="${escapeHtml(ph.title)}" loading="lazy" />
                  </div>
                  <div class="photo-meta">
                    <div class="photo-title">${escapeHtml(ph.title)}</div>
                    <div class="photo-date">${escapeHtml(ph.date || "")}</div>
                  </div>
                </button>`
                )
                .join("")}
            </div>`
          : `<div class="gallery-empty">${ic("image", 34)}<p>Belum ada foto di galeri.</p></div>`
      }
    `;

    modalBody.querySelectorAll(".cat-tab").forEach((btn) => {
      btn.onclick = () => {
        audio.playBlip();
        galleryFilter = btn.dataset.cat;
        renderGallery();
        bindCommonModalButtons();
      };
    });

    modalBody.querySelectorAll(".photo-card").forEach((card) => {
      card.onclick = () => openLightbox(filtered, Number(card.dataset.pidx));
    });
  }

  /* ------------------------------------------------------------------------
     6. BUKU TAMU / KOMENTAR PENGUNJUNG
     ------------------------------------------------------------------------ */
  async function renderGuestbook() {
    modalBody.innerHTML = `
      <div class="gb-status-row">
        <span class="gb-mode-pill local" id="gbBackendPill">Memeriksa koneksi...</span>
        <span class="gb-tip">Komentar positif bikin semangat berkarya.</span>
      </div>

      <form class="gb-form" id="gbForm">
        <div class="gb-row-2">
          <input type="text" id="gbName" maxlength="40" placeholder="Nama kamu..." value="${escapeHtml(store.getRawPlayerName())}" required />
          <select id="gbRole" aria-label="Peran">
            <option value="Visitor">Pengunjung</option>
            <option value="Teman Kelas">Teman ETERIOUS</option>
            <option value="Guru">Guru / Mentor</option>
            <option value="Developer">Fellow Dev</option>
          </select>
        </div>
        <div class="gb-row-meta">
          <div class="gb-emojis" id="gbEmojis">
            ${["V", "D", "G", "C", "F"].map((tag, i) => `<button type="button" class="emoji-pick tag-pick ${i === 0 ? "active" : ""}" data-em="${tag}" title="${tag}">${tag}</button>`).join("")}
          </div>
          <div class="gb-stars" id="gbStars" aria-label="Penilaian bintang">
            ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star-pick active" data-rate="${n}">★</button>`).join("")}
          </div>
        </div>
        <textarea id="gbMessage" rows="3" maxlength="320" placeholder="Tulis pesan, kesan, atau semangat untuk portofolio Aji..." required></textarea>
        <div class="gb-submit-row">
          <span class="gb-char" id="gbChar">0/320</span>
          <button class="pixel-btn btn-gold" id="gbSubmitBtn" type="submit">${ic("send", 14)} Kirim Komentar</button>
        </div>
      </form>

      <div class="section-divider"><span>PESAN PENGUNJUNG</span></div>
      <div class="gb-list" id="gbList"><div class="gb-loading">Memuat pesan...</div></div>

      <details class="music-guide mt-14">
        <summary>Integrasi Database: Firebase, Supabase &amp; XAMPP</summary>
        <p>Prioritas otomatis: <strong>Firebase Firestore</strong> → <strong>Supabase Cloud</strong> → <strong>XAMPP MySQL</strong> → <strong>Mode Lokal</strong>. Panduan keamanan &amp; setup lengkap ada di <code>FIREBASE_SETUP.md</code> dan <code>SUPABASE_SETUP.md</code>.</p>
      </details>
    `;

    let selectedEmoji = "V";
    let selectedRating = 5;

    modalBody.querySelectorAll(".emoji-pick").forEach((b) => {
      b.onclick = () => {
        selectedEmoji = b.dataset.em;
        modalBody.querySelectorAll(".emoji-pick").forEach((x) => x.classList.toggle("active", x === b));
      };
    });

    modalBody.querySelectorAll(".star-pick").forEach((b) => {
      b.onclick = () => {
        selectedRating = Number(b.dataset.rate);
        modalBody.querySelectorAll(".star-pick").forEach((x) => x.classList.toggle("active", Number(x.dataset.rate) <= selectedRating));
      };
    });

    const msgEl = modalBody.querySelector("#gbMessage");
    const charEl = modalBody.querySelector("#gbChar");
    msgEl.oninput = () => {
      charEl.textContent = `${msgEl.value.length}/320`;
    };

    const form = modalBody.querySelector("#gbForm");
    form.onsubmit = async (e) => {
      e.preventDefault();
      const btn = modalBody.querySelector("#gbSubmitBtn");
      btn.disabled = true;
      btn.textContent = "Mengirim...";
      const res = await store.postComment({
        name: modalBody.querySelector("#gbName").value,
        role: modalBody.querySelector("#gbRole").value,
        emoji: selectedEmoji,
        rating: selectedRating,
        message: msgEl.value,
      });
      btn.disabled = false;
      btn.textContent = "📨 Kirim Komentar";
      if (!res.ok) {
        showToast(`⚠ ${res.error}`, "pink");
        audio.playWrong();
        return;
      }
      audio.playFanfare();
      showToast("💬 Terima kasih atas komentarnya!", "emerald");
      form.reset();
      charEl.textContent = "0/320";
      loadCommentList();
    };

    async function loadCommentList() {
      const listEl = modalBody.querySelector("#gbList");
      const pillEl = modalBody.querySelector("#gbBackendPill");
      if (!listEl) return;
      const { comments, backend } = await store.fetchComments();
      if (pillEl) {
        if (backend === "firebase") {
          pillEl.className = "gb-mode-pill online";
          pillEl.textContent = "Terhubung: Firebase Firestore";
        } else if (backend === "supabase") {
          pillEl.className = "gb-mode-pill online";
          pillEl.textContent = "Terhubung: Supabase Cloud";
        } else if (backend === "xampp") {
          pillEl.className = "gb-mode-pill online";
          pillEl.textContent = "Terhubung: XAMPP MySQL";
        } else {
          pillEl.className = "gb-mode-pill local";
          pillEl.textContent = "Mode Lokal (Offline Storage)";
        }
      }
      if (!comments.length) {
        listEl.innerHTML = `<p class="gb-empty">Belum ada komentar. Jadilah yang pertama menulis pesan.</p>`;
        return;
      }
      listEl.innerHTML = comments
        .map((c) => {
          const liked = store.state.likedComments.includes(c.id);
          const starsTxt = "★".repeat(Math.max(1, Math.min(5, c.rating || 5)));
          const initial = (c.name || "V").trim().charAt(0).toUpperCase();
          return `
            <div class="gb-card">
              <div class="gb-card-top">
                <div class="gb-author">
                  <span class="gb-av">${escapeHtml(initial)}</span>
                  <div>
                    <strong>${escapeHtml(c.name)}</strong>
                    <small>${escapeHtml(c.role || "Visitor")} · ${formatDateId(c.createdAt)}</small>
                  </div>
                </div>
                <span class="gb-card-stars">${starsTxt}</span>
              </div>
              <p class="gb-msg">${escapeHtml(c.message)}</p>
              <div class="gb-card-actions">
                <button class="gb-like-btn ${liked ? "liked" : ""}" data-cid="${escapeHtml(c.id)}" type="button">
                  ${ic("heart", 12)} <span>${c.likes || 0}</span>
                </button>
                ${c.isOwn ? `<button class="gb-del-btn" data-did="${escapeHtml(c.id)}" type="button">${ic("trash", 12)} Hapus</button>` : ""}
              </div>
            </div>`;
        })
        .join("");

      listEl.querySelectorAll(".gb-like-btn").forEach((btn) => {
        btn.onclick = async () => {
          const target = comments.find((x) => x.id === btn.dataset.cid);
          if (!target) return;
          const ok = await store.toggleLikeComment(target);
          if (ok) {
            audio.playCoin();
            loadCommentList();
          }
        };
      });

      listEl.querySelectorAll(".gb-del-btn").forEach((btn) => {
        btn.onclick = () => {
          store.deleteLocalComment(btn.dataset.did);
          audio.playClose();
          showToast("Komentar dihapus.", "gold");
          loadCommentList();
        };
      });
    }

    loadCommentList();
  }

  /* ------------------------------------------------------------------------
     7. MUSIC JUKEBOX + FULL STREAM SEARCH (Audius + iTunes) + FULL LYRICS (LRCLIB)
     ------------------------------------------------------------------------ */
  let musicTab = "playlist"; // "playlist" | "search" | "lyrics"
  let searchSource = "youtube"; // "youtube" (full embed/API) | "audius" (full stream) | "itunes" (30s)
  let onlineQuery = "";
  let onlineResults = [];
  let onlineStatus = ""; // "" | "loading" | "error" | "done"

  // Full Lyrics State (LRCLIB)
  let lyricsTrackKey = "";
  let lyricsStatus = ""; // "" | "loading" | "ready" | "empty" | "error"
  let lyricsPlain = "";
  let lyricsSynced = []; // [{ time: sec, text }]
  let lastActiveLyricIdx = -1;

  function parseLrc(lrcText) {
    if (!lrcText) return [];
    const lines = lrcText.split(/\r?\n/);
    const parsed = [];
    for (const line of lines) {
      const m = line.match(/\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)/);
      if (m) {
        const sec = parseInt(m[1], 10) * 60 + parseFloat(m[2]);
        const text = m[3].trim();
        if (text) parsed.push({ time: sec, text });
      }
    }
    return parsed;
  }

  async function fetchFullLyrics(track) {
    if (!track || (!track.title && !track.artist)) return;
    const cleanTitle = (track.title || "").replace(/\(.*?\)|\[.*?\]/g, "").trim();
    const cleanArtist = (track.artist || "").split("·")[0].replace(/\(.*?\)/g, "").trim();
    const key = `${cleanArtist}__${cleanTitle}`;
    if (key === lyricsTrackKey && (lyricsStatus === "ready" || lyricsStatus === "loading")) return;

    lyricsTrackKey = key;
    lyricsStatus = "loading";
    lyricsPlain = "";
    lyricsSynced = [];
    lastActiveLyricIdx = -1;
    renderLyricsPanel();

    try {
      const params = new URLSearchParams({ track_name: cleanTitle });
      if (cleanArtist && !cleanArtist.toLowerCase().includes("bgm") && !cleanArtist.toLowerCase().includes("my favourite")) {
        params.set("artist_name", cleanArtist);
      }
      let res = await fetch(`https://lrclib.net/api/get?${params.toString()}`);
      let payload = res.ok ? await res.json() : null;

      if (!payload || (!payload.syncedLyrics && !payload.plainLyrics)) {
        const q = encodeURIComponent(
          cleanArtist && !cleanArtist.toLowerCase().includes("bgm") && !cleanArtist.toLowerCase().includes("my favourite")
            ? `${cleanTitle} ${cleanArtist}`
            : cleanTitle
        );
        res = await fetch(`https://lrclib.net/api/search?q=${q}`);
        if (res.ok) {
          const arr = await res.json();
          if (Array.isArray(arr) && arr.length > 0) {
            payload = arr.find((x) => x.syncedLyrics) || arr[0];
          }
        }
      }

      if (payload && (payload.syncedLyrics || payload.plainLyrics)) {
        lyricsSynced = parseLrc(payload.syncedLyrics || "");
        lyricsPlain = payload.plainLyrics || "";
        lyricsStatus = "ready";
      } else {
        lyricsStatus = "empty";
      }
    } catch {
      lyricsStatus = "error";
    }
    renderLyricsPanel();
  }

  function renderLyricsPanel() {
    const box = modalBody.querySelector("#jbLyricsContent");
    if (!box) return;
    if (lyricsStatus === "loading") {
      box.innerHTML = `<div class="gb-empty">Mencari lirik penuh dari LRCLIB...</div>`;
      return;
    }
    if (lyricsStatus === "error") {
      box.innerHTML = `<div class="jb-error">Gagal mengambil lirik. Pastikan perangkat terhubung ke internet.</div>`;
      return;
    }
    if (lyricsStatus === "empty" || (!lyricsSynced.length && !lyricsPlain)) {
      box.innerHTML = `
        <div class="lyrics-manual-card">
          <p class="gb-empty">Lirik otomatis belum ditemukan untuk judul lagu ini.</p>
          <form class="music-search-bar" id="manualLyricForm">
            <div class="search-input-wrap">
              ${ic("search", 14)}
              <input type="text" id="manualLyricInput" placeholder="Cari manual: Judul + Artis..." />
            </div>
            <button type="submit" class="pixel-btn btn-gold btn-sm">Cari</button>
          </form>
        </div>`;
      const f = box.querySelector("#manualLyricForm");
      if (f) {
        f.onsubmit = (e) => {
          e.preventDefault();
          const val = box.querySelector("#manualLyricInput").value.trim();
          if (!val) return;
          lyricsTrackKey = "";
          fetchFullLyrics({ title: val, artist: "" });
        };
      }
      return;
    }

    if (lyricsSynced.length) {
      box.innerHTML = `
        <div class="lyrics-badge-row">
          <span class="jb-badge">LIRIK SINKRON · KLIK BARIS UNTUK LOMPAT</span>
        </div>
        <div class="lyrics-scroll" id="lyricsScrollBox">
          ${lyricsSynced
            .map(
              (ln, i) => `<button type="button" class="lyric-line" data-ltime="${ln.time}" data-lidx="${i}">${escapeHtml(ln.text)}</button>`
            )
            .join("")}
        </div>
      `;
      box.querySelectorAll(".lyric-line").forEach((btn) => {
        btn.onclick = () => {
          const st = audio.getState();
          if (st.duration > 0) {
            audio.seek(Number(btn.dataset.ltime) / st.duration);
          }
        };
      });
      syncLyricsHighlight(audio.getState().currentTime);
    } else {
      box.innerHTML = `
        <div class="lyrics-badge-row"><span class="jb-badge">LIRIK PENUH</span></div>
        <pre class="lyrics-plain">${escapeHtml(lyricsPlain)}</pre>
      `;
    }
  }

  function syncLyricsHighlight(currentTime) {
    if (activeModal !== "music" || musicTab !== "lyrics" || !lyricsSynced.length) return;
    let activeIdx = -1;
    for (let i = 0; i < lyricsSynced.length; i++) {
      if (currentTime >= lyricsSynced[i].time) activeIdx = i;
      else break;
    }
    if (activeIdx === lastActiveLyricIdx) return;
    lastActiveLyricIdx = activeIdx;
    const container = modalBody.querySelector("#lyricsScrollBox");
    if (!container) return;
    container.querySelectorAll(".lyric-line").forEach((el, idx) => {
      el.classList.toggle("active", idx === activeIdx);
      if (idx === activeIdx) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  function fetchAudiusSongs(query) {
    const clean = encodeURIComponent(query.trim());
    const url = `https://discoveryprovider.audius.co/v1/tracks/search?query=${clean}&app_name=aji_portfolio&limit=14`;
    return fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("audius");
        return res.json();
      })
      .then((payload) => {
        const list = (payload && payload.data) || [];
        return list.map((r) => ({
          title: r.title || "Tanpa Judul",
          artist: (r.user && r.user.name) || "Audius Artist",
          album: r.genre || "Full Stream",
          src: `https://discoveryprovider.audius.co/v1/tracks/${encodeURIComponent(r.id)}/stream?app_name=aji_portfolio`,
          coverImage: (r.artwork && (r.artwork["480x480"] || r.artwork["150x150"])) || "",
          accent: "#34d399",
          icon: "FULL",
          note: `Full stream gratis · ${r.genre || "Audio"} (${formatTime(r.duration || 0)})`,
          isOnlineSearch: true,
          isFullStream: true,
        }));
      });
  }

  function fetchOnlineSongs(query) {
    if (searchSource === "audius") {
      return fetchAudiusSongs(query);
    }
    const clean = encodeURIComponent(query.trim());
    const url = `https://itunes.apple.com/search?term=${clean}&entity=song&media=music&limit=14`;

    return fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("http");
        return res.json();
      })
      .catch(() => {
        return new Promise((resolve, reject) => {
          const cbName = `__itunesCb_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
          const script = document.createElement("script");
          const timer = setTimeout(() => { cleanup(); reject(new Error("timeout")); }, 6500);
          const cleanup = () => {
            clearTimeout(timer);
            try { delete window[cbName]; } catch { window[cbName] = undefined; }
            if (script.parentNode) script.parentNode.removeChild(script);
          };
          window[cbName] = (payload) => { cleanup(); resolve(payload); };
          script.onerror = () => { cleanup(); reject(new Error("network")); };
          script.src = `${url}&callback=${cbName}`;
          document.head.appendChild(script);
        });
      })
      .then((payload) => {
        const raw = (payload && payload.results) || [];
        return raw
          .filter((r) => r.previewUrl)
          .map((r) => ({
            title: r.trackName || "Tanpa Judul",
            artist: r.artistName || "Artis",
            album: r.collectionName || "",
            src: r.previewUrl,
            coverImage: (r.artworkUrl100 || "").replace("100x100bb", "240x240bb"),
            accent: "#72efdd",
            icon: "ONLINE",
            note: `Preview resmi 30 dtk · ${r.collectionName || "Single"}`,
            isOnlineSearch: true,
            isFullStream: false,
          }));
      });
  }

  function renderMusic() {
    const curTr = audio.currentTrack || { title: "", artist: "" };
    const ytSearchUrl = `https://music.youtube.com/search?q=${encodeURIComponent(`${curTr.title} ${curTr.artist}`)}`;

    modalBody.innerHTML = `
      <div class="jukebox">
        <div class="jukebox-now">
          <div class="cassette-art" id="jbArt">${ic("music", 26)}</div>
          <div class="jb-meta">
            <span class="jb-badge" id="jbSourceBadge">AUDIO</span>
            <h3 id="jbTitle">-</h3>
            <p id="jbArtist"></p>
            <p class="jb-note" id="jbNote"></p>
          </div>
          <a class="yt-full-btn" id="jbYtBtn" href="${ytSearchUrl}" target="_blank" rel="noopener noreferrer" title="Putar versi full di YouTube Music">
            ${ic("arrowRight", 13)} Full YT
          </a>
        </div>

        <div class="visualizer-wrap" id="jbVisualizer" aria-hidden="true"></div>

        <div class="jb-progress-row">
          <span id="jbCurrentTime">0:00</span>
          <div class="jb-seek" id="jbSeek" role="slider" aria-label="Posisi lagu" tabindex="0">
            <div class="jb-seek-fill" id="jbSeekFill"></div>
          </div>
          <span id="jbDuration">0:00</span>
        </div>

        <div class="jb-error hidden" id="jbError"></div>

        <div class="jb-controls">
          <button class="jb-btn" id="jbShuffleBtn" type="button" title="Acak lagu">${ic("shuffle", 16)}</button>
          <button class="jb-btn" id="jbPrevBtn" type="button" title="Sebelumnya">${ic("prev", 16)}</button>
          <button class="jb-btn jb-btn-main" id="jbPlayBtn" type="button" title="Putar / Jeda">${ic("play", 20)}</button>
          <button class="jb-btn" id="jbNextBtn" type="button" title="Berikutnya">${ic("next", 16)}</button>
          <button class="jb-btn" id="jbRepeatBtn" type="button" title="Ulangi">${ic("repeat", 16)}</button>
          <div class="jb-volume">
            <span class="jb-vol-icon">${ic("volume", 15)}</span>
            <input type="range" id="jbVolumeSlider" min="0" max="1" step="0.01" value="${audio.volume}" aria-label="Volume musik" />
          </div>
        </div>

        <div class="jb-tabs">
          <button type="button" class="cat-tab ${musicTab === "playlist" ? "active" : ""}" data-mtab="playlist">
            ${ic("music", 13)} Playlist (${audio.playlist.length})
          </button>
          <button type="button" class="cat-tab ${musicTab === "search" ? "active" : ""}" data-mtab="search">
            ${ic("globe", 13)} Cari Online
          </button>
          <button type="button" class="cat-tab ${musicTab === "lyrics" ? "active" : ""}" data-mtab="lyrics">
            ${ic("file", 13)} Lirik Penuh
          </button>
        </div>

        <div id="jbTabPlaylist" class="${musicTab === "playlist" ? "" : "hidden"}">
          <div class="tracklist" id="jbTracklist"></div>
          <details class="music-guide">
            <summary>Cara menambahkan MP3 full milikmu sendiri</summary>
            <ol>
              <li>Taruh file <code>.mp3</code> / <code>.ogg</code> / <code>.wav</code> di folder <code>assets/music/</code></li>
              <li>Buka file <code>config/music-config.js</code> dan tambahkan ke <code>window.PLAYLIST_MUSIK</code></li>
            </ol>
          </details>
        </div>

        <div id="jbTabSearch" class="${musicTab === "search" ? "" : "hidden"}">
          <div class="source-toggle-row">
            <button type="button" class="choice-pill sm-pill ${searchSource === "youtube" ? "active" : ""}" data-msrc="youtube">YouTube Full</button>
            <button type="button" class="choice-pill sm-pill ${searchSource === "audius" ? "active" : ""}" data-msrc="audius">Audius Full</button>
            <button type="button" class="choice-pill sm-pill ${searchSource === "itunes" ? "active" : ""}" data-msrc="itunes">iTunes 30s</button>
          </div>
          <div id="ytPanelHost" class="${searchSource === "youtube" ? "" : "hidden"}"></div>
          <div id="stdSearchHost" class="${searchSource === "youtube" ? "hidden" : ""}">
            <form class="music-search-bar" id="musicSearchForm">
              <div class="search-input-wrap">
                ${ic("search", 15)}
                <input type="search" id="musicSearchInput" placeholder="Cari lagu atau penyanyi..." value="${escapeHtml(onlineQuery)}" />
              </div>
              <button type="submit" class="pixel-btn btn-gold btn-sm">Cari</button>
            </form>

            <div class="quick-chip-row">
              ${["Lofi Chill", "Tulus", "Hindia", "Synthwave", "Rihanna", "Piano Relax"]
                .map((q) => `<button type="button" class="choice-pill sm-pill" data-mq="${q}">${q}</button>`)
                .join("")}
            </div>

            <p class="search-note">
              ${searchSource === "audius"
                ? "Audius memutar audio FULL dari awal sampai akhir secara gratis."
                : "iTunes menampilkan preview resmi 30 detik. Gunakan tab YouTube Full atau Lirik Penuh."}
            </p>
            <div class="tracklist" id="onlineResultsList"></div>
          </div>
        </div>

        <div id="jbTabLyrics" class="${musicTab === "lyrics" ? "" : "hidden"}">
          <div id="jbLyricsContent"></div>
        </div>
      </div>
    `;

    const vizWrap = modalBody.querySelector("#jbVisualizer");
    vizBars = [];
    for (let i = 0; i < 20; i++) {
      const b = document.createElement("div");
      b.className = "viz-bar";
      b.style.height = "14%";
      vizWrap.appendChild(b);
      vizBars.push(b);
    }

    modalBody.querySelector("#jbPlayBtn").onclick = () => audio.togglePlay();
    modalBody.querySelector("#jbPrevBtn").onclick = () => audio.prev();
    modalBody.querySelector("#jbNextBtn").onclick = () => audio.next();
    modalBody.querySelector("#jbShuffleBtn").onclick = () => audio.toggleShuffle();
    modalBody.querySelector("#jbRepeatBtn").onclick = () => audio.toggleRepeat();
    modalBody.querySelector("#jbVolumeSlider").oninput = (e) => audio.setVolume(e.target.value);
    modalBody.querySelector("#jbSeek").onclick = (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      audio.seek((e.clientX - r.left) / r.width);
    };

    modalBody.querySelectorAll("[data-mtab]").forEach((b) => {
      b.onclick = () => {
        audio.playBlip();
        musicTab = b.dataset.mtab;
        renderMusic();
        if (musicTab === "lyrics") fetchFullLyrics(audio.currentTrack);
      };
    });

    modalBody.querySelectorAll("[data-msrc]").forEach((b) => {
      b.onclick = () => {
        audio.playBlip();
        searchSource = b.dataset.msrc;
        onlineResults = [];
        onlineStatus = "";
        renderMusic();
      };
    });

    const form = modalBody.querySelector("#musicSearchForm");
    const sInput = modalBody.querySelector("#musicSearchInput");
    const runSearch = async (term) => {
      const q = (term || "").trim();
      if (!q) return;
      onlineQuery = q;
      onlineStatus = "loading";
      renderOnlineResults();
      try {
        onlineResults = await fetchOnlineSongs(q);
        onlineStatus = "done";
      } catch {
        onlineResults = [];
        onlineStatus = "error";
      }
      renderOnlineResults();
    };

    if (form) form.onsubmit = (e) => { e.preventDefault(); runSearch(sInput.value); };
    modalBody.querySelectorAll("[data-mq]").forEach((chip) => {
      chip.onclick = () => {
        if (sInput) sInput.value = chip.dataset.mq;
        runSearch(chip.dataset.mq);
      };
    });

    renderOnlineResults();
    if (searchSource === "youtube") renderYtPanel(modalBody.querySelector("#ytPanelHost"));
    if (musicTab === "lyrics") fetchFullLyrics(audio.currentTrack);
    syncAudioToJukebox(audio.getState());
  }

  function renderOnlineResults() {
    const el = modalBody.querySelector("#onlineResultsList");
    if (!el) return;
    if (onlineStatus === "loading") {
      el.innerHTML = `<div class="gb-empty">Mencari lagu di ${searchSource === "audius" ? "Audius (Full Stream)" : "iTunes"}...</div>`;
      return;
    }
    if (onlineStatus === "error") {
      el.innerHTML = `<div class="jb-error">Gagal terhubung ke pencarian internet. Pastikan online atau coba sumber pencarian lain.</div>`;
      return;
    }
    if (onlineStatus === "done" && !onlineResults.length) {
      el.innerHTML = `<div class="gb-empty">Lagu tidak ditemukan. Coba kata kunci atau pindah sumber Audius / iTunes.</div>`;
      return;
    }
    if (!onlineResults.length) {
      el.innerHTML = `<div class="gb-empty">Ketik judul lagu atau pilih chip cepat di atas untuk mencari dan memutar langsung.</div>`;
      return;
    }

    el.innerHTML = "";
    onlineResults.forEach((tr) => {
      const saved = store.state.savedOnlineTracks.some((s) => s.src === tr.src);
      const isCurrent = audio.currentTrack && audio.currentTrack.src === tr.src && audio.isPlaying;
      const ytUrl = `https://music.youtube.com/search?q=${encodeURIComponent(`${tr.title} ${tr.artist}`)}`;
      const row = document.createElement("div");
      row.className = `track-row online-row ${isCurrent ? "active" : ""}`;
      row.innerHTML = `
        <div class="online-cover">
          ${tr.coverImage ? `<img src="${escapeHtml(tr.coverImage)}" alt="${escapeHtml(tr.title)}" loading="lazy" />` : ic("music", 18)}
        </div>
        <div class="track-row-meta">
          <div class="track-row-title">${escapeHtml(tr.title)}</div>
          <div class="track-row-artist">${escapeHtml(tr.artist)}</div>
        </div>
        <span class="track-row-tag">${tr.isFullStream ? "FULL" : "30s"}</span>
        <div class="online-actions">
          <button type="button" class="mini-act-btn ${isCurrent ? "active" : ""}" data-act="play" title="Putar">${isCurrent ? ic("pause", 13) : ic("play", 13)}</button>
          <button type="button" class="mini-act-btn ${saved ? "saved" : ""}" data-act="save" title="${saved ? "Tersimpan" : "Simpan ke Playlist"}">${saved ? ic("check", 13) : ic("plus", 13)}</button>
          <a class="mini-act-btn" href="${ytUrl}" target="_blank" rel="noopener noreferrer" title="Putar full di YouTube Music">${ic("arrowRight", 12)}</a>
        </div>
      `;
      row.querySelector('[data-act="play"]').onclick = () => {
        if (isCurrent) audio.togglePlay();
        else {
          audio.playCustomTrack(tr, false);
          lyricsTrackKey = "";
        }
        renderOnlineResults();
      };
      row.querySelector('[data-act="save"]').onclick = () => {
        if (saved) {
          audio.removeOnlineTrack(tr.src);
          showToast("Dihapus dari playlist tersimpan.", "gold");
        } else {
          audio.saveOnlineTrack(tr);
          audio.playCoin();
          showToast(`Tersimpan: ${tr.title}`, "emerald");
        }
        renderOnlineResults();
      };
      el.appendChild(row);
    });
  }

  function syncAudioToJukebox(state) {
    if (activeModal !== "music") return;
    const jbArt = document.getElementById("jbArt");
    const jbBadge = document.getElementById("jbSourceBadge");
    const jbTitle = document.getElementById("jbTitle");
    const jbArtist = document.getElementById("jbArtist");
    const jbNote = document.getElementById("jbNote");
    const jbYtBtn = document.getElementById("jbYtBtn");
    const jbPlayBtn = document.getElementById("jbPlayBtn");
    const jbShuffleBtn = document.getElementById("jbShuffleBtn");
    const jbRepeatBtn = document.getElementById("jbRepeatBtn");
    const jbCur = document.getElementById("jbCurrentTime");
    const jbDur = document.getElementById("jbDuration");
    const jbFill = document.getElementById("jbSeekFill");
    const jbErr = document.getElementById("jbError");
    const listEl = document.getElementById("jbTracklist");

    if (jbArt) {
      jbArt.style.borderColor = state.track.accent || "rgba(255,255,255,0.28)";
      jbArt.innerHTML = state.track.coverImage
        ? `<img src="${escapeHtml(state.track.coverImage)}" alt="${escapeHtml(state.track.title)}" />`
        : ic("music", 26);
    }
    if (jbBadge) {
      jbBadge.textContent = state.track.isFullStream
        ? "FULL STREAM · AUDIUS"
        : state.track.isOnlineSearch
        ? "PREVIEW 30s · ITUNES"
        : state.isRealAudio
        ? "LOCAL MP3 · FULL"
        : "BUILT-IN SYNTH";
    }
    if (jbTitle) jbTitle.textContent = state.track.title;
    if (jbArtist) jbArtist.textContent = state.track.artist || "";
    if (jbNote) jbNote.textContent = state.track.note || "";
    if (jbYtBtn) {
      jbYtBtn.href = `https://music.youtube.com/search?q=${encodeURIComponent(`${state.track.title} ${state.track.artist}`)}`;
    }
    if (jbPlayBtn) jbPlayBtn.innerHTML = state.isPlaying ? ic("pause", 20) : ic("play", 20);
    if (jbShuffleBtn) jbShuffleBtn.classList.toggle("active", state.isShuffle);
    if (jbRepeatBtn) jbRepeatBtn.classList.toggle("active", state.repeatMode === "one");
    if (jbCur) jbCur.textContent = formatTime(state.currentTime);
    if (jbDur) jbDur.textContent = formatTime(state.duration);
    if (jbFill) {
      const pct = state.duration > 0 ? (state.currentTime / state.duration) * 100 : 0;
      jbFill.style.width = `${Math.min(100, pct)}%`;
    }
    syncLyricsHighlight(state.currentTime);

    if (jbErr) {
      if (state.errorMessage) {
        jbErr.textContent = state.errorMessage;
        jbErr.classList.remove("hidden");
      } else {
        jbErr.classList.add("hidden");
      }
    }
    if (listEl) {
      listEl.innerHTML = "";
      audio.playlist.forEach((tr, idx) => {
        const isCurrent = idx === audio.currentIndex;
        const row = document.createElement("div");
        row.className = `track-row ${isCurrent ? "active" : ""}`;
        row.innerHTML = `
          <div class="online-cover">
            ${tr.coverImage ? `<img src="${escapeHtml(tr.coverImage)}" alt="" />` : ic("music", 16)}
          </div>
          <button type="button" class="track-row-click">
            <div class="track-row-title">${escapeHtml(tr.title)}</div>
            <div class="track-row-artist">${escapeHtml(tr.artist || "Artis")}</div>
          </button>
          <span class="track-row-tag">${isCurrent && audio.isPlaying ? "PLAY" : tr.isFullStream ? "FULL" : tr.isOnlineSearch ? "30s" : audio.isRealAudio(tr) ? "MP3" : "BGM"}</span>
          ${tr.isSaved ? `<button type="button" class="mini-act-btn danger" data-del="1" title="Hapus">${ic("trash", 12)}</button>` : ""}
        `;
        row.querySelector(".track-row-click").onclick = () => {
          lyricsTrackKey = "";
          audio.playTrack(idx, true);
        };
        const delBtn = row.querySelector("[data-del]");
        if (delBtn) {
          delBtn.onclick = (e) => {
            e.stopPropagation();
            audio.removeOnlineTrack(tr.src);
            showToast("Lagu dihapus dari playlist.", "gold");
          };
        }
        listEl.appendChild(row);
      });
    }
  }

  function tickVisualizer() {
    if (activeModal !== "music" || !vizBars.length) return;
    const levels = audio.getVisualizerLevels(vizBars.length);
    vizBars.forEach((b, i) => {
      b.style.height = `${Math.round(levels[i] * 100)}%`;
    });
  }

  /* ------------------------------------------------------------------------
     8. ARCADE HUB
     ------------------------------------------------------------------------ */
  function renderArcade() {
    mg.renderArcadeHub(modalBody, {
      onCelebrate: (msg) => {
        showToast(msg, "emerald");
        worldHooks.onCelebrate();
      },
      onFishCaught: (fish) => {
        worldHooks.onCatFeed(fish);
        worldHooks.onStatsChange();
      },
    });
  }

  /* ------------------------------------------------------------------------
     9. KUSTOMISASI AJI & MOCHI + TEMA PULAU
     ------------------------------------------------------------------------ */
  const HOODIES = [
    { name: "Biru", color: "#3b82f6", dark: "#2563eb" },
    { name: "Emerald", color: "#10b981", dark: "#059669" },
    { name: "Merah", color: "#ef4444", dark: "#b91c1c" },
    { name: "Ungu", color: "#8b5cf6", dark: "#6d28d9" },
    { name: "Emas", color: "#f59e0b", dark: "#b45309" },
    { name: "Pink", color: "#ec4899", dark: "#be185d" },
  ];
  const ACCESSORIES = [
    { id: "glasses", label: "👓 Kacamata" },
    { id: "cap", label: "🧢 Topi" },
    { id: "headphone", label: "🎧 Headphone" },
    { id: "crown", label: "👑 Mahkota" },
    { id: "none", label: "Polos" },
  ];
  const CAT_STYLES = [
    { id: "orange", label: "Oranye", dot: "#f4a261" },
    { id: "black", label: "Hitam", dot: "#2d3748" },
    { id: "calico", label: "Calico", dot: "#e76f51" },
    { id: "white", label: "Putih", dot: "#f8fafc" },
  ];

  function renderCustomize() {
    const app = store.state.appearance;
    const theme = worldHooks.getThemeMode();
    modalBody.innerHTML = `
      <div class="custom-layout">
        <div class="custom-preview">
          <div class="npc-portrait big-preview" id="custPreview">${avatarSvg("happy")}</div>
          <div class="npc-label" id="custNameLabel">${escapeHtml(store.getPlayerName().toUpperCase())}</div>
          <div class="npc-sublabel">&amp; MOCHI</div>
        </div>
        <div class="custom-controls">
          <div class="custom-group">
            <label for="custNameInput">Nama Karaktermu</label>
            <input type="text" id="custNameInput" class="name-entry-input" maxlength="18" placeholder="Masukkan namamu..." value="${escapeHtml(store.getRawPlayerName())}" style="text-align:left;padding:9px 12px;font-size:13.5px;" />
          </div>

          <div class="custom-group">
            <label>Warna Hoodie Karakter</label>
            <div class="swatch-row">
              ${HOODIES.map((h) => `<button type="button" class="color-swatch ${app.hoodieColor === h.color ? "active" : ""}" style="background:${h.color}" data-hc="${h.color}" data-hd="${h.dark}" title="${h.name}"></button>`).join("")}
            </div>
          </div>

          <div class="custom-group">
            <label>Aksesori Karakter</label>
            <div class="pill-choice-row">
              ${ACCESSORIES.map((a) => `<button type="button" class="choice-pill ${app.accessory === a.id ? "active" : ""}" data-acc="${a.id}">${a.label}</button>`).join("")}
            </div>
          </div>

          <div class="custom-group">
            <label>Warna Kucing Mochi</label>
            <div class="pill-choice-row">
              ${CAT_STYLES.map((c) => `<button type="button" class="choice-pill ${app.catStyle === c.id ? "active" : ""}" data-cat="${c.id}"><span class="cat-dot" style="background:${c.dot}"></span>${c.label}</button>`).join("")}
            </div>
          </div>

          <div class="custom-group">
            <label>Suasana Waktu Pulau</label>
            <div class="pill-choice-row">
              ${[
                { id: "auto", label: "🕒 Auto" },
                { id: "day", label: "☀️ Siang" },
                { id: "sunset", label: "🌅 Sore" },
                { id: "night", label: "🌙 Malam" },
              ]
                .map((t) => `<button type="button" class="choice-pill ${theme === t.id ? "active" : ""}" data-theme="${t.id}">${t.label}</button>`)
                .join("")}
            </div>
          </div>
        </div>
      </div>

      <div class="modal-footer-actions">
        <button class="pixel-btn btn-gold" data-close="true" type="button">${ic("check", 14)} Selesai</button>
        <button class="pixel-btn btn-dark" id="resetProgBtn" type="button">${ic("refresh", 14)} Reset Progres</button>
      </div>
    `;

    const custNameInput = modalBody.querySelector("#custNameInput");
    const custNameLabel = modalBody.querySelector("#custNameLabel");
    if (custNameInput) {
      custNameInput.oninput = (e) => {
        const updated = store.setPlayerName(e.target.value);
        if (custNameLabel) custNameLabel.textContent = updated.toUpperCase();
        worldHooks.onStatsChange();
      };
    }

    modalBody.querySelectorAll("[data-hc]").forEach((b) => {
      b.onclick = () => {
        app.hoodieColor = b.dataset.hc;
        app.hoodieDark = b.dataset.hd;
        store.save();
        updateHudAvatar();
        audio.playBlip();
        renderCustomize();
        bindCommonModalButtons();
      };
    });
    modalBody.querySelectorAll("[data-acc]").forEach((b) => {
      b.onclick = () => {
        app.accessory = b.dataset.acc;
        store.save();
        updateHudAvatar();
        audio.playBlip();
        renderCustomize();
        bindCommonModalButtons();
      };
    });
    modalBody.querySelectorAll("[data-cat]").forEach((b) => {
      b.onclick = () => {
        app.catStyle = b.dataset.cat;
        store.save();
        audio.playMeow();
        renderCustomize();
        bindCommonModalButtons();
      };
    });
    modalBody.querySelectorAll("[data-theme]").forEach((b) => {
      b.onclick = () => {
        worldHooks.onThemeChange(b.dataset.theme);
        audio.playBlip();
        renderCustomize();
        bindCommonModalButtons();
      };
    });
    modalBody.querySelector("#resetProgBtn").onclick = () => {
      if (confirm("Reset semua bintang, zona yang dikunjungi, dan lencana?")) {
        store.resetProgress();
        worldHooks.onStatsChange();
        showToast("Progres direset. Selamat bermain ulang!", "gold");
        closeModal();
      }
    };
  }

  /* ------------------------------------------------------------------------
     10. ACHIEVEMENTS
     ------------------------------------------------------------------------ */
  function renderAchievements() {
    const list = data.achievements || [];
    const unlocked = store.state.achievements || [];
    const pct = list.length ? Math.round((unlocked.length / list.length) * 100) : 0;

    modalBody.innerHTML = `
      <div class="ach-summary">
        <div>
          <strong>${unlocked.length} / ${list.length} Lencana Terbuka</strong>
          <small>Selesaikan semua aktivitas seru di Pulau Aji!</small>
        </div>
        <span class="level-tag">${pct}%</span>
      </div>
      <div class="xp-bar-wrap" style="margin-bottom:16px"><div class="xp-bar-fill" style="width:${pct}%"></div></div>
      <div class="ach-grid">
        ${list
          .map((a) => {
            const done = unlocked.includes(a.id);
            return `
            <div class="ach-card ${done ? "unlocked" : "locked"}">
              <div class="ach-icon">${done ? a.icon : "🔒"}</div>
              <div>
                <div class="ach-title">${escapeHtml(a.title)}</div>
                <div class="ach-desc">${escapeHtml(a.desc)}</div>
              </div>
            </div>`;
          })
          .join("")}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     11. NPC DIALOGS
     ------------------------------------------------------------------------ */
  function renderNpcTeacher() {
    modalBody.innerHTML = `
      <div class="rpg-dialogue">
        <div class="npc-frame">
          <div class="npc-emoji-portrait">🧑‍🏫</div>
          <div class="npc-label">GURU TIK / KKA</div>
          <div class="npc-sublabel">Motivator</div>
        </div>
        <div class="dialogue-text">
          <p class="greeting-line">“Halo ${escapeHtml(store.getPlayerName())}! Pernah kepikiran nggak, seperti apa sih sebuah website bekerja?”</p>
          <p>Dari pertanyaan sederhana itulah Aji mulai belajar HTML, CSS, JavaScript, sampai akhirnya bisa membangun aplikasi nyata dan pulau interaktif ini!</p>
          <p class="closing-line">Teruslah penasaran, karena rasa ingin tahu adalah awal dari setiap karya hebat. 🚀</p>
        </div>
      </div>
      <div class="modal-footer-actions">
        <button class="pixel-btn btn-gold" data-open="quiz" type="button">${ic("gamepad", 14)} Coba Teka-Teki</button>
        <button class="pixel-btn btn-dark" data-close="true" type="button">Terima Kasih</button>
      </div>
    `;
  }

  function renderNpcFriend() {
    modalBody.innerHTML = `
      <div class="rpg-dialogue">
        <div class="npc-frame">
          <div class="npc-emoji-portrait">🧑‍🎓</div>
          <div class="npc-label">XII AL-BIRUNI</div>
          <div class="npc-sublabel">@biru_xii_gency</div>
        </div>
        <div class="dialogue-text">
          <p class="greeting-line">“Yo, ${escapeHtml(store.getPlayerName())}! Selamat datang di pulau teman kami, Aji!”</p>
          <p>Kelas XII Al-Biruni itu seru banget — belajar bareng, bercanda bareng, saling dukung setoran tahfidz, dan punya banyak kenangan keren di SMA Sains Tahfizh Islamic Center Siak.</p>
          <p class="closing-line">Jangan lupa mampir ke Galeri Foto &amp; tinggalkan komentar di Buku Tamu ya! 💙</p>
        </div>
      </div>
      <div class="modal-footer-actions">
        <button class="pixel-btn btn-emerald" data-open="classmates" type="button">${ic("school", 14)} Info Kelas</button>
        <button class="pixel-btn btn-gold" data-open="gallery" type="button">${ic("image", 14)} Galeri Foto</button>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     11B. ETERIOUS NPC DIALOGUE & DIRECTORY (67 CLASSMATES)
     ------------------------------------------------------------------------ */
  function memberPortraitSvg(m) {
    const top = m.color || "#3b82f6";
    if (m.gender === "F") {
      const hijab = m.hijab || "#fbcfe8";
      return `
        <svg viewBox="0 0 16 16" class="pixel-svg" aria-hidden="true">
          <rect x="3" y="1" width="10" height="8" fill="${hijab}"/>
          <rect x="2" y="3" width="12" height="7" fill="${hijab}"/>
          <rect x="4" y="4" width="8" height="5" fill="#f7c8a0"/>
          <rect x="5" y="6" width="1" height="1" fill="#1d243b"/>
          <rect x="10" y="6" width="1" height="1" fill="#1d243b"/>
          <rect x="7" y="7.5" width="2" height="0.8" fill="#e07a5f"/>
          <rect x="2" y="9" width="12" height="6" fill="${top}"/>
          <rect x="4" y="9" width="8" height="2" fill="${hijab}"/>
        </svg>`;
    }
    const hair = m.hair || "#1f2937";
    return `
      <svg viewBox="0 0 16 16" class="pixel-svg" aria-hidden="true">
        <rect x="4" y="1" width="8" height="2" fill="${hair}"/>
        <rect x="3" y="2" width="10" height="3" fill="${hair}"/>
        <rect x="4" y="4" width="8" height="5" fill="#f7c8a0"/>
        <rect x="5" y="6" width="1" height="1" fill="#1d243b"/>
        <rect x="10" y="6" width="1" height="1" fill="#1d243b"/>
        <rect x="7" y="7.5" width="2" height="0.8" fill="#e07a5f"/>
        <rect x="3" y="9" width="10" height="6" fill="${top}"/>
        <rect x="6" y="9" width="4" height="5" fill="#fff8ea"/>
      </svg>`;
  }

  function openEteriousNpc(member) {
    if (!member) return;
    clearTypewriter();
    if (mg) mg.cleanupCurrent();
    activeModal = "npc_eterious";

    // Mark as greeted
    if (!store.state.metNpcs.includes(member.id)) {
      store.state.metNpcs.push(member.id);
      store.save();
      if (store.state.metNpcs.length >= 10) {
        store.unlockAchievement("eterious_friend");
      }
      worldHooks.onStatsChange();
    }

    const metCount = store.state.metNpcs.length;
    const total = (window.ETERIOUS_MEMBERS || []).length || 67;
    const genderLabel = member.gender === "F" ? "Cewek" : "Cowok";

    modalTag.textContent = `🌟 ETERIOUS · ${member.cls.toUpperCase()}`;
    modalTitle.textContent = member.name;
    modalBody.innerHTML = `
      <div class="rpg-dialogue">
        <div class="npc-frame">
          <div class="npc-portrait">${memberPortraitSvg(member)}</div>
          <div class="npc-label">${escapeHtml(member.name)}</div>
          <div class="npc-sublabel">${escapeHtml(member.cls)} · ${genderLabel}</div>
          <span class="et-cohort-pill">ETERIOUS</span>
        </div>
        <div class="dialogue-text">
          <div class="et-meta-line">
            <span>👤 <strong>Nama:</strong> ${escapeHtml(member.name)}</span>
            <span>🏫 <strong>Kelas:</strong> ${escapeHtml(member.cls)}</span>
            <span>🎓 <strong>Angkatan:</strong> ETERIOUS</span>
          </div>
          <p class="et-quote-label">✨ Kata-kata motivasi untuk ${escapeHtml(store.getPlayerName())}:</p>
          <p class="et-quote">“${escapeHtml(member.quote)}”</p>
          <p class="et-met-note">Teman ETERIOUS disapa: <strong>${metCount} / ${total}</strong></p>
        </div>
      </div>
      <div class="modal-footer-actions">
        <button class="pixel-btn btn-gold" id="etNextRandomBtn" type="button">${ic("shuffle", 14)} Teman Acak</button>
        <button class="pixel-btn btn-emerald" data-open="eterious" type="button">${ic("users", 14)} Daftar ETERIOUS</button>
        <button class="pixel-btn btn-dark" data-close="true" type="button">Tutup</button>
      </div>
    `;
    modalBackdrop.classList.remove("hidden");
    audio.playOpen();
    bindCommonModalButtons();

    const randBtn = modalBody.querySelector("#etNextRandomBtn");
    if (randBtn) {
      randBtn.onclick = () => {
        const list = window.ETERIOUS_MEMBERS || [];
        if (!list.length) return;
        const pick = list[Math.floor(Math.random() * list.length)];
        worldHooks.onWarpToNpc(pick.id, true);
      };
    }
  }

  let etFilter = "all";
  let etQuery = "";

  function renderEteriousDirectory() {
    const members = window.ETERIOUS_MEMBERS || [];
    const info = window.ETERIOUS_INFO || { name: "ETERIOUS", school: "", tagline: "" };
    const met = store.state.metNpcs || [];
    const pct = members.length ? Math.round((met.length / members.length) * 100) : 0;

    const filtered = members.filter((m) => {
      if (etFilter === "jahiz" && m.cls !== "XII Al-Jahiz") return false;
      if (etFilter === "biruni" && m.cls !== "XII Al-Biruni") return false;
      if (etFilter === "F" && m.gender !== "F") return false;
      if (etFilter === "M" && m.gender !== "M") return false;
      if (etQuery && !m.name.toLowerCase().includes(etQuery.toLowerCase())) return false;
      return true;
    });

    const countJahiz = members.filter((m) => m.cls === "XII Al-Jahiz").length;
    const countBiruni = members.filter((m) => m.cls === "XII Al-Biruni").length;
    const countF = members.filter((m) => m.gender === "F").length;
    const countM = members.filter((m) => m.gender === "M").length;

    modalBody.innerHTML = `
      <div class="et-hero">
        <div>
          <div class="project-kicker">${escapeHtml(info.school)}</div>
          <h3>Angkatan ${escapeHtml(info.name)} (${members.length} NPC)</h3>
          <p>${escapeHtml(info.tagline)}</p>
        </div>
        <div class="et-progress-box">
          <strong>${met.length}/${members.length}</strong>
          <small>disapa</small>
        </div>
      </div>
      <div class="xp-bar-wrap" style="margin-bottom:13px"><div class="xp-bar-fill" style="width:${pct}%"></div></div>

      <div class="et-toolbar">
        <input type="search" id="etSearchInput" placeholder="Cari nama teman..." value="${escapeHtml(etQuery)}" />
        <div class="cat-tabs">
          <button class="cat-tab ${etFilter === "all" ? "active" : ""}" data-ef="all" type="button">Semua (${members.length})</button>
          <button class="cat-tab ${etFilter === "jahiz" ? "active" : ""}" data-ef="jahiz" type="button">XII Al-Jahiz (${countJahiz})</button>
          <button class="cat-tab ${etFilter === "biruni" ? "active" : ""}" data-ef="biruni" type="button">XII Al-Biruni (${countBiruni})</button>
          <button class="cat-tab ${etFilter === "F" ? "active" : ""}" data-ef="F" type="button">Cewek (${countF})</button>
          <button class="cat-tab ${etFilter === "M" ? "active" : ""}" data-ef="M" type="button">Cowok (${countM})</button>
        </div>
      </div>

      <div class="et-grid" id="etGrid">
        ${
          filtered.length
            ? filtered
                .map((m) => {
                  const isMet = met.includes(m.id);
                  return `
                    <div class="et-card ${isMet ? "met" : ""}">
                      <button class="et-card-main" data-etid="${escapeHtml(m.id)}" type="button">
                        <div class="et-mini-av">${memberPortraitSvg(m)}</div>
                        <div class="et-card-info">
                          <div class="et-card-name">${isMet ? "✓ " : ""}${escapeHtml(m.name)}</div>
                          <div class="et-card-cls">${escapeHtml(m.cls)} · ${m.gender === "F" ? "Cewek" : "Cowok"}</div>
                          <div class="et-card-q">“${escapeHtml(m.quote)}”</div>
                        </div>
                      </button>
                      <button class="et-warp-btn" data-etwarp="${escapeHtml(m.id)}" type="button" title="Temui ${escapeHtml(m.name)} di peta">${ic("pin", 15)}</button>
                    </div>`;
                })
                .join("")
            : `<p class="gb-empty">Tidak ada nama yang cocok dengan pencarian.</p>`
        }
      </div>
    `;

    const sInput = modalBody.querySelector("#etSearchInput");
    sInput.oninput = (e) => {
      etQuery = e.target.value;
      renderEteriousDirectory();
      const nf = modalBody.querySelector("#etSearchInput");
      if (nf) { nf.focus(); nf.setSelectionRange(etQuery.length, etQuery.length); }
    };

    modalBody.querySelectorAll("[data-ef]").forEach((b) => {
      b.onclick = () => {
        audio.playBlip();
        etFilter = b.dataset.ef;
        renderEteriousDirectory();
      };
    });

    modalBody.querySelectorAll("[data-etid]").forEach((b) => {
      b.onclick = () => {
        const pick = members.find((m) => m.id === b.dataset.etid);
        if (pick) openEteriousNpc(pick);
      };
    });

    modalBody.querySelectorAll("[data-etwarp]").forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.etwarp;
        closeModal(true);
        worldHooks.onWarpToNpc(id, true);
      };
    });
  }

  function extractYouTubeId(input) {
    const s = String(input || "").trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
    const m = s.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/|music\.youtube\.com\/watch\?v=)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : "";
  }

  let activeYtVideoId = "";
  let ytSearchResults = [];
  let ytStatus = "";

  async function searchYouTubeApi(query) {
    const apiKey = (window.MUSIC_SETTINGS && window.MUSIC_SETTINGS.youtubeApiKey) || "";
    if (!apiKey) return null;
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoCategoryId=10&maxResults=10&q=${encodeURIComponent(query)}&key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("yt_api");
    const json = await res.json();
    return ((json && json.items) || []).map((it) => ({
      videoId: it.id && it.id.videoId,
      title: (it.snippet && it.snippet.title) || "YouTube Track",
      artist: (it.snippet && it.snippet.channelTitle) || "YouTube Music",
      thumb: (it.snippet && it.snippet.thumbnails && it.snippet.thumbnails.medium && it.snippet.thumbnails.medium.url) || "",
    })).filter((x) => x.videoId);
  }

  function renderYtPanel(host) {
    if (!host) return;
    const hasKey = Boolean(window.MUSIC_SETTINGS && window.MUSIC_SETTINGS.youtubeApiKey);
    host.innerHTML = `
      <div class="yt-box">
        ${activeYtVideoId ? `
          <div class="yt-embed-wrap">
            <iframe
              src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(activeYtVideoId)}?autoplay=1&rel=0"
              title="YouTube Full Music Player"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowfullscreen>
            </iframe>
          </div>
        ` : ""}
        <form class="music-search-bar" id="ytInputForm">
          <div class="search-input-wrap">
            ${ic("music", 14)}
            <input type="text" id="ytQueryInput" placeholder="${hasKey ? "Cari lagu YouTube Music..." : "Paste link YouTube / Video ID untuk putar FULL..."}" />
          </div>
          <button type="submit" class="pixel-btn btn-gold btn-sm">${hasKey ? "Cari YT" : "Putar Full"}</button>
        </form>
        <p class="search-note">
          ${hasKey
            ? "Pencarian resmi YouTube Data API v3 aktif — lagu diputar FULL langsung di sini."
            : "Tanpa API Key: paste link YouTube / YouTube Music untuk putar FULL di sini, atau isi youtubeApiKey di config/music-config.js."}
        </p>
        <div id="ytResultsList" class="tracklist"></div>
      </div>
    `;

    const ytForm = host.querySelector("#ytInputForm");
    const ytInput = host.querySelector("#ytQueryInput");
    const ytList = host.querySelector("#ytResultsList");

    const drawYtResults = () => {
      if (!ytList) return;
      if (ytStatus === "loading") { ytList.innerHTML = `<div class="gb-empty">Mencari di YouTube Music...</div>`; return; }
      if (ytStatus === "error") { ytList.innerHTML = `<div class="jb-error">Gagal memuat hasil YouTube API. Periksa API Key atau paste link YouTube langsung.</div>`; return; }
      if (!ytSearchResults.length) { ytList.innerHTML = ""; return; }
      ytList.innerHTML = "";
      ytSearchResults.forEach((item) => {
        const row = document.createElement("div");
        row.className = `track-row ${activeYtVideoId === item.videoId ? "active" : ""}`;
        row.innerHTML = `
          <div class="online-cover">${item.thumb ? `<img src="${escapeHtml(item.thumb)}" alt="" />` : ic("music", 16)}</div>
          <div class="track-row-meta">
            <div class="track-row-title">${escapeHtml(item.title)}</div>
            <div class="track-row-artist">${escapeHtml(item.artist)}</div>
          </div>
          <button type="button" class="mini-act-btn active">${ic("play", 12)}</button>
        `;
        row.querySelector("button").onclick = () => {
          audio.pause();
          activeYtVideoId = item.videoId;
          lyricsTrackKey = "";
          renderYtPanel(host);
        };
        ytList.appendChild(row);
      });
    };

    ytForm.onsubmit = async (e) => {
      e.preventDefault();
      const raw = ytInput.value.trim();
      const vid = extractYouTubeId(raw);
      if (vid) {
        audio.pause();
        activeYtVideoId = vid;
        renderYtPanel(host);
        return;
      }
      if (!hasKey) {
        window.open(`https://music.youtube.com/search?q=${encodeURIComponent(raw)}`, "_blank", "noopener,noreferrer");
        showToast("Membuka pencarian YouTube Music. Paste link lagunya di sini untuk putar full.", "gold");
        return;
      }
      ytStatus = "loading"; drawYtResults();
      try {
        ytSearchResults = (await searchYouTubeApi(raw)) || [];
        ytStatus = "done";
      } catch {
        ytStatus = "error";
      }
      drawYtResults();
    };
    drawYtResults();
  }

  /* ------------------------------------------------------------------------
     12B. NEW UNIQUE ISLAND PLACES: Observatory, Cat Sanctuary, Coffee Corner
     ------------------------------------------------------------------------ */
  function renderObservatory() {
    renderAchievements();
  }

  const CAT_AFFIRMATIONS = [
    "Istirahat sebentar itu bukan menyerah — bahkan kucing pun tahu kapan waktunya tidur siang.",
    "Tetap penasaran seperti anak kucing yang menjelajahi dunia baru.",
    "Langkah kecil yang konsisten akan selalu membawamu lebih jauh.",
    "Jangan lupa senyum hari ini; hal baik sering datang dari hal sederhana.",
  ];

  function renderCatPark() {
    const pick = CAT_AFFIRMATIONS[Math.floor(Math.random() * CAT_AFFIRMATIONS.length)];
    modalBody.innerHTML = `
      <div class="sanctuary-card">
        <div class="sanctuary-visual">${ic("cat", 46)}</div>
        <h3>Taman Kucing Mochi</h3>
        <p class="sanctuary-quote">“${escapeHtml(pick)}”</p>
        <div class="mg-stat-chips">
          <span>Kasih Sayang: <strong>${store.state.catPets}</strong></span>
          <span>Ikan Terkumpul: <strong>${store.state.fishCaught}</strong></span>
        </div>
        <div class="modal-footer-actions center-actions">
          <button class="pixel-btn btn-gold" data-open="fishing" type="button">Mancing untuk Mochi</button>
          <button class="pixel-btn btn-dark" data-open="customize" type="button">Ganti Warna Mochi</button>
        </div>
      </div>
    `;
  }

  const DAILY_QUOTES = [
    "Mulai dari rasa penasaran sederhana, lalu jadikan karya nyata yang bermanfaat.",
    "Setiap kode yang gagal hari ini adalah pelajaran yang membuatmu lebih kuat besok.",
    "Tidak harus sempurna untuk memulai; yang penting berani melangkah.",
    "Belajar konsisten 20 menit setiap hari mengalahkan semangat sesekali.",
    "Buatlah sesuatu yang bisa kamu banggakan — sekecil apa pun langkah pertamamu.",
  ];

  function renderCoffee() {
    const pick = DAILY_QUOTES[Math.floor(Math.random() * DAILY_QUOTES.length)];
    modalBody.innerHTML = `
      <div class="sanctuary-card">
        <div class="sanctuary-visual">${ic("compass", 42)}</div>
        <h3>Kedai Kopi &amp; Inspirasi</h3>
        <p class="sanctuary-quote" id="coffeeQuoteText">“${escapeHtml(pick)}”</p>
        <div class="modal-footer-actions center-actions">
          <button class="pixel-btn btn-gold" id="nextQuoteBtn" type="button">${ic("refresh", 14)} Kutipan Baru</button>
          <button class="pixel-btn btn-emerald" data-open="quick" type="button">Mode Ringkas</button>
          <button class="pixel-btn btn-dark" data-open="customize" type="button">Kustomisasi</button>
        </div>
      </div>
    `;
    modalBody.querySelector("#nextQuoteBtn").onclick = () => {
      audio.playBlip();
      const q = DAILY_QUOTES[Math.floor(Math.random() * DAILY_QUOTES.length)];
      modalBody.querySelector("#coffeeQuoteText").textContent = `“${q}”`;
    };
  }

  /* ------------------------------------------------------------------------
     12. JOURNEY TIMELINE & COMMAND PALETTE (Ctrl + K)
     ------------------------------------------------------------------------ */
  function renderJourney() {
    const steps = [
      { year: "Awal", title: "Rasa Penasaran dari Guru TIK / KKA", desc: "Berawal dari satu pertanyaan sederhana: seperti apa sih sebuah website bekerja? Dari sana semangat belajar coding dimulai." },
      { year: "Belajar", title: "Mengenal HTML, CSS & JavaScript", desc: "Mempelajari cara tulisan, gambar, warna, dan tata letak tersusun rapi di layar hingga bisa dilihat di berbagai perangkat." },
      { year: "Proyek 01", title: "CV.CAHAYA ABADI — Manajemen Utang", desc: "Membangun aplikasi web dengan dashboard, grafik keuangan, pembayaran bertahap, login, mode gelap, Supabase, dan Vercel." },
      { year: "Proyek 02", title: "SMASTIC V2 — Portal Sekolah", desc: "Menciptakan portal sekolah dengan 12 fitur aktif: absensi wajah & token, setoran tahfidz, dashboard per peran, galeri, izin online, SPMB, hingga mode gelap/terang." },
      { year: "Sekarang", title: "Interactive RPG Portfolio + ETERIOUS", desc: "Menggabungkan portofolio profesional Liquid Glass dengan pulau 2D interaktif, 67 NPC angkatan ETERIOUS yang berjalan bebas, mini-game, pencarian musik & lirik penuh, serta backend dual-mode." },
    ];
    modalBody.innerHTML = `
      <div class="timeline-wrap">
        ${steps
          .map(
            (s, i) => `
          <div class="tl-item">
            <div class="tl-dot">${i + 1}</div>
            <div class="tl-card">
              <span class="tl-year">${escapeHtml(s.year)}</span>
              <h4>${escapeHtml(s.title)}</h4>
              <p>${escapeHtml(s.desc)}</p>
            </div>
          </div>`
          )
          .join("")}
      </div>
      <div class="modal-footer-actions">
        <button class="pixel-btn btn-gold" data-jump="cahaya" type="button">Lihat Proyek ${ic("arrowRight", 14)}</button>
        <button class="pixel-btn btn-dark" data-close="true" type="button">Tutup</button>
      </div>
    `;
  }

  let paletteQuery = "";
  function renderCommandPalette() {
    const baseItems = [
      { label: "About Me — Aji Sanjaya", sub: "Zona 01 · Profil", action: () => worldHooks.onWarp("about", true) },
      { label: "Fun Fact & Kontak", sub: "Zona 02 · Sosial Media", action: () => worldHooks.onWarp("funfact", true) },
      { label: "Kelas XII Al-Biruni", sub: "Zona 03 · Teman Kelas", action: () => worldHooks.onWarp("classmates", true) },
      { label: "Direktori ETERIOUS (67 NPC)", sub: "Daftar lengkap & motivasi", action: () => openModal("eterious") },
      { label: "CV.CAHAYA ABADI", sub: "Proyek 01 · Manajemen Utang", action: () => worldHooks.onWarp("cahaya", true) },
      { label: "SMASTIC V2 — Portal Sekolah", sub: "Proyek 02 · 12 Fitur Aktif", action: () => worldHooks.onWarp("smastic", true) },
      { label: "Galeri Foto", sub: "Zona 07 · Foto & Dokumentasi", action: () => worldHooks.onWarp("gallery", true) },
      { label: "Arcade Mini-Game", sub: "Teka-Teki, Flip & Match, Mancing", action: () => worldHooks.onWarp("arcade", true) },
      { label: "Coding Lab (Timeline)", sub: "Perjalanan belajar Aji", action: () => worldHooks.onWarp("journey", true) },
      { label: "Menara Bintang (Observatory)", sub: "Lencana & pencapaian", action: () => worldHooks.onWarp("observatory", true) },
      { label: "Taman Kucing Mochi", sub: "Cat Sanctuary & relaksasi", action: () => worldHooks.onWarp("catpark", true) },
      { label: "Kedai Kopi & Inspirasi", sub: "Kutipan harian positif", action: () => worldHooks.onWarp("coffee", true) },
      { label: "Musik & YouTube Full", sub: "YouTube Full, Audius Full, Lirik LRCLIB", action: () => { musicTab = "search"; openModal("music"); } },
      { label: "Buku Tamu / Komentar", sub: "Tulis pesan untuk Aji", action: () => worldHooks.onWarp("guestbook", true) },
      { label: "Perjalanan Belajar (Timeline)", sub: "Kisah & progres belajar", action: () => openModal("journey") },
      { label: "Kustomisasi Karakter", sub: "Nama, hoodie, aksesori & Mochi", action: () => openModal("customize") },
      { label: "Lencana Pencapaian", sub: "Progress & badge", action: () => openModal("achievements") },
      { label: "Mode Ringkas", sub: "Baca cepat seluruh portofolio", action: () => openModal("quick") },
    ];
    const etItems = (window.ETERIOUS_MEMBERS || []).map((m) => ({
      label: m.name,
      sub: `ETERIOUS · ${m.cls}`,
      action: () => worldHooks.onWarpToNpc(m.id, true),
    }));
    const all = [...baseItems, ...etItems];

    modalBody.innerHTML = `
      <div class="search-input-wrap palette-search">
        ${ic("search", 16)}
        <input type="search" id="paletteInput" placeholder="Cari zona, proyek, fitur, atau nama teman ETERIOUS..." value="${escapeHtml(paletteQuery)}" autofocus />
      </div>
      <div class="palette-list" id="paletteList"></div>
    `;

    const input = modalBody.querySelector("#paletteInput");
    const listEl = modalBody.querySelector("#paletteList");

    const drawList = () => {
      const q = paletteQuery.trim().toLowerCase();
      const hits = (q ? all.filter((x) => x.label.toLowerCase().includes(q) || x.sub.toLowerCase().includes(q)) : baseItems).slice(0, 18);
      if (!hits.length) {
        listEl.innerHTML = `<p class="gb-empty">Tidak ditemukan hasil untuk "${escapeHtml(paletteQuery)}".</p>`;
        return;
      }
      listEl.innerHTML = "";
      hits.forEach((h) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "palette-item";
        b.innerHTML = `<div><strong>${escapeHtml(h.label)}</strong><small>${escapeHtml(h.sub)}</small></div><span>${ic("arrowRight", 14)}</span>`;
        b.onclick = () => {
          closeModal(true);
          h.action();
        };
        listEl.appendChild(b);
      });
    };

    input.oninput = (e) => {
      paletteQuery = e.target.value;
      drawList();
    };
    drawList();
    setTimeout(() => input.focus(), 40);
  }

  /* ------------------------------------------------------------------------
     13. HELP & QUICK SUMMARY
     ------------------------------------------------------------------------ */
  function renderHelp() {
    modalBody.innerHTML = `
      <div class="help-grid">
        <div class="help-row"><kbd>W A S D</kbd> / <kbd>↑ ↓ ← →</kbd><span>Gerakkan Aji (atau gunakan Joystick di HP)</span></div>
        <div class="help-row"><kbd>Shift</kbd><span>Lari lebih cepat</span></div>
        <div class="help-row"><kbd>Ketuk / Klik Peta</kbd><span>Jalan otomatis &amp; buka lokasi / elus kucing</span></div>
        <div class="help-row"><kbd>E</kbd> / <kbd>Spasi</kbd><span>Interaksi bangunan, NPC, papan komentar, kolam</span></div>
        <div class="help-row"><kbd>M</kbd><span>Buka Jukebox Musik</span></div>
        <div class="help-row"><kbd>Esc</kbd><span>Tutup jendela / lightbox</span></div>
      </div>
      <p class="help-note">🌟 Misi utama: kunjungi <strong>8 zona</strong>, kumpulkan <strong>6 bintang emas</strong>, mainkan <strong>3 mini-game</strong>, elus Mochi, &amp; tulis pesan di Buku Tamu!</p>
      <div class="modal-footer-actions">
        <button class="pixel-btn btn-gold" data-close="true" type="button">Siap Main!</button>
      </div>
    `;
  }

  function renderQuickSummary() {
    const cls = data.classInfo || {};
    modalBody.innerHTML = `
      <div class="quick-summary">
        <div class="quick-hero">
          <h3>${escapeHtml(data.profile.name)}</h3>
          <p>${escapeHtml(data.profile.subtitle)} · Web Development · Cat &amp; Music</p>
        </div>

        <section class="quick-sec">
          <h4>👋 About Me</h4>
          ${(data.aboutParagraphs || []).map((p) => `<p>${escapeHtml(p.text)}</p>`).join("")}
        </section>

        <section class="quick-sec">
          <h4>✨ Fun Fact, Kelas &amp; Kontak</h4>
          <ul class="quick-list">
            <li><strong>Sekolah IC:</strong> SMA Sains Tahfizh Islamic Center, Siak</li>
            <li><strong>Kelas dua belas:</strong> ${escapeHtml(cls.name)} · IG: <a class="inline-link" href="${escapeHtml(cls.instagramUrl)}" target="_blank" rel="noopener noreferrer">@${escapeHtml(cls.instagram)}</a></li>
            <li><strong>Yang aku pelajari:</strong> Bikin website / web development</li>
            <li><strong>Hobi / favorit:</strong> I like a cat and music</li>
            ${(data.socials || []).map((s) => `<li><strong>${escapeHtml(s.platform)}:</strong> ${escapeHtml(s.handle)}</li>`).join("")}
          </ul>
        </section>

        <section class="quick-sec">
          <h4>🚀 Proyek</h4>
          ${(data.projects || [])
            .map(
              (p) => `
            <div class="quick-proj">
              <strong>${escapeHtml(p.title)}</strong>
              <p>${escapeHtml(p.description)}</p>
              ${p.features ? `<p class="quick-feat-line">${p.features.map((f) => f.text).join(" · ")}</p>` : ""}
            </div>`
            )
            .join("")}
        </section>

        <section class="quick-sec">
          <h4>🎮 Fitur Interaktif Web Ini</h4>
          <p>Galeri foto yang bisa ditambah sendiri, profil kelas XII Al-Biruni &amp; teman, 3 mini-game (Teka-Teki, Flip &amp; Match, Mancing untuk Mochi), buku tamu komentar pengunjung, siklus Siang/Sore/Malam, kustomisasi karakter, dan pemutar musik pribadi.</p>
        </section>
      </div>
      <div class="modal-footer-actions">
        <button class="pixel-btn btn-gold" data-open="arcade" type="button">${ic("gamepad", 14)} Main Mini-Game</button>
        <button class="pixel-btn btn-emerald" data-open="guestbook" type="button">${ic("message", 14)} Tulis Komentar</button>
        <button class="pixel-btn btn-dark" data-close="true" type="button">Kembali</button>
      </div>
    `;
  }

  window.AjiUI = {
    setWorldHooks,
    openModal,
    openEteriousNpc,
    closeModal,
    isModalOpen,
    getActiveModal,
    isLightboxOpen: () => !lightbox.classList.contains("hidden"),
    closeLightbox,
    showToast,
    syncAudioToJukebox,
    tickVisualizer,
    updateHudAvatar,
  };
})();
