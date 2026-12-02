/**
 * Visibilidad del botón flotante de WhatsApp: aparece al salir del hero.
 */
export function initWaWidget() {
  const widget = document.getElementById('wa-widget');
  if (!widget) return;

  const sync = () => {
    widget.classList.toggle('is-visible', window.scrollY > 220);
  };

  sync();
  window.addEventListener('scroll', sync, { passive: true });
}
