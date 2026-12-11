/** Home page: intro, featured projects and a short "about" block. */
import {
  loadSite, loadProjectIndex, renderChrome, paragraphs, esc, metaLine, projectAsset, projectUrl, showError,
} from '../lib.js';

const FEATURED_FALLBACK_COUNT = 4;

/**
 * One featured project per row: image and a short text side by side.
 * The image alternates sides (odd rows left, even rows right) via CSS.
 */
function featureRow(p, index) {
  const url = projectUrl(p.slug);
  const number = String(index + 1).padStart(2, '0');
  const media = p.cover
    ? `<img src="${esc(projectAsset(p.slug, p.cover))}" alt="${esc(p.title)}" loading="${index === 0 ? 'eager' : 'lazy'}">`
    : '';
  return `
    <article class="feature">
      <a class="feature-media" href="${url}" tabindex="-1" aria-hidden="true">${media}</a>
      <div class="feature-text">
        <p class="label"><span class="feature-number">${number}</span>${metaLine([p.category, p.year])}</p>
        <h3 class="feature-title"><a href="${url}">${esc(p.title)}</a></h3>
        ${p.location ? `<p class="feature-location">${esc(p.location)}</p>` : ''}
        ${p.summary ? `<p class="feature-summary">${esc(p.summary)}</p>` : ''}
        <a class="text-link" href="${url}">Skoða verkefni →</a>
      </div>
    </article>`;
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
  document.querySelector('[data-featured]').innerHTML = featured.length
    ? featured.map(featureRow).join('')
    : '<p class="empty">Engin verkefni hafa verið skráð enn.</p>';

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
