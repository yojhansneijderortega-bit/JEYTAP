import QRCode from 'qrcode';
import { site } from '../config.js';

const cache = new Map();

/** Genera (y memoriza) el SVG de un código QR escaneable. */
export async function qrSvg(value, { color = '#00DF81', size = 256 } = {}) {
  const key = `${value}|${color}|${size}`;
  if (cache.has(key)) return cache.get(key);

  const svg = await QRCode.toString(value, {
    type: 'svg',
    margin: 0,
    width: size,
    errorCorrectionLevel: 'M',
    color: { dark: color, light: '#00000000' },
  });

  cache.set(key, svg);
  return svg;
}

/** Rellena cada [data-qr] del documento con su código. */
export async function hydrateQrs(root = document) {
  const nodes = [...root.querySelectorAll('[data-qr]')];

  await Promise.all(
    nodes.map(async (node) => {
      const value = node.dataset.qrValue || site.demoUrl;
      const size = Number(node.dataset.qrSize) || 220;
      try {
        node.innerHTML = await qrSvg(value, { size });
      } catch {
        node.dataset.qrError = 'true';
      }
    }),
  );

  return nodes.length;
}
