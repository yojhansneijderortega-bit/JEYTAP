import { defineConfig } from 'vite';

/**
 * La vista previa del sandbox llega por el proxy público (Host: <puerto>-<sandbox>.<dominio>)
 * y por el origen público https://3000-<sufijo>. Ambos cambian entre sandboxes, así que se
 * extienden las listas de hosts permitidos sólo cuando BASE44_PREVIEW_MODE === '1'.
 */
const previewMode = process.env.BASE44_PREVIEW_MODE === '1';
const sandboxDomain = process.env.BASE44_SANDBOX_HOST_DOMAIN;
const publicSuffix = process.env.BASE44_PUBLIC_HOST_SUFFIX;

const previewHosts = [
  sandboxDomain ? `.${sandboxDomain}` : null,
  publicSuffix ? `3000-${publicSuffix}` : null,
].filter(Boolean);

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: previewMode && previewHosts.length ? previewHosts : [],
    // El proxy sirve la página por https en el puerto 443; sin esto el websocket de HMR
    // intentaría wss://<host>:3000 y se quedaría colgado.
    hmr: previewMode ? { protocol: 'wss', clientPort: 443 } : undefined,
  },
  build: {
    target: 'es2020',
    cssCodeSplit: false,
  },
});
