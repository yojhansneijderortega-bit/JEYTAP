import { waLink } from '../lib/whatsapp.js';

/**
 * Formulario de solicitud: compone el mensaje y abre WhatsApp con todo precargado.
 */
export function initContactForm() {
  const form = document.getElementById('contact-form');
  const note = document.getElementById('form-note');
  if (!form) return;

  // Mensajes de validación en español (el navegador usa su propio idioma por defecto).
  const validation = {
    nombre: 'Cuéntanos tu nombre para poder responderte.',
    mensaje: 'Describe brevemente qué necesitas.',
  };

  form.querySelectorAll('[required]').forEach((field) => {
    field.addEventListener('invalid', () => {
      field.setCustomValidity(validation[field.name] || 'Completa este campo.');
    });
    field.addEventListener('input', () => field.setCustomValidity(''));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const nombre = String(data.get('nombre') || '').trim();
    const negocio = String(data.get('negocio') || '').trim();
    const mensaje = String(data.get('mensaje') || '').trim();

    const text = [
      `Hola JEYTAP, soy ${nombre}.`,
      negocio ? `Negocio: ${negocio}.` : '',
      mensaje,
    ]
      .filter(Boolean)
      .join(' ');

    window.open(waLink(text), '_blank', 'noopener');

    if (note) {
      note.textContent = 'Abrimos WhatsApp con tu mensaje listo. Si no se abrió, usa el botón verde.';
    }

    form.reset();
  });
}
