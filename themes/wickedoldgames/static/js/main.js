// Mobile nav toggle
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

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    if (lightboxImg) { lightboxImg.src = ''; lightboxImg.style.display = ''; }
    if (lightboxVideo) { lightboxVideo.src = ''; lightboxVideo.style.display = 'none'; }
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

// A download link asks for support first. The ask is easy to dismiss, and whatever way it closes, the download goes on.
const supportDialog = document.getElementById('support-dialog');
if (supportDialog) {
  const proceed = document.getElementById('support-continue');
  const leaves = document.getElementById('support-leaves');
  document.querySelectorAll('.download-grid a.btn').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      proceed.href = link.href;
      leaves.textContent = link.href.includes('/download/') ? 'the download' : 'GitHub';
      supportDialog.showModal();
    });
  });
  supportDialog.addEventListener('click', e => { if (e.target === supportDialog) supportDialog.close(); });
  supportDialog.addEventListener('close', () => { window.location.href = proceed.href; });
  proceed.addEventListener('click', e => { e.preventDefault(); supportDialog.close(); });
}

// Aces shares a repository with Quetoo, whose release is the "latest", so its downloads cannot say "latest". A link that
// names an asset goes to that asset of the newest Aces release, once GitHub says which that is. Until then, or if
// GitHub does not answer, it goes to the releases page that the link names.
const assetLinks = document.querySelectorAll('a[data-asset]');
if (assetLinks.length) {
  fetch('https://api.github.com/repos/jdolan/quetoo/releases?per_page=30')
    .then(response => response.json())
    .then(releases => {
      const release = releases.find(r => r.tag_name.startsWith('aces-v'));
      assetLinks.forEach(link => {
        const asset = release && release.assets.find(a => a.name === link.dataset.asset);
        if (asset) link.href = asset.browser_download_url;
      });
    })
    .catch(() => {});
}
