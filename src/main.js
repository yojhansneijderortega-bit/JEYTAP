import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/jetbrains-mono/400.css';

import './styles/main.css';

import { hydrateQrs } from './lib/qr.js';
import { hydrateWhatsAppLinks } from './lib/whatsapp.js';
import { initCatalog } from './modules/catalog.js';
import { initContactForm } from './modules/contact.js';
import { initHero } from './modules/hero.js';
import { initNav } from './modules/nav.js';
import { initReveals } from './modules/reveal.js';
import { initWaWidget } from './modules/widget.js';

document.documentElement.classList.add('js');

const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());

hydrateWhatsAppLinks();
initCatalog();
hydrateQrs();
initNav();
initWaWidget();
initContactForm();
initHero();
initReveals();
