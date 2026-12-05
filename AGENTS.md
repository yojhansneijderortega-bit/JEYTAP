# Inventario de Zapatos

App de control de inventario para una zapatería: registra zapatos, ajusta cuántos pares
quedan y muestra de un vistazo qué está en stock, con stock bajo o agotado.

## Cómo se ejecuta aquí

Todo corre con Docker Compose (`docker-compose.base44.yml`):

| Servicio | Qué es | Puerto |
| --- | --- | --- |
| `web` | Vite + React (dev server con HMR) | host `3000` → contenedor `5173` |
| `api` | Express + `pg` (`node --watch`) | interno `8000` |
| `db` | PostgreSQL 16 | interno `5432` |

El navegador habla solo con el puerto 3000: Vite reenvía `/api/*` al servicio `api`
(proxy configurado en `web/vite.config.js`), así que no hay problemas de CORS ni de cookies.

```bash
docker compose --project-name app --project-directory "$BASE44_PROJECT_ROOT" \
  -f docker-compose.base44.yml up -d --build
```

## Detalles no obvios

- Las dependencias de Node se instalan al arrancar cada contenedor (`npm install` en el
  `command`) sobre volúmenes nombrados (`api_node_modules`, `web_node_modules`). Si cambian
  `package.json`, basta reiniciar el servicio; no hace falta reconstruir la imagen.
- La tabla `shoes` se crea sola al arrancar la API (`CREATE TABLE IF NOT EXISTS` en
  `api/db.js`), así que no hay migraciones ni seed que ejecutar.
- Los datos persisten en el volumen `db_data`. Borrarlo elimina el inventario.
- El estado del stock se calcula en el cliente (`web/src/lib/stock.js`): `0` = agotado,
  `<= min_stock` = stock bajo, resto = en stock. `min_stock` es el "aviso de stock bajo"
  por zapato.
- El preview del editor entra por `https://3000-<sufijo>` y Vite rechaza hosts
  desconocidos con 403. `web/vite.config.js` añade ese host a `server.allowedHosts`
  **solo** cuando `BASE44_PREVIEW_MODE === '1'`, usando `BASE44_PUBLIC_HOST_SUFFIX` y
  `BASE44_SANDBOX_HOST_DOMAIN` (que llegan por variables de Compose). Sin la bandera
  (o con otro valor) `allowedHosts` queda en su valor por defecto.
- El borrado se confirma dentro de la tarjeta ("¿Eliminar? Sí / No"), no con
  `window.confirm`, porque los diálogos nativos se bloquean dentro del iframe del editor.

## Cómo verificar

```bash
curl -s http://localhost:3000/api/shoes          # lista del inventario
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/
```
