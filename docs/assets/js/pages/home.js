/** Home page: intro, featured projects and a short "about" block. */
import { loadSite, loadProjectIndex, renderChrome, projectCard, paragraphs, esc, showError } from '../lib.js';

const FEATURED_FALLBACK_COUNT = 4;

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
    ? featured.map(projectCard).join('')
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
