/* ==========================================================================
   Audio Engine — Free Music Player (Audius Full Stream + iTunes + Saved)
   ========================================================================== */

(function () {
  const store = window.AjiStore;
  const settings = window.MUSIC_SETTINGS || {
    defaultVolume: 0.45,
    autoPlayOnStart: false,
    loopPlaylist: true,
    defaultQuery: "Tulus",
  };

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.sfxGain = null;
      this.sfxEnabled = store && typeof store.state.settings.sfxEnabled === "boolean" ? store.state.settings.sfxEnabled : true;

      this.playlist = Array.isArray(window.PLAYLIST_MUSIK) ? [...window.PLAYLIST_MUSIK] : [];
      if (store && Array.isArray(store.state.savedOnlineTracks)) {
        store.state.savedOnlineTracks.forEach((tr) => {
          if (tr && tr.src && !this.playlist.some((p) => p.src === tr.src)) {
            this.playlist.push({ ...tr, isSaved: true });
          }
        });
      }

      this.currentIndex = 0;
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
        if (this.currentTrack && this.currentTrack.src) {
          this.errorMessage = "Audio gagal dimuat. Coba pilih hasil lagu lain atau gunakan sumber Audius/iTunes lainnya.";
          this.isPlaying = false;
          this._emit();
        }
      });

      this.listeners = new Set();
    }

    get currentTrack() {
      return this.playlist[this.currentIndex] || null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.22;
        this.sfxGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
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
      return {
        playlist: this.playlist,
        currentIndex: this.currentIndex,
        track: this.currentTrack,
        isPlaying: this.isPlaying,
        isShuffle: this.isShuffle,
        repeatMode: this.repeatMode,
        volume: this.volume,
        sfxEnabled: this.sfxEnabled,
        currentTime: this.htmlAudio.currentTime || 0,
        duration: Number.isFinite(this.htmlAudio.duration) ? this.htmlAudio.duration : 0,
        errorMessage: this.errorMessage,
      };
    }

    async playCustomTrack(trackObj) {
      if (!trackObj || !trackObj.src) return;
      let idx = this.playlist.findIndex((t) => t.src === trackObj.src);
      if (idx === -1) {
        this.playlist.unshift({ ...trackObj });
        idx = 0;
      }
      await this.playTrack(idx, true);
    }

    saveTrack(trackObj) {
      if (!trackObj || !trackObj.src || !store) return false;
      if (store.state.savedOnlineTracks.some((t) => t.src === trackObj.src)) return false;
      const clean = {
        title: trackObj.title,
        artist: trackObj.artist,
        src: trackObj.src,
        coverImage: trackObj.coverImage || "",
        isFullStream: Boolean(trackObj.isFullStream),
        source: trackObj.source || "web",
        isSaved: true,
      };
      store.state.savedOnlineTracks.unshift(clean);
      store.save();
      const idx = this.playlist.findIndex((t) => t.src === clean.src);
      if (idx === -1) this.playlist.unshift(clean);
      else this.playlist[idx].isSaved = true;
      this._emit();
      return true;
    }

    removeSavedTrack(src) {
      if (!src || !store) return false;
      store.state.savedOnlineTracks = store.state.savedOnlineTracks.filter((t) => t.src !== src);
      store.save();
      const idx = this.playlist.findIndex((t) => t.src === src);
      if (idx !== -1) {
        if (idx === this.currentIndex) this.pause();
        this.playlist.splice(idx, 1);
        if (this.currentIndex >= this.playlist.length) this.currentIndex = Math.max(0, this.playlist.length - 1);
      }
      this._emit();
      return true;
    }

    async playTrack(index = this.currentIndex, resetPosition = true) {
      if (!this.playlist.length) {
        this.errorMessage = "Belum ada lagu. Cari judul lagu di tab Cari Musik.";
        this._emit();
        return;
      }
      this.currentIndex = ((index % this.playlist.length) + this.playlist.length) % this.playlist.length;
      const track = this.currentTrack;
      this.errorMessage = "";
      this.htmlAudio.pause();

      if (this.htmlAudio.getAttribute("data-track-src") !== track.src || resetPosition) {
        this.htmlAudio.src = track.src;
        this.htmlAudio.setAttribute("data-track-src", track.src);
        if (resetPosition) this.htmlAudio.currentTime = 0;
      }
      this.htmlAudio.volume = this.volume;
      try {
        await this.htmlAudio.play();
        this.isPlaying = true;
        if (store) { store.state.hasPlayedMusic = true; store.unlockAchievement("audiophile"); }
      } catch {
        this.isPlaying = false;
        this.errorMessage = "Tekan tombol Putar sekali lagi untuk memulai audio.";
      }
      this._emit();
    }

    togglePlay() {
      if (this.isPlaying) this.pause();
      else this.playTrack(this.currentIndex, false);
    }

    pause() {
      this.isPlaying = false;
      this.htmlAudio.pause();
      this._emit();
    }

    next() {
      if (!this.playlist.length) return;
      let nextIdx = this.currentIndex + 1;
      if (this.isShuffle && this.playlist.length > 1) {
        do { nextIdx = Math.floor(Math.random() * this.playlist.length); } while (nextIdx === this.currentIndex);
      }
      this.playTrack(nextIdx, true);
    }

    prev() {
      if (!this.playlist.length) return;
      this.playTrack((this.currentIndex - 1 + this.playlist.length) % this.playlist.length, true);
    }

    seek(ratio) {
      if (!Number.isFinite(this.htmlAudio.duration) || this.htmlAudio.duration <= 0) return;
      this.htmlAudio.currentTime = Math.max(0, Math.min(1, ratio)) * this.htmlAudio.duration;
      this._emit();
    }

    setVolume(val) {
      const v = Math.max(0, Math.min(1, Number(val)));
      this.volume = v;
      this.htmlAudio.volume = v;
      if (store) { store.state.settings.volume = v; store.save(); }
      this._emit();
    }

    toggleSfx() {
      this.sfxEnabled = !this.sfxEnabled;
      if (store) { store.state.settings.sfxEnabled = this.sfxEnabled; store.save(); }
      if (this.sfxEnabled) this.playBlip();
      this._emit();
    }

    toggleShuffle() { this.isShuffle = !this.isShuffle; this.playBlip(); this._emit(); }
    toggleRepeat() { this.repeatMode = this.repeatMode === "all" ? "one" : "all"; this.playBlip(); this._emit(); }

    _handleTrackEnded() {
      if (this.repeatMode === "one") this.playTrack(this.currentIndex, true);
      else if (settings.loopPlaylist !== false || this.currentIndex < this.playlist.length - 1) this.next();
      else this.pause();
    }

    getVisualizerLevels(count = 20) {
      const out = [];
      const t = performance.now() / 160;
      for (let i = 0; i < count; i++) {
        out.push(this.isPlaying ? 0.24 + 0.66 * Math.abs(Math.sin(t * (1.1 + (i % 3) * 0.22) + i * 0.6)) : 0.12 + 0.03 * Math.sin(t + i));
      }
      return out;
    }

    _tone(freq, endFreq, dur, type = "triangle", vol = 0.2, delay = 0) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(vol, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g); g.connect(this.sfxGain);
      osc.start(now); osc.stop(now + dur + 0.02);
    }

    playBlip() { this._tone(580, 760, 0.055, "triangle", 0.14); }
    playStart() { this._tone(523.25, 523.25, 0.08, "triangle", 0.22, 0); this._tone(659.25, 659.25, 0.08, "triangle", 0.22, 0.07); this._tone(783.99, 783.99, 0.12, "triangle", 0.24, 0.14); this._tone(1046.5, 1046.5, 0.24, "triangle", 0.24, 0.22); }
    playOpen() { this._tone(392, 587, 0.08, "triangle", 0.15, 0); this._tone(587, 784, 0.1, "triangle", 0.14, 0.06); }
    playClose() { this._tone(520, 320, 0.07, "triangle", 0.12); }
    playCoin() { this._tone(987.77, 987.77, 0.07, "square", 0.06, 0); this._tone(1318.5, 1318.5, 0.18, "square", 0.06, 0.06); }
    playCorrect() { this._tone(659.25, 659.25, 0.08, "triangle", 0.18, 0); this._tone(987.77, 987.77, 0.15, "triangle", 0.22, 0.08); }
    playWrong() { this._tone(260, 195, 0.16, "sawtooth", 0.1); }
    playSplash() { this._tone(320, 140, 0.15, "sine", 0.18); }
    playCamera() { this._tone(1200, 300, 0.05, "square", 0.08); }
    playWarp() { this._tone(330, 880, 0.13, "sine", 0.16); }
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
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.25);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.22, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.27);
      osc.connect(g); g.connect(this.sfxGain);
      osc.start(now); osc.stop(now + 0.28);
    }
    playFanfare() {
      [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => {
        this._tone(f, f, i === 5 ? 0.34 : 0.1, "triangle", 0.22, [0, 0.1, 0.2, 0.32, 0.48, 0.58][i]);
      });
    }
  }

  window.AjiAudio = new AudioEngine();
  window.AjiMusicSettings = settings;
})();
