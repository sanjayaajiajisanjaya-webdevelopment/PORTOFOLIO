/* ==========================================================================
   Mini-Games Suite:
   1. Teka-Teki & Kuis Santai (Riddles + Web Dev + School)
   2. Flip & Match Memory Game (Universal crowd favorite!)
   3. Mancing Ikan untuk Mochi (Cozy Pond Timing Game)
   ========================================================================== */

(function () {
  const data = window.PORTFOLIO_DATA || {};
  const store = window.AjiStore;
  const audio = window.AjiAudio;

  let activeCleanup = null;
  function cleanupCurrent() {
    if (typeof activeCleanup === "function") {
      activeCleanup();
      activeCleanup = null;
    }
  }

  /* ------------------------------------------------------------------------
     1. TEKA-TEKI & KUIS SANTAI
     ------------------------------------------------------------------------ */
  function renderQuizGame(container, callbacks = {}) {
    cleanupCurrent();
    const rawQuestions = Array.isArray(data.quizQuestions) ? data.quizQuestions : [];
    const questions = rawQuestions.map((q) => {
      const indexed = q.options.map((text, idx) => ({ text, correct: idx === q.answer }));
      // Fisher-Yates shuffle options
      for (let i = indexed.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
      }
      return { ...q, shuffledOptions: indexed };
    });

    let index = 0;
    let score = 0;
    let streak = 0;
    let answered = false;

    function draw() {
      if (index >= questions.length) {
        const passed = score >= Math.max(4, Math.ceil(questions.length * 0.75));
        if (score > store.state.bestQuizScore) {
          store.state.bestQuizScore = score;
          store.save();
        }
        if (passed) {
          store.unlockAchievement("quiz_master");
          audio.playFanfare();
        } else {
          audio.playOpen();
        }
        const msg =
          score === questions.length
            ? "SEMPURNA! Kamu jenius banget! 🏆"
            : passed
            ? "Keren banget! Kamu berhasil menaklukkan teka-teki Aji! 🌟"
            : "Seru kan? Coba main lagi biar skornya makin tinggi! 💪";

        container.innerHTML = `
          <div class="mg-result">
            <div class="mg-result-icon">${score === questions.length ? "👑" : passed ? "🎉" : "✨"}</div>
            <h3>Skor Akhir: ${score} / ${questions.length}</h3>
            <p>${msg}</p>
            <div class="mg-stat-chips">
              <span>Rekor Terbaik: ${store.state.bestQuizScore}/${questions.length}</span>
              <span>Status: ${passed ? "Lulus Master ✓" : "Semangat!"}</span>
            </div>
            <div class="modal-footer-actions center-actions">
              <button class="pixel-btn btn-gold" id="qzRestartBtn" type="button">🔄 Main Lagi</button>
              <button class="pixel-btn btn-dark" id="qzBackBtn" type="button">← Pilih Game Lain</button>
            </div>
          </div>
        `;
        container.querySelector("#qzRestartBtn").onclick = () => renderQuizGame(container, callbacks);
        container.querySelector("#qzBackBtn").onclick = () => callbacks.onBack && callbacks.onBack();
        return;
      }

      const item = questions[index];
      answered = false;
      const pct = Math.round((index / questions.length) * 100);

      container.innerHTML = `
        <div class="mg-shell">
          <div class="mg-topbar">
            <button class="hud-pill-btn" id="qzBackBtn" type="button">← Arcade</button>
            <div class="mg-badges">
              <span>Soal ${index + 1}/${questions.length}</span>
              <span>Skor: <strong>${score}</strong></span>
              <span>🔥 ${streak}</span>
            </div>
          </div>
          <div class="xp-bar-wrap mg-progress"><div class="xp-bar-fill" style="width:${pct}%"></div></div>
          <div class="qz-card">
            <p class="qz-question">${item.q}</p>
            <div class="qz-hint-row">
              <button class="hud-pill-btn" id="qzHintBtn" type="button">💡 Lihat Petunjuk</button>
              <span class="qz-hint-text hidden" id="qzHintText">${item.hint || ""}</span>
            </div>
            <div class="qz-options" id="qzOptions"></div>
            <div class="qz-feedback hidden" id="qzFeedback"></div>
          </div>
          <div class="qz-next-wrap hidden" id="qzNextWrap">
            <button class="pixel-btn btn-emerald" id="qzNextBtn" type="button">
              ${index === questions.length - 1 ? "Lihat Skor Akhir →" : "Pertanyaan Berikutnya →"}
            </button>
          </div>
        </div>
      `;

      container.querySelector("#qzBackBtn").onclick = () => callbacks.onBack && callbacks.onBack();
      const hintBtn = container.querySelector("#qzHintBtn");
      const hintText = container.querySelector("#qzHintText");
      hintBtn.onclick = () => {
        audio.playBlip();
        hintText.classList.remove("hidden");
        hintBtn.classList.add("hidden");
      };

      const optsEl = container.querySelector("#qzOptions");
      const fbEl = container.querySelector("#qzFeedback");
      const nextWrap = container.querySelector("#qzNextWrap");
      const letters = ["A", "B", "C", "D"];

      item.shuffledOptions.forEach((opt, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "qz-option";
        btn.innerHTML = `<span class="qz-letter">${letters[i] || i + 1}</span><span>${opt.text}</span>`;
        btn.onclick = () => {
          if (answered) return;
          answered = true;
          const allBtns = optsEl.querySelectorAll(".qz-option");
          allBtns.forEach((b, bi) => {
            b.disabled = true;
            if (item.shuffledOptions[bi].correct) b.classList.add("correct");
          });
          if (opt.correct) {
            score += 1;
            streak += 1;
            btn.classList.add("correct");
            audio.playCorrect();
            fbEl.className = "qz-feedback ok";
            fbEl.innerHTML = `✅ <strong>Benar!</strong> ${item.funFact || "Mantap!"}`;
          } else {
            streak = 0;
            btn.classList.add("wrong");
            audio.playWrong();
            fbEl.className = "qz-feedback no";
            fbEl.innerHTML = `😄 <strong>Belum tepat.</strong> ${item.funFact || "Coba lagi di soal selanjutnya!"}`;
          }
          nextWrap.classList.remove("hidden");
        };
        optsEl.appendChild(btn);
      });

      container.querySelector("#qzNextBtn").onclick = () => {
        index += 1;
        draw();
      };
    }

    draw();
  }

  /* ------------------------------------------------------------------------
     2. FLIP & MATCH MEMORY GAME (Crowd Favorite!)
     ------------------------------------------------------------------------ */
  function renderMemoryGame(container, callbacks = {}) {
    cleanupCurrent();
    const icons = ["🐱", "💻", "🎵", "⭐", "🏫", "☕", "🌙", "🚀"];
    let deck = [];
    let flipped = [];
    let matchedCount = 0;
    let moves = 0;
    let seconds = 0;
    let locked = false;
    let timer = null;

    function startTimer() {
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        seconds += 1;
        const el = container.querySelector("#memTime");
        if (el) el.textContent = `${seconds}d`;
      }, 1000);
    }

    function stopTimer() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    activeCleanup = stopTimer;

    function setup() {
      stopTimer();
      deck = [...icons, ...icons]
        .map((icon, i) => ({ id: i, icon, matched: false }))
        .sort(() => Math.random() - 0.5);
      flipped = [];
      matchedCount = 0;
      moves = 0;
      seconds = 0;
      locked = false;

      container.innerHTML = `
        <div class="mg-shell">
          <div class="mg-topbar">
            <button class="hud-pill-btn" id="memBackBtn" type="button">← Arcade</button>
            <div class="mg-badges">
              <span>Langkah: <strong id="memMoves">0</strong></span>
              <span>Waktu: <strong id="memTime">0d</strong></span>
              <span>Rekor: <strong>${store.state.memoryBestMoves ?? "-"}</strong></span>
            </div>
          </div>
          <p class="mg-sub">Cocokkan semua 8 pasang kartu secepat &amp; sesedikit mungkin langkah!</p>
          <div class="mem-grid" id="memGrid"></div>
          <div class="mem-win hidden" id="memWin"></div>
          <div class="modal-footer-actions center-actions">
            <button class="pixel-btn btn-dark" id="memResetBtn" type="button">🔄 Acak Ulang</button>
          </div>
        </div>
      `;

      container.querySelector("#memBackBtn").onclick = () => {
        stopTimer();
        callbacks.onBack && callbacks.onBack();
      };
      container.querySelector("#memResetBtn").onclick = setup;

      const grid = container.querySelector("#memGrid");
      const winEl = container.querySelector("#memWin");
      const movesEl = container.querySelector("#memMoves");
      let started = false;

      deck.forEach((card, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mem-card";
        btn.dataset.idx = idx;
        btn.setAttribute("aria-label", "Kartu tertutup");
        btn.innerHTML = `
          <span class="mem-front">?</span>
          <span class="mem-back">${card.icon}</span>
        `;
        btn.onclick = () => {
          if (locked || card.matched || flipped.some((f) => f.idx === idx)) return;
          if (!started) {
            started = true;
            startTimer();
          }
          audio.playBlip();
          btn.classList.add("is-flipped");
          flipped.push({ idx, card, btn });

          if (flipped.length === 2) {
            moves += 1;
            movesEl.textContent = moves;
            const [a, b] = flipped;
            if (a.card.icon === b.card.icon) {
              a.card.matched = true;
              b.card.matched = true;
              a.btn.classList.add("is-matched");
              b.btn.classList.add("is-matched");
              matchedCount += 1;
              flipped = [];
              audio.playCorrect();

              if (matchedCount === icons.length) {
                stopTimer();
                store.state.memoryWins += 1;
                if (store.state.memoryBestMoves === null || moves < store.state.memoryBestMoves) {
                  store.state.memoryBestMoves = moves;
                }
                store.save();
                store.unlockAchievement("memory_win");
                audio.playFanfare();
                winEl.classList.remove("hidden");
                winEl.innerHTML = `
                  🎉 <strong>HEBAT BANGET!</strong> Kamu menyelesaikan dalam <strong>${moves} langkah</strong> (${seconds} detik)!
                `;
                if (callbacks.onCelebrate) callbacks.onCelebrate("🃏 Flip & Match Selesai!");
              }
            } else {
              locked = true;
              setTimeout(() => {
                a.btn.classList.remove("is-flipped");
                b.btn.classList.remove("is-flipped");
                flipped = [];
                locked = false;
              }, 650);
            }
          }
        };
        grid.appendChild(btn);
      });
    }

    setup();
  }

  /* ------------------------------------------------------------------------
     3. MANCING IKAN UNTUK MOCHI (Cozy Pond Timing Mini-Game)
     ------------------------------------------------------------------------ */
  const FISH_POOL = [
    { icon: "🐟", name: "Ikan Mas Kecil", msg: "Mochi langsung senang banget!" },
    { icon: "🐠", name: "Ikan Tropis Warna-Warni", msg: "Cantik! Mochi purring terus!" },
    { icon: "🐡", name: "Ikan Buntal Lucu", msg: "Wah gemes banget kayak Mochi!" },
    { icon: "🦐", name: "Udang Segar", msg: "Camilan favorit kucing nih!" },
    { icon: "🎏", name: "Koi Emas Langka", msg: "HOKI BANGET! Ikan legendaris!" },
    { icon: "⭐", name: "Bintang Laut Kecil", msg: "Bonus keberuntungan hari ini!" },
  ];

  function renderFishingGame(container, callbacks = {}) {
    cleanupCurrent();
    let phase = "idle"; // idle | waiting | bite | caught | missed
    let timer = null;
    let escapeTimer = null;

    function clearTimers() {
      if (timer) clearTimeout(timer);
      if (escapeTimer) clearTimeout(escapeTimer);
      timer = null;
      escapeTimer = null;
    }

    activeCleanup = clearTimers;

    function draw(statusText = "Tekan <strong>Lempar Kail</strong> lalu tunggu tanda <strong>!</strong> muncul!", resultHtml = "") {
      container.innerHTML = `
        <div class="mg-shell">
          <div class="mg-topbar">
            <button class="hud-pill-btn" id="fishBackBtn" type="button">← Arcade</button>
            <div class="mg-badges">
              <span>Tangkapan: <strong id="fishCount">${store.state.fishCaught}</strong> 🐟</span>
              <span>Mochi: <strong>${store.state.catPets}</strong> ♥</span>
            </div>
          </div>

          <div class="pond-stage ${phase}" id="pondStage">
            <div class="pond-sky">
              <span class="pond-cat">🐱</span>
              <span class="pond-rod">🎣</span>
            </div>
            <div class="pond-water">
              <div class="bobber" id="pondBobber">
                <span class="bobber-dot"></span>
                <span class="bobber-alert ${phase === "bite" ? "" : "hidden"}">!</span>
              </div>
              <div class="ripple r1"></div>
              <div class="ripple r2"></div>
              <span class="swim-fish f1">🐟</span>
              <span class="swim-fish f2">🐠</span>
            </div>
          </div>

          <p class="fish-status" id="fishStatus">${statusText}</p>
          ${resultHtml}

          <div class="modal-footer-actions center-actions">
            <button class="pixel-btn ${phase === "bite" ? "btn-emerald" : "btn-gold"} btn-lg" id="fishActionBtn" type="button">
              ${phase === "idle" || phase === "caught" || phase === "missed"
                ? "🎣 Lempar Kail"
                : phase === "waiting"
                ? "⏳ Menunggu Ikan..."
                : "⚡ TARIK SEKARANG!"}
            </button>
          </div>
        </div>
      `;

      container.querySelector("#fishBackBtn").onclick = () => {
        clearTimers();
        callbacks.onBack && callbacks.onBack();
      };

      const actBtn = container.querySelector("#fishActionBtn");
      const stage = container.querySelector("#pondStage");

      const handleAction = () => {
        if (phase === "idle" || phase === "caught" || phase === "missed") {
          phase = "waiting";
          audio.playSplash();
          draw("Ssshh... tunggu sampai pelampung bergoyang & tanda <strong>!</strong> muncul!");
          const delay = 1400 + Math.random() * 2300;
          timer = setTimeout(() => {
            phase = "bite";
            audio.playCoin();
            draw("⚡ <strong>ADA YANG MENGGIGIT!</strong> Klik / tekan TARIK sekarang!");
            escapeTimer = setTimeout(() => {
              if (phase === "bite") {
                phase = "missed";
                audio.playWrong();
                draw("Yah ikannya lepas! Nggak apa-apa, coba lempar lagi ya 😄");
              }
            }, 1350);
          }, delay);
        } else if (phase === "waiting") {
          clearTimers();
          phase = "missed";
          audio.playWrong();
          draw("Kecepetan tarik hehe! Tunggu tanda <strong>!</strong> dulu baru tarik ya.");
        } else if (phase === "bite") {
          clearTimers();
          const catchItem = FISH_POOL[Math.floor(Math.random() * FISH_POOL.length)];
          phase = "caught";
          store.state.fishCaught += 1;
          store.state.catPets += 1;
          store.save();
          store.unlockAchievement("fisherman");
          audio.playFanfare();
          setTimeout(() => audio.playMeow(), 220);
          if (callbacks.onFishCaught) callbacks.onFishCaught(catchItem);
          draw(
            `Berhasil menangkap <strong>${catchItem.name}</strong>!`,
            `<div class="fish-catch-card">
               <span class="fish-big">${catchItem.icon}</span>
               <div>
                 <strong>+1 ${catchItem.name}</strong>
                 <p>${catchItem.msg} (+1 ♥ persahabatan Mochi)</p>
               </div>
             </div>`
          );
        }
      };

      actBtn.onclick = handleAction;
      stage.onclick = handleAction;
    }

    draw();
  }

  /* ------------------------------------------------------------------------
     ARCADE HUB
     ------------------------------------------------------------------------ */
  function renderArcadeHub(container, callbacks = {}) {
    cleanupCurrent();
    container.innerHTML = `
      <p class="arcade-intro">
        Pilih mini-game santai yang seru &amp; bikin senang! Semua skor dan lencana tersimpan otomatis di browser kamu.
      </p>
      <div class="arcade-grid">
        <button class="arcade-card" data-game="quiz" type="button">
          <div class="arcade-icon">🧩</div>
          <div class="arcade-info">
            <h4>Teka-Teki &amp; Kuis Santai</h4>
            <p>8 pertanyaan seru seputar teka-teki logika, web dev, dan kelas Aji.</p>
            <span class="arcade-meta">Rekor: ${store.state.bestQuizScore}/${(data.quizQuestions || []).length}</span>
          </div>
          <span class="arcade-go">Main →</span>
        </button>

        <button class="arcade-card" data-game="memory" type="button">
          <div class="arcade-icon">🃏</div>
          <div class="arcade-info">
            <h4>Flip &amp; Match</h4>
            <p>Game memori cocokkan kartu imut favorit semua orang! Uji fokusmu.</p>
            <span class="arcade-meta">Menang: ${store.state.memoryWins}x · Terbaik: ${store.state.memoryBestMoves ?? "-"} langkah</span>
          </div>
          <span class="arcade-go">Main →</span>
        </button>

        <button class="arcade-card" data-game="fishing" type="button">
          <div class="arcade-icon">🎣</div>
          <div class="arcade-info">
            <h4>Mancing untuk Mochi</h4>
            <p>Tangkap ikan di kolam pulau untuk diberikan ke kucing kesayangan Aji.</p>
            <span class="arcade-meta">Ikan tertangkap: ${store.state.fishCaught} 🐟</span>
          </div>
          <span class="arcade-go">Main →</span>
        </button>
      </div>
    `;

    container.querySelectorAll("[data-game]").forEach((btn) => {
      btn.onclick = () => {
        audio.playBlip();
        const g = btn.dataset.game;
        if (g === "quiz") renderQuizGame(container, { ...callbacks, onBack: () => renderArcadeHub(container, callbacks) });
        if (g === "memory") renderMemoryGame(container, { ...callbacks, onBack: () => renderArcadeHub(container, callbacks) });
        if (g === "fishing") renderFishingGame(container, { ...callbacks, onBack: () => renderArcadeHub(container, callbacks) });
      };
    });
  }

  window.AjiMiniGames = {
    cleanupCurrent,
    renderArcadeHub,
    renderQuizGame,
    renderMemoryGame,
    renderFishingGame,
  };
})();
