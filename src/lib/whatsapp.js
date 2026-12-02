import { site } from '../config.js';

/** Construye un enlace de WhatsApp con mensaje precargado. */
export function waLink(message = site.messages.default) {
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(message)}`;
}

/** Convierte cada [data-wa] del documento en un enlace real a WhatsApp. */
export function hydrateWhatsAppLinks(root = document) {
  const links = [...root.querySelectorAll('[data-wa]')];

  links.forEach((el) => {
    const message = el.dataset.waMessage || site.messages.default;
    el.setAttribute('href', waLink(message));
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener noreferrer');
  });

  return links.length;
}
