/* ==========================================================================
   Audio Engine: Hybrid Music Player (MP3 + Synth Fallback) & Rich Game SFX
   ========================================================================== */

(function () {
  const store = window.AjiStore;
  const settings = window.MUSIC_SETTINGS || {
    defaultVolume: 0.45,
    autoPlayOnStart: false,
    loopPlaylist: true,
  };

  const playlist =
    Array.isArray(window.PLAYLIST_MUSIK) && window.PLAYLIST_MUSIK.length > 0
      ? window.PLAYLIST_MUSIK
      : [
          {
            title: "Starlight Campus",
            artist: "BGM Bawaan",
            src: "",
            synthPreset: "starlight",
            accent: "#ffd166",
            icon: "🌙",
            note: "Tambahkan lagumu di config/music-config.js",
          },
        ];

  const N = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
    C6: 1046.5,
  };

  const SYNTH_TRACKS = {
    starlight: {
      tempoMs: 360,
      durationSec: 23.04,
      waveLead: "triangle",
      waveBass: "sine",
      melody: [
        N.E5, 0, N.G5, N.A5, N.G5, 0, N.E5, N.D5,
        N.C5, 0, N.E5, N.G5, N.E5, 0, N.D5, 0,
        N.F5, 0, N.A5, N.G5, N.F5, 0, N.E5, N.D5,
        N.E5, 0, N.C5, N.D5, N.E5, 0, 0, 0,
        N.G5, 0, N.A5, N.G5, N.E5, 0, N.C5, N.D5,
        N.E5, 0, N.G5, N.A5, N.B5, 0, N.A5, 0,
        N.G5, 0, N.E5, N.D5, N.C5, 0, N.D5, N.E5,
        N.C5, 0, 0, 0, N.G4, 0, 0, 0,
      ],
      bass: [
        N.C3, 0, 0, 0, N.G3, 0, 0, 0,
        N.A3, 0, 0, 0, N.E3, 0, 0, 0,
        N.F3, 0, 0, 0, N.C3, 0, 0, 0,
        N.G3, 0, 0, 0, N.D3, 0, 0, 0,
        N.C3, 0, 0, 0, N.G3, 0, 0, 0,
        N.A3, 0, 0, 0, N.E3, 0, 0, 0,
        N.F3, 0, 0, 0, N.G3, 0, 0, 0,
        N.C3, 0, 0, 0, N.C3, 0, 0, 0,
      ],
    },
    catnap: {
      tempoMs: 420,
      durationSec: 13.44,
      waveLead: "sine",
      waveBass: "triangle",
      melody: [
        N.A4, 0, N.C5, N.E5, N.G5, 0, N.E5, 0,
        N.F4, 0, N.A4, N.C5, N.E5, 0, N.D5, 0,
        N.G4, 0, N.B4, N.D5, N.F5, 0, N.E5, 0,
        N.C5, 0, N.B4, N.A4, N.G4, 0, 0, 0,
      ],
      bass: [
        N.A3, 0, 0, 0, N.E3, 0, 0, 0,
        N.F3, 0, 0, 0, N.C3, 0, 0, 0,
        N.G3, 0, 0, 0, N.D3, 0, 0, 0,
        N.C3, 0, 0, 0, N.E3, 0, 0, 0,
      ],
    },
    midnight: {
      tempoMs: 280,
      durationSec: 17.92,
      waveLead: "square",
      waveBass: "triangle",
      melody: [
        N.E5, 0, N.D5, 0, N.C5, N.D5, N.E5, 0,
        N.G5, 0, N.E5, 0, N.D5, 0, 0, 0,
        N.A5, 0, N.G5, 0, N.E5, N.G5, N.A5, 0,
        N.B5, 0, N.A5, 0, N.G5, 0, 0, 0,
        N.C6, 0, N.B5, 0, N.A5, 0, N.G5, 0,
        N.E5, 0, N.G5, 0, N.A5, 0, 0, 0,
        N.G5, 0, N.E5, 0, N.D5, 0, N.E5, 0,
        N.C5, 0, 0, 0, N.G4, 0, 0, 0,
      ],
      bass: [
        N.C3, 0, N.C3, 0, N.G3, 0, N.E3, 0,
        N.G3, 0, N.G3, 0, N.D3, 0, N.G3, 0,
        N.A3, 0, N.A3, 0, N.E3, 0, N.A3, 0,
        N.F3, 0, N.F3, 0, N.C3, 0, N.F3, 0,
        N.C3, 0, N.G3, 0, N.A3, 0, N.E3, 0,
        N.F3, 0, N.C3, 0, N.G3, 0, N.D3, 0,
        N.F3, 0, N.G3, 0, N.A3, 0, N.G3, 0,
        N.C3, 0, 0, 0, N.G3, 0, 0, 0,
      ],
    },
  };

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.sfxEnabled =
        store && typeof store.state.settings.sfxEnabled === "boolean"
          ? store.state.settings.sfxEnabled
          : true;

      this.playlist = playlist;
      // Restore any online tracks saved previously by the visitor
      if (store && Array.isArray(store.state.savedOnlineTracks)) {
        store.state.savedOnlineTracks.forEach((tr) => {
          if (tr && tr.src && !this.playlist.some((p) => p.src === tr.src)) {
            this.playlist.push({ ...tr, isOnlineSearch: true, isSaved: true });
          }
        });
      }
      const savedIdx = store ? Number(store.state.settings.lastTrackIndex) || 0 : 0;
      this.currentIndex = Math.max(0, Math.min(this.playlist.length - 1, savedIdx));
      this.isPlaying = false;
      this.isShuffle = false;
      this.repeatMode = "all";
      const savedVol = store && typeof store.state.settings.volume === "number" ? store.state.settings.volume : null;
      this.volume = savedVol !== null ? savedVol : (typeof settings.defaultVolume === "number" ? settings.defaultVolume : 0.45);
      this.errorMessage = "";

      this.htmlAudio = new Audio();
      this.htmlAudio.preload = "metadata";
      this.htmlAudio.volume = this.volume;

      this.htmlAudio.addEventListener("ended", () => this._handleTrackEnded());
      this.htmlAudio.addEventListener("timeupdate", () => this._emit());
      this.htmlAudio.addEventListener("loadedmetadata", () => this._emit());
      this.htmlAudio.addEventListener("error", () => {
        const track = this.currentTrack;
        if (track && track.src) {
          this.errorMessage = `File tidak ditemukan: ${track.src}`;
          this.isPlaying = false;
          this._emit();
        }
      });

      this.synthTimer = null;
      this.synthStep = 0;
      this.synthBars = new Array(20).fill(0.14);
      this.listeners = new Set();
    }

    get currentTrack() {
      return this.playlist[this.currentIndex] || this.playlist[0];
    }

    isRealAudio(track = this.currentTrack) {
      return Boolean(track && typeof track.src === "string" && track.src.trim().length > 0);
    }

    async playCustomTrack(trackObj, saveToPlaylist = false) {
      if (!trackObj || !trackObj.src) return;
      const existingIdx = this.playlist.findIndex((t) => t.src === trackObj.src);
      let idx = existingIdx;

      if (idx === -1) {
        this.playlist.push({ ...trackObj, isOnlineSearch: true, isSaved: saveToPlaylist });
        idx = this.playlist.length - 1;
      } else if (saveToPlaylist) {
        this.playlist[idx].isSaved = true;
      }

      if (saveToPlaylist && store) {
        const existsSaved = store.state.savedOnlineTracks.some((t) => t.src === trackObj.src);
        if (!existsSaved) {
          store.state.savedOnlineTracks.push({
            title: trackObj.title,
            artist: trackObj.artist,
            src: trackObj.src,
            coverImage: trackObj.coverImage || "",
            accent: trackObj.accent || "#72efdd",
            icon: trackObj.icon || "ONLINE",
            note: trackObj.note || "Lagu pilihan dari pencarian online.",
            isOnlineSearch: true,
            isFullStream: Boolean(trackObj.isFullStream),
            isSaved: true,
          });
          store.save();
        }
      }

      await this.playTrack(idx, true);
    }

    saveOnlineTrack(trackObj) {
      if (!trackObj || !trackObj.src || !store) return false;
      if (store.state.savedOnlineTracks.some((t) => t.src === trackObj.src)) return false;
      const clean = {
        title: trackObj.title,
        artist: trackObj.artist,
        src: trackObj.src,
        coverImage: trackObj.coverImage || "",
        accent: trackObj.accent || "#72efdd",
        icon: trackObj.icon || "ONLINE",
        note: trackObj.note || "Lagu pilihan dari pencarian online.",
        isOnlineSearch: true,
        isFullStream: Boolean(trackObj.isFullStream),
        isSaved: true,
      };
      store.state.savedOnlineTracks.push(clean);
      store.save();
      const idx = this.playlist.findIndex((t) => t.src === clean.src);
      if (idx === -1) this.playlist.push(clean);
      else this.playlist[idx].isSaved = true;
      this._emit();
      return true;
    }

    removeOnlineTrack(src) {
      if (!src || !store) return false;
      store.state.savedOnlineTracks = store.state.savedOnlineTracks.filter((t) => t.src !== src);
      store.save();
      const idx = this.playlist.findIndex((t) => t.src === src && t.isOnlineSearch);
      if (idx !== -1) {
        const wasCurrent = idx === this.currentIndex;
        if (wasCurrent) this.pause();
        this.playlist.splice(idx, 1);
        if (this.currentIndex >= this.playlist.length) this.currentIndex = Math.max(0, this.playlist.length - 1);
      }
      this._emit();
      return true;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 1;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.volume;
        this.musicGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.25;
        this.sfxGain.connect(this.masterGain);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    onChange(fn) {
      this.listeners.add(fn);
      fn(this.getState());
      return () => this.listeners.delete(fn);
    }

    _emit() {
      const st = this.getState();
      this.listeners.forEach((fn) => fn(st));
    }

    getState() {
      const track = this.currentTrack;
      const real = this.isRealAudio(track);
      let currentTime = 0;
      let duration = 0;
      if (real) {
        currentTime = this.htmlAudio.currentTime || 0;
        duration = Number.isFinite(this.htmlAudio.duration) ? this.htmlAudio.duration : 0;
      } else {
        const preset = SYNTH_TRACKS[track.synthPreset] || SYNTH_TRACKS.starlight;
        duration = preset.durationSec;
        currentTime = ((this.synthStep % preset.melody.length) * preset.tempoMs) / 1000;
      }
      return {
        playlist: this.playlist,
        currentIndex: this.currentIndex,
        track,
        isRealAudio: real,
        isPlaying: this.isPlaying,
        isShuffle: this.isShuffle,
        repeatMode: this.repeatMode,
        volume: this.volume,
        sfxEnabled: this.sfxEnabled,
        currentTime,
        duration,
        errorMessage: this.errorMessage,
      };
    }

    setVolume(val) {
      const v = Math.max(0, Math.min(1, Number(val)));
      this.volume = v;
      this.htmlAudio.volume = v;
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.04);
      }
      if (store) {
        store.state.settings.volume = v;
        store.save();
      }
      this._emit();
    }

    toggleSfx() {
      this.sfxEnabled = !this.sfxEnabled;
      if (store) {
        store.state.settings.sfxEnabled = this.sfxEnabled;
        store.save();
      }
      if (this.sfxEnabled) this.playBlip();
      this._emit();
      return this.sfxEnabled;
    }

    toggleShuffle() {
      this.isShuffle = !this.isShuffle;
      this.playBlip();
      this._emit();
    }

    toggleRepeat() {
      this.repeatMode = this.repeatMode === "all" ? "one" : "all";
      this.playBlip();
      this._emit();
    }

    _stopSynth() {
      if (this.synthTimer) {
        clearInterval(this.synthTimer);
        this.synthTimer = null;
      }
    }

    _playSynthNote(freq, durSec, type, gainPeak) {
      const ctx = this.ensureContext();
      if (!ctx || !freq) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      const safePeak = type === "square" ? gainPeak * 0.35 : gainPeak;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(safePeak, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + durSec);

      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + durSec + 0.03);
    }

    _startSynth(presetName) {
      this._stopSynth();
      this.ensureContext();
      const preset = SYNTH_TRACKS[presetName] || SYNTH_TRACKS.starlight;
      const len = preset.melody.length;

      const tick = () => {
        if (!this.isPlaying) return;
        const idx = this.synthStep % len;
        const lead = preset.melody[idx];
        const bass = preset.bass[idx];
        const stepSec = preset.tempoMs / 1000;

        if (lead) this._playSynthNote(lead, stepSec * 1.45, preset.waveLead, 0.19);
        if (bass) this._playSynthNote(bass, stepSec * 3.1, preset.waveBass, 0.17);

        for (let i = 0; i < this.synthBars.length; i++) {
          const hit = lead ? 0.55 + Math.sin(idx * 0.9 + i * 0.7) * 0.35 : 0.18 + Math.random() * 0.16;
          this.synthBars[i] = Math.max(0.1, Math.min(1, hit + (bass ? 0.15 : 0)));
        }

        this.synthStep += 1;
        this._emit();

        if (this.synthStep >= len) {
          this.synthStep = 0;
          if (this.repeatMode === "all" && this.playlist.length > 1) {
            this._handleTrackEnded();
          }
        }
      };

      tick();
      this.synthTimer = setInterval(tick, preset.tempoMs);
    }

    _fadeInHtmlAudio() {
      const target = this.volume;
      this.htmlAudio.volume = Math.min(0.05, target);
      let step = 0;
      const steps = 8;
      const fade = setInterval(() => {
        step += 1;
        if (!this.isPlaying || step >= steps) {
          this.htmlAudio.volume = this.volume;
          clearInterval(fade);
          return;
        }
        this.htmlAudio.volume = (this.volume * step) / steps;
      }, 45);
    }

    async playTrack(index = this.currentIndex, resetPosition = true) {
      this.currentIndex = ((index % this.playlist.length) + this.playlist.length) % this.playlist.length;
      if (store) {
        store.state.settings.lastTrackIndex = this.currentIndex;
        store.save();
      }
      const track = this.currentTrack;
      this.errorMessage = "";
      this._stopSynth();
      this.htmlAudio.pause();

      if (this.isRealAudio(track)) {
        const wantedSrc = track.src.trim();
        if (this.htmlAudio.getAttribute("data-track-src") !== wantedSrc || resetPosition) {
          this.htmlAudio.src = wantedSrc;
          this.htmlAudio.setAttribute("data-track-src", wantedSrc);
          if (resetPosition) this.htmlAudio.currentTime = 0;
        }
        try {
          await this.htmlAudio.play();
          this.isPlaying = true;
          this._fadeInHtmlAudio();
          if (store) {
            store.state.hasPlayedMusic = true;
            store.unlockAchievement("audiophile");
          }
        } catch {
          this.isPlaying = false;
          this.errorMessage = "Browser menahan autoplay atau file audio belum ditemukan.";
        }
      } else {
        if (resetPosition) this.synthStep = 0;
        this.isPlaying = true;
        this._startSynth(track.synthPreset);
        if (store) {
          store.state.hasPlayedMusic = true;
          store.unlockAchievement("audiophile");
        }
      }
      this._emit();
    }

    togglePlay() {
      if (this.isPlaying) {
        this.pause();
      } else {
        const track = this.currentTrack;
        if (this.isRealAudio(track)) {
          this.playTrack(this.currentIndex, false);
        } else {
          this.isPlaying = true;
          this._startSynth(track.synthPreset);
          if (store) {
            store.state.hasPlayedMusic = true;
            store.unlockAchievement("audiophile");
          }
          this._emit();
        }
      }
    }

    pause() {
      this.isPlaying = false;
      this._stopSynth();
      this.htmlAudio.pause();
      this._emit();
    }

    next() {
      let nextIdx = this.currentIndex + 1;
      if (this.isShuffle && this.playlist.length > 1) {
        do {
          nextIdx = Math.floor(Math.random() * this.playlist.length);
        } while (nextIdx === this.currentIndex);
      }
      this.playTrack(nextIdx, true);
    }

    prev() {
      const prevIdx = (this.currentIndex - 1 + this.playlist.length) % this.playlist.length;
      this.playTrack(prevIdx, true);
    }

    seek(ratio) {
      const r = Math.max(0, Math.min(1, ratio));
      const track = this.currentTrack;
      if (this.isRealAudio(track)) {
        if (Number.isFinite(this.htmlAudio.duration) && this.htmlAudio.duration > 0) {
          this.htmlAudio.currentTime = r * this.htmlAudio.duration;
        }
      } else {
        const preset = SYNTH_TRACKS[track.synthPreset] || SYNTH_TRACKS.starlight;
        this.synthStep = Math.floor(r * preset.melody.length);
      }
      this._emit();
    }

    _handleTrackEnded() {
      if (this.repeatMode === "one") {
        this.playTrack(this.currentIndex, true);
      } else if (settings.loopPlaylist !== false || this.currentIndex < this.playlist.length - 1) {
        this.next();
      } else {
        this.pause();
      }
    }

    getVisualizerLevels(count = 20) {
      const out = [];
      const t = performance.now() / 160;
      for (let i = 0; i < count; i++) {
        if (!this.isPlaying) {
          out.push(0.12 + 0.04 * Math.sin(t * 0.7 + i * 0.5));
        } else if (this.isRealAudio()) {
          out.push(0.28 + 0.62 * Math.abs(Math.sin(t * (1.1 + (i % 3) * 0.25) + i * 0.65)));
        } else {
          const val = this.synthBars[i % this.synthBars.length] || 0.25;
          out.push(Math.max(0.12, Math.min(1, val * (0.85 + 0.25 * Math.sin(t + i)))));
        }
      }
      return out;
    }

    /* ---------------- SFX ---------------- */
    _tone(freq, endFreq, dur, type = "square", vol = 0.22, delay = 0) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
      }
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(vol, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    playBlip() { this._tone(580, 760, 0.06, "triangle", 0.16); }
    playStart() {
      this._tone(523.25, 523.25, 0.08, "triangle", 0.25, 0);
      this._tone(659.25, 659.25, 0.08, "triangle", 0.25, 0.07);
      this._tone(783.99, 783.99, 0.1, "triangle", 0.25, 0.14);
      this._tone(1046.5, 1046.5, 0.24, "triangle", 0.28, 0.22);
    }
    playOpen() {
      this._tone(392, 587, 0.08, "triangle", 0.18, 0);
      this._tone(587, 784, 0.11, "triangle", 0.16, 0.06);
    }
    playClose() { this._tone(520, 320, 0.08, "triangle", 0.13); }
    playCoin() {
      this._tone(987.77, 987.77, 0.07, "square", 0.08, 0);
      this._tone(1318.5, 1318.5, 0.18, "square", 0.08, 0.065);
    }
    playCorrect() {
      this._tone(659.25, 659.25, 0.08, "triangle", 0.2, 0);
      this._tone(987.77, 987.77, 0.16, "triangle", 0.24, 0.08);
    }
    playWrong() {
      this._tone(260, 195, 0.18, "sawtooth", 0.12);
    }
    playSplash() {
      this._tone(320, 140, 0.16, "sine", 0.2);
      this._tone(520, 260, 0.1, "triangle", 0.12, 0.05);
    }
    playCamera() {
      this._tone(1200, 300, 0.05, "square", 0.09);
    }
    playMeow() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.26);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.24, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.3);
    }
    playWarp() { this._tone(330, 880, 0.14, "sine", 0.18); }
    playFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const times = [0, 0.1, 0.2, 0.32, 0.48, 0.58];
      notes.forEach((f, i) => {
        this._tone(f, f, i === notes.length - 1 ? 0.36 : 0.1, "triangle", 0.25, times[i]);
      });
    }
  }

  window.AjiAudio = new AudioEngine();
  window.AjiMusicSettings = settings;
})();
