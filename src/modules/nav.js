/**
 * Cabecera fija, menú móvil a pantalla completa y enlace activo.
 */
const MENU_TRANSITION = 660;

export function initNav() {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('mobile-menu');
  if (!header || !toggle || !menu) return;

  let closeTimer;
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  function open() {
    clearTimeout(closeTimer);
    menu.hidden = false;
    document.body.classList.add('is-locked');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Cerrar menú');
    requestAnimationFrame(() => menu.classList.add('is-open'));
    menu.querySelector('a')?.focus({ preventScroll: true });
  }

  function close({ restoreFocus = false } = {}) {
    menu.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menú');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      menu.hidden = true;
    }, MENU_TRANSITION);
    if (restoreFocus) toggle.focus({ preventScroll: true });
  }

  toggle.addEventListener('click', () => (isOpen() ? close({ restoreFocus: true }) : open()));

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => close());
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) close({ restoreFocus: true });
  });

  const desktop = window.matchMedia('(min-width: 961px)');
  desktop.addEventListener('change', (event) => {
    if (event.matches && isOpen()) close();
  });

  // Fondo de la cabecera al hacer scroll
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Enlace activo según la sección visible
  const links = [...document.querySelectorAll('.nav__link')];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );

    sections.forEach((section) => observer.observe(section));
  }
}
