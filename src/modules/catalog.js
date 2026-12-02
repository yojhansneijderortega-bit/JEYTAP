import gsap from 'gsap';
import { products } from '../data/products.js';
import { waLink } from '../lib/whatsapp.js';

// Ritmo asimétrico: cada tarjeta respira distinto.
const RATIOS = ['4 / 3', '4 / 5', '3 / 4', '4 / 5', '4 / 3', '3 / 4', '3 / 4', '4 / 3', '4 / 5'];

const cardTemplate = (product, index) => `
  <article class="card" data-material="${product.material}" data-reveal>
    <div class="card__visual card__visual--${product.material}" style="--ratio: ${RATIOS[index % RATIOS.length]}">
      <div class="card__surface" aria-hidden="true">
        <div class="card__qr" data-qr data-qr-value="${product.qrUrl}" data-qr-size="160"></div>
        <span class="card__sku mono">${product.sku}</span>
      </div>
      <span class="card__scan" aria-hidden="true"></span>
      <span class="card__xray mono" aria-hidden="true">› destino activo</span>
      ${product.badge ? `<span class="card__badge mono">${product.badge}</span>` : ''}
    </div>
    <div class="card__body">
      <div class="card__meta">
        <span class="mono">${product.sku}</span>
        <span class="card__material mono">${product.materialLabel}</span>
      </div>
      <h3 class="card__title">${product.name}</h3>
      <p class="card__desc">${product.description}</p>
      <div class="card__foot">
        <span class="card__price"><small>Desde</small>${product.price}</span>
        <a
          class="btn btn--ghost btn--xs"
          href="${waLink(`Hola JEYTAP, quiero cotizar la placa ${product.name} (${product.sku}).`)}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Solicitar ${product.name} por WhatsApp"
        >Solicitar</a>
      </div>
    </div>
  </article>
`;

/** Renderiza el catálogo y conecta los filtros por material. */
export function initCatalog() {
  const grid = document.getElementById('catalog-grid');
  if (!grid) return;

  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  const counter = document.getElementById('catalog-count');

  grid.innerHTML = products.map(cardTemplate).join('');
  const cards = [...grid.querySelectorAll('.card')];

  const setFilter = (filter, { animate = false } = {}) => {
    let visible = 0;

    cards.forEach((card) => {
      const match = filter === 'todos' || card.dataset.material === filter;
      card.hidden = !match;
      if (match) visible += 1;
    });

    filterButtons.forEach((button) => {
      const active = button.dataset.filter === filter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    if (counter) counter.textContent = `${visible} / ${products.length} piezas`;
    if (grid.scrollWidth > grid.clientWidth) grid.scrollLeft = 0;

    if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const shown = cards.filter((card) => !card.hidden);
    gsap.fromTo(
      shown,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.05, overwrite: true },
    );
  };

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => setFilter(button.dataset.filter, { animate: true }));
  });

  setFilter('todos');
}
