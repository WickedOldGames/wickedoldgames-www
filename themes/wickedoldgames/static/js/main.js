// Mobile nav toggle
const version = new URL(document.currentScript.src).search;

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
  }

  // Tagline carousel
  const slides = document.querySelectorAll('#tagline-carousel .tagline-slide');
  if (slides.length > 1) {
    let current = 0;
    setInterval(() => {
      slides[current].classList.remove('active');
      current = (current + 1) % slides.length;
      slides[current].classList.add('active');
    }, 5000);
  }

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxVideo = document.getElementById('lightbox-video');
  const lightboxModel = document.getElementById('lightbox-model');
  let viewer = null, chosen = null;

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active', 'model');
    if (lightboxImg) { lightboxImg.src = ''; lightboxImg.style.display = ''; }
    if (lightboxVideo) { lightboxVideo.src = ''; lightboxVideo.style.display = 'none'; }
    if (viewer) viewer.hide();
    if (chosen) chosen.focus({ preventScroll: true });
    chosen = null;
  }

  // Image lightbox (screenshots)
  if (lightbox) {
    document.querySelectorAll('.gallery-item[data-full]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        if (lightboxVideo) lightboxVideo.style.display = 'none';
        if (lightboxImg) { lightboxImg.style.display = ''; lightboxImg.src = item.dataset.full; }
        lightbox.classList.add('active');
      });
    });
    lightbox.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });
  }

  // Video lightbox: a trigger carries its embed URL in data-video
  document.querySelectorAll('[data-video]').forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      if (!lightbox || !lightboxVideo) return;
      if (lightboxImg) lightboxImg.style.display = 'none';
      lightboxVideo.src = trigger.dataset.video + '?autoplay=1';
      lightboxVideo.style.display = 'block';
      lightbox.classList.add('active');
    });
  });

  // Model lightbox: a trigger carries its .glb's address in data-model, its name in data-name and what
  // there is to say of it, if anything, in data-note. The viewer is
  // fetched for the first that is chosen
  document.querySelectorAll('[data-model]').forEach(trigger => {
    trigger.addEventListener('click', async () => {
      if (!lightbox || !lightboxModel) return;
      const status = lightboxModel.querySelector('.lightbox-model-status');
      lightboxModel.querySelector('.lightbox-model-name').textContent = trigger.dataset.name;
      lightboxModel.querySelector('.lightbox-model-note').textContent = trigger.dataset.note || '';
      lightbox.classList.add('active', 'model');
      lightbox.querySelector('.lightbox-close').focus();
      chosen = trigger;
      status.textContent = 'Loading';
      try {
        viewer = viewer || await import(`/js/viewer.js${version}`);
        if (!lightbox.classList.contains('active')) return;
        await viewer.show(lightboxModel.querySelector('canvas'), trigger.dataset.model, text => { status.textContent = text; });
      } catch (e) {
        console.error(e);
        status.textContent = 'This model could not be shown.';
      }
    });
  });
  if (lightboxModel) lightboxModel.addEventListener('click', e => e.stopPropagation());
});

// Quetoo's download counter: its releases alone, as Aces shares its repository and tags its own aces-v*
(async () => {
  const targets = document.querySelectorAll('.download-counter-count');
  if (!targets.length) return;
  try {
    let total = 0, page = 1, done = false;
    while (!done) {
      const res = await fetch(`https://api.github.com/repos/jdolan/quetoo/releases?per_page=100&page=${page}`);
      if (!res.ok) break;
      const releases = await res.json();
      if (!releases.length) { done = true; break; }
      for (const r of releases) {
        if (r.tag_name.startsWith('aces-')) continue;
        for (const a of r.assets) total += a.download_count;
      }
      if (releases.length < 100) done = true;
      else page++;
    }
    const formatted = total.toLocaleString();
    targets.forEach(el => el.textContent = formatted);
  } catch (_) { /* silently fail */ }
})();

// Before and after sliders
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-ab]').forEach(slider => {
    const clip = slider.querySelector('.ab-clip');
    const handle = slider.querySelector('.ab-handle');
    let dragging = false;

    function setPosition(x) {
      const rect = slider.getBoundingClientRect();
      let pct = Math.min(Math.max((x - rect.left) / rect.width, 0.02), 0.98);
      const pctPx = (pct * 100).toFixed(2);
      clip.style.clipPath = `inset(0 0 0 ${(pct * 100).toFixed(2)}%)`;
      handle.style.left = pctPx + '%';
    }

    slider.addEventListener('mousedown', e => {
      dragging = true;
      setPosition(e.clientX);
      e.preventDefault();
    });

    slider.addEventListener('touchstart', e => {
      dragging = true;
      setPosition(e.touches[0].clientX);
    }, { passive: true });

    window.addEventListener('mousemove', e => {
      if (dragging) setPosition(e.clientX);
    });

    window.addEventListener('touchmove', e => {
      if (dragging) setPosition(e.touches[0].clientX);
    }, { passive: true });

    window.addEventListener('mouseup', () => { dragging = false; });
    window.addEventListener('touchend', () => { dragging = false; });
  });
});

// The support panel: the button names what will be given, and an amount that is typed stands for those to choose
document.querySelectorAll('.support-panel').forEach(panel => {
  const other = panel.querySelector('.support-other input');
  const amounts = [...panel.querySelectorAll('input[type="radio"][name="amount"]')];
  const usual = amounts.find(a => a.checked);

  function update() {
    if (!other.value && !amounts.some(a => a.checked)) usual.checked = true;
    const amount = other.value || amounts.find(a => a.checked).value;
    const monthly = panel.elements.frequency.value === 'recurring';
    panel.querySelector('button').textContent = `Donate $${amount}${monthly ? ' a month' : ''}`;
  }

  panel.addEventListener('input', e => {
    if (e.target === other && other.value) amounts.forEach(a => { a.checked = false; });
    if (e.target.type === 'radio' && e.target.name === 'amount') other.value = '';
    other.name = other.value ? 'amount' : '';
    update();
  });
  update();
});

// A download that starts here leaves the page where it is, which asks for support then
const supportDialog = document.getElementById('support-dialog');
if (supportDialog) {
  document.querySelectorAll('a[href*="/releases/"][href*="/download/"]').forEach(link => {
    link.addEventListener('click', () => supportDialog.showModal());
  });
  supportDialog.addEventListener('click', e => { if (e.target === supportDialog) supportDialog.close(); });
}
