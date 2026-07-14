const header = document.querySelector('.site-header');
const progressBar = document.querySelector('.scroll-progress span');
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('#site-nav');
const navLinks = [...document.querySelectorAll('#site-nav a')];
const trackedSections = [...document.querySelectorAll('#index, #profile, #planning, #communication, #visual')];
const revealItems = document.querySelectorAll('.reveal');
const lightbox = document.querySelector('#lightbox');
const lightboxImage = document.querySelector('#lightbox-image');
const lightboxCaption = document.querySelector('#lightbox-caption');
const lightboxClose = document.querySelector('.lightbox-close');
const portfolioVideo = document.querySelector('#portfolio-video');
const videoChoices = document.querySelectorAll('.video-choice');

function updateScrollUI() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = `${Math.min(100, progress)}%`;
  header.classList.toggle('scrolled', window.scrollY > 18);
  updateActiveNav();
}

function updateActiveNav() {
  const marker = window.innerHeight * 0.32;
  let current = null;
  trackedSections.forEach((section) => {
    if (section.getBoundingClientRect().top <= marker) current = section.id;
  });
  navLinks.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
}

window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

menuToggle.addEventListener('click', () => {
  const open = !siteNav.classList.contains('open');
  siteNav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.textContent = open ? '×' : '≡';
  menuToggle.title = open ? '关闭导航' : '打开导航';
  document.body.classList.toggle('menu-open', open);
});

function getLayoutTop(element) {
  let top = 0;
  let current = element;
  while (current) {
    top += current.offsetTop;
    current = current.offsetParent;
  }
  return top;
}

function getNavigationTop(target) {
  return target.getBoundingClientRect().top + window.scrollY;
}

navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const selector = link.getAttribute('href');
    const target = selector ? document.querySelector(selector) : null;
    if (target) {
      event.preventDefault();
      siteNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.textContent = '≡';
      menuToggle.title = '打开导航';
      document.body.classList.remove('menu-open');
      const headerOffset = header.getBoundingClientRect().height;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const compactNavigation = window.matchMedia('(max-width: 820px)').matches;
      requestAnimationFrame(() => {
        const navigationTop = Math.max(0, getNavigationTop(target) - headerOffset);
        window.scrollTo({
          top: navigationTop,
          behavior: reduceMotion || compactNavigation ? 'auto' : 'smooth',
        });
      });
      history.pushState(null, '', selector);
    }
    if (!target) {
      siteNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.textContent = '≡';
      menuToggle.title = '打开导航';
      document.body.classList.remove('menu-open');
    }
  });
});

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

  revealItems.forEach((item) => revealObserver.observe(item));

} else {
  revealItems.forEach((item) => item.classList.add('in-view'));
}

document.querySelectorAll('.rail-controls button').forEach((button) => {
  button.addEventListener('click', () => {
    const wrapper = button.closest('.post-rail-wrap, .wechat-gallery-wrap');
    const rail = wrapper?.querySelector('.media-rail');
    if (!rail) return;
    const direction = Number(button.dataset.scroll || 1);
    const card = rail.querySelector('.longshot-card');
    const distance = card ? card.getBoundingClientRect().width + 17 : 320;
    rail.scrollBy({ left: direction * distance, behavior: 'smooth' });
  });
});

function setupLongshotMotion(windowElement) {
  let paused = false;
  let visible = false;
  let direction = 1;
  let frame = null;

  const tick = () => {
    if (visible && !paused && windowElement.scrollHeight > windowElement.clientHeight) {
      windowElement.scrollTop += 0.35 * direction;
      const atBottom = windowElement.scrollTop + windowElement.clientHeight >= windowElement.scrollHeight - 2;
      const atTop = windowElement.scrollTop <= 1;
      if (atBottom) direction = -1;
      if (atTop) direction = 1;
    }
    frame = requestAnimationFrame(tick);
  };

  const motionObserver = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
  }, { threshold: 0.35 });
  motionObserver.observe(windowElement);

  windowElement.addEventListener('pointerenter', () => { paused = true; });
  windowElement.addEventListener('pointerleave', () => { paused = false; });
  windowElement.addEventListener('focusin', () => { paused = true; });
  windowElement.addEventListener('wheel', () => { paused = true; }, { passive: true });
  windowElement.addEventListener('touchstart', () => { paused = true; }, { passive: true });
  frame = requestAnimationFrame(tick);

  window.addEventListener('pagehide', () => cancelAnimationFrame(frame), { once: true });
}

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  document.querySelectorAll('.longshot-window, .ppt-window').forEach(setupLongshotMotion);
}

function openLightbox(trigger) {
  const image = trigger.querySelector('img');
  const caption = trigger.querySelector('figcaption')?.textContent?.trim() || image?.alt || '作品预览';
  lightboxImage.src = trigger.dataset.full || image?.src || '';
  lightboxImage.alt = image?.alt || caption;
  lightboxCaption.textContent = caption;
  lightbox.showModal();
  document.body.classList.add('dialog-open');
}

document.querySelectorAll('.open-lightbox').forEach((trigger) => {
  trigger.addEventListener('click', () => openLightbox(trigger));
  trigger.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openLightbox(trigger);
    }
  });
});

function closeLightbox() {
  if (lightbox.open) lightbox.close();
  document.body.classList.remove('dialog-open');
}

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});
lightbox.addEventListener('close', () => document.body.classList.remove('dialog-open'));

videoChoices.forEach((choice) => {
  choice.addEventListener('click', async () => {
    const wasPlaying = !portfolioVideo.paused;
    videoChoices.forEach((item) => item.classList.toggle('active', item === choice));
    portfolioVideo.pause();
    portfolioVideo.poster = choice.dataset.poster;
    portfolioVideo.src = choice.dataset.video;
    portfolioVideo.load();
    if (wasPlaying) {
      try {
        await portfolioVideo.play();
      } catch {
        // Browsers may require a second user action before resuming playback.
      }
    }
  });
});
