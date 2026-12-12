/** Home page: intro, featured projects and a short "about" block. */
import {
  loadSite, loadProjectIndex, renderChrome, paragraphs, esc, metaLine, projectAsset, projectUrl, showError,
} from '../lib.js';

const FEATURED_FALLBACK_COUNT = 4;

const PIN_ICON = '<svg class="pin" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="none" stroke="currentColor"/><circle cx="6" cy="6" r="1.6" fill="currentColor"/></svg>';

/**
 * One featured project per row.
 * Desktop: image 4/6 of the screen width, alternating left/right, text beside it.
 * Mobile: image bleeding off the right edge with a small place label and title
 * below (CSS decides which text parts show at each size).
 */
function featureRow(p, index) {
  const url = projectUrl(p.slug);
  const number = String(index + 1).padStart(2, '0');
  const media = p.cover
    ? `<img src="${esc(projectAsset(p.slug, p.cover))}" alt="${esc(p.title)}" loading="${index === 0 ? 'eager' : 'lazy'}">`
    : '';
  return `
    <article class="feature reveal">
      <a class="feature-media" href="${url}" tabindex="-1" aria-hidden="true">${media}</a>
      <div class="feature-text">
        ${p.location ? `<p class="feature-place">${PIN_ICON}${esc(p.location)}</p>` : ''}
        <p class="label feature-meta"><span class="feature-number">${number}</span>${metaLine([p.category, p.year])}</p>
        <h3 class="feature-title"><a href="${url}">${esc(p.title)}</a></h3>
        ${p.location ? `<p class="feature-location">${esc(p.location)}</p>` : ''}
        ${p.summary ? `<p class="feature-summary">${esc(p.summary)}</p>` : ''}
        <a class="text-link feature-link" href="${url}">Skoða verkefni →</a>
      </div>
    </article>`;
}

/** Full-screen opening image: the first featured project, with place and title over it. */
function renderHomeHero(el, p) {
  if (!el || !p?.cover) return false;
  el.innerHTML = `
    <a class="home-hero-link" href="${projectUrl(p.slug)}">
      <img src="${esc(projectAsset(p.slug, p.cover))}" alt="${esc(p.title)}" fetchpriority="high">
      <span class="home-hero-caption wrap">
        ${p.location ? `<span class="home-hero-place">${PIN_ICON}${esc(p.location)}</span>` : ''}
        <span class="home-hero-title">${esc(p.title)}</span>
        <span class="home-hero-rule" aria-hidden="true"></span>
      </span>
    </a>`;
  el.hidden = false;
  return true;
}

/** Expose the viewport width without the scrollbar to CSS (used by full-bleed rows). */
function trackPageWidth() {
  const update = () => document.documentElement.style.setProperty('--page-w', `${document.documentElement.clientWidth}px`);
  update();
  window.addEventListener('resize', update, { passive: true });
}

/** Fade rows in as they scroll into view (skipped when reduced motion is preferred). */
function revealOnScroll(root) {
  const items = root.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  items.forEach((el) => observer.observe(el));
}

async function main() {
  const [site, projects] = await Promise.all([loadSite(), loadProjectIndex()]);
  renderChrome(site, 'home');

  document.querySelector('[data-hero]').innerHTML = `
    <p class="label">${esc(site.role)}${site.location ? ` · ${esc(site.location)}` : ''}</p>
    <h1>${esc(site.tagline)}</h1>
    ${site.intro ? `<p class="lede">${esc(site.intro)}</p>` : ''}`;

  let featured = projects.filter((p) => p.featured);
  if (!featured.length) featured = projects.slice(0, FEATURED_FALLBACK_COUNT);

  // The first featured project opens the page full screen; it is not repeated
  // in the list below unless it is the only one.
  const heroShown = renderHomeHero(document.querySelector('[data-home-hero]'), featured[0]);
  if (heroShown && featured.length > 1) featured = featured.slice(1);

  const featuredEl = document.querySelector('[data-featured]');
  featuredEl.innerHTML = featured.length
    ? featured.map(featureRow).join('')
    : '<p class="empty">Engin verkefni hafa verið skráð enn.</p>';
  trackPageWidth();
  revealOnScroll(featuredEl);

  const about = document.querySelector('[data-about]');
  if (site.about) {
    about.innerHTML = `
      <h2 class="label">Um mig</h2>
      <div class="prose">
        ${paragraphs(site.about)}
        <p><a class="text-link" href="ferilskra.html">Skoða ferilskrá →</a></p>
      </div>`;
  } else {
    about.remove();
  }
}

main().catch((err) => showError(document.querySelector('main'), err));
