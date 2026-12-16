/**
 * Reused Custom HTML5 Video Player (ProMedia Official Showreel)
 */
class NostalgiaVideoPlayer {
  constructor(container, config) {
    this.container = container;
    this.config = config;
    this.render();
    this.bind();
  }

  fmt(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  }

  render() {
    const c = this.config;
    this.container.innerHTML = `
      <div class="cinema-player-shell" tabindex="0" role="region" aria-label="${c.title}">
        <div class="cinema-player-stage">
          <video preload="metadata" playsinline webkit-playsinline poster="${c.poster || ''}" aria-label="${c.title}">
            <source src="${c.src}" type="video/mp4">
          </video>

          <button type="button" class="player-big-play" aria-label="تشغيل الفيديو">
            <span class="player-play-circle"><i class="fa-solid fa-play"></i></span>
            <span class="player-big-label js-big-title">${c.title}</span>
          </button>

          <div class="player-error-fallback" hidden>
            <i class="fa-solid fa-film" style="font-size:2rem;color:#B08A45;margin-bottom:10px;"></i>
            <strong class="js-missing">تعذّر تحميل ملف الفيديو</strong>
            <span class="latin" style="font-size:0.8rem;opacity:0.75;">${c.src}</span>
          </div>
        </div>

        <div class="player-controls-bar">
          <div class="player-seek-row">
            <span class="player-time js-cur">00:00</span>
            <input type="range" class="player-seek js-seek" min="0" max="100" step="0.1" value="0" aria-label="شريط التقديم والترجيع">
            <span class="player-time js-dur">00:00</span>
          </div>
          <div class="player-actions-row">
            <div class="player-btn-group">
              <button type="button" class="player-ctrl-btn js-play" aria-label="تشغيل / إيقاف مؤقت"><i class="fa-solid fa-play"></i></button>
              <button type="button" class="player-ctrl-btn js-mute" aria-label="كتم الصوت"><i class="fa-solid fa-volume-high"></i></button>
              <input type="range" class="player-volume-slider js-vol" min="0" max="1" step="0.05" value="1" aria-label="مستوى الصوت">
              <button type="button" class="player-ctrl-btn js-fs" aria-label="ملء الشاشة"><i class="fa-solid fa-expand"></i></button>
            </div>
            <span class="js-bar-title" style="font-size:0.84rem;font-weight:700;color:var(--antique-gold-light);">${c.title}</span>
          </div>
        </div>
      </div>
    `;

    this.shell = this.container.querySelector('.cinema-player-shell');
    this.video = this.container.querySelector('video');
    this.bigPlay = this.container.querySelector('.player-big-play');
    this.playBtn = this.container.querySelector('.js-play');
    this.muteBtn = this.container.querySelector('.js-mute');
    this.vol = this.container.querySelector('.js-vol');
    this.seek = this.container.querySelector('.js-seek');
    this.cur = this.container.querySelector('.js-cur');
    this.dur = this.container.querySelector('.js-dur');
    this.fsBtn = this.container.querySelector('.js-fs');
    this.errBox = this.container.querySelector('.player-error-fallback');
  }

  setLocale(p) {
    this.shell.setAttribute('aria-label', p.title);
    this.video.setAttribute('aria-label', p.title);
    this.bigPlay.setAttribute('aria-label', p.play);
    this.container.querySelector('.js-big-title').textContent = p.title;
    this.container.querySelector('.js-bar-title').textContent = p.title;
    this.container.querySelector('.js-missing').textContent = p.missing;
    this.seek.setAttribute('aria-label', p.seek);
    this.vol.setAttribute('aria-label', p.volume);
    this.fsBtn.setAttribute('aria-label', p.fullscreen);
    this.playBtn.setAttribute('aria-label', !this.video.paused ? p.pause : p.play);
    this.muteBtn.setAttribute('aria-label', this.video.muted ? p.unmute : p.mute);
  }

  toggle() {
    if (this.video.paused || this.video.ended) {
      this.video.play().catch(() => {});
    } else {
      this.video.pause();
    }
  }

  bind() {
    const syncPlay = () => {
      const playing = !this.video.paused && !this.video.ended;
      this.shell.classList.toggle('is-playing', playing);
      this.playBtn.innerHTML = playing ? '<i class="fa-solid fa-pause"></i>' : '<i class="fa-solid fa-play"></i>';
    };
    const syncMute = () => {
      const muted = this.video.muted || this.video.volume === 0;
      this.muteBtn.innerHTML = muted ? '<i class="fa-solid fa-volume-xmark"></i>' : '<i class="fa-solid fa-volume-high"></i>';
    };

    this.bigPlay.addEventListener('click', () => this.toggle());
    this.playBtn.addEventListener('click', () => this.toggle());
    this.video.addEventListener('click', () => this.toggle());
    this.video.addEventListener('play', syncPlay);
    this.video.addEventListener('pause', syncPlay);
    this.video.addEventListener('ended', syncPlay);

    this.video.addEventListener('loadedmetadata', () => {
      this.dur.textContent = this.fmt(this.video.duration);
      this.errBox.hidden = true;
    });
    this.video.addEventListener('error', () => { this.errBox.hidden = false; });

    this.video.addEventListener('timeupdate', () => {
      if (!this.video.duration) return;
      this.seek.value = (this.video.currentTime / this.video.duration) * 100;
      this.cur.textContent = this.fmt(this.video.currentTime);
    });
    this.seek.addEventListener('input', () => {
      if (!this.video.duration) return;
      this.video.currentTime = (parseFloat(this.seek.value) / 100) * this.video.duration;
    });
    this.muteBtn.addEventListener('click', () => {
      this.video.muted = !this.video.muted;
      if (!this.video.muted && this.video.volume === 0) { this.video.volume = 0.8; this.vol.value = 0.8; }
      syncMute();
    });
    this.vol.addEventListener('input', () => {
      this.video.volume = parseFloat(this.vol.value);
      this.video.muted = this.video.volume === 0;
      syncMute();
    });
    this.fsBtn.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else if (this.shell.requestFullscreen) this.shell.requestFullscreen().catch(() => {});
      else if (this.video.webkitEnterFullscreen) this.video.webkitEnterFullscreen();
    });
    this.shell.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.key.toLowerCase() === 'k') { e.preventDefault(); this.toggle(); }
      else if (e.key.toLowerCase() === 'm') this.muteBtn.click();
      else if (e.key.toLowerCase() === 'f') this.fsBtn.click();
    });
  }
}

window.NostalgiaVideoPlayer = NostalgiaVideoPlayer;
