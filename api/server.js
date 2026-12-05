import express from 'express';
import { pool, initDb } from './db.js';

const app = express();
const port = Number(process.env.PORT) || 8000;

app.use(express.json());

const COLUMNS = 'id, name, brand, size, color, price, quantity, min_stock, created_at, updated_at';

function serialize(row) {
  return {
    ...row,
    price: row.price === null ? null : Number(row.price),
    quantity: Number(row.quantity),
    min_stock: Number(row.min_stock),
  };
}

function text(value, max) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

function wholeNumber(value, field, { min = 0, fallback = null } = {}) {
  if (value === undefined || value === null || value === '') return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min) {
    throw new Error(`${field} debe ser un número entero mayor o igual a ${min}.`);
  }
  return parsed;
}

function money(value) {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error('El precio debe ser un número mayor o igual a 0.');
  }
  return Math.round(parsed * 100) / 100;
}

function parseShoe(body, { partial = false } = {}) {
  const data = {};

  if (!partial || body.name !== undefined) {
    const name = text(body.name, 120);
    if (!name) throw new Error('El nombre del zapato es obligatorio.');
    data.name = name;
  }

  if (!partial || body.brand !== undefined) data.brand = text(body.brand, 60);
  if (!partial || body.size !== undefined) data.size = text(body.size, 20);
  if (!partial || body.color !== undefined) data.color = text(body.color, 40);
  if (!partial || body.price !== undefined) data.price = money(body.price);
  if (!partial || body.quantity !== undefined) {
    data.quantity = wholeNumber(body.quantity, 'La cantidad', { fallback: 0 });
  }
  if (!partial || body.min_stock !== undefined) {
    data.min_stock = wholeNumber(body.min_stock, 'El aviso de stock bajo', { fallback: 1 });
  }

  return data;
}

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  } catch {
    res.status(503).json({ ok: false });
  }
});

app.get('/api/shoes', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT ${COLUMNS} FROM shoes ORDER BY (quantity > 0) ASC, name ASC`,
    );
    res.json(rows.map(serialize));
  } catch (error) {
    next(error);
  }
});

app.post('/api/shoes', async (req, res, next) => {
  let data;
  try {
    data = parseShoe(req.body ?? {});
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO shoes (name, brand, size, color, price, quantity, min_stock)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING ${COLUMNS}`,
      [data.name, data.brand, data.size, data.color, data.price, data.quantity, data.min_stock],
    );
    res.status(201).json(serialize(rows[0]));
  } catch (error) {
    next(error);
  }
});

app.patch('/api/shoes/:id', async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Identificador inválido.' });

  let data;
  try {
    data = parseShoe(req.body ?? {}, { partial: true });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }

  const fields = Object.keys(data);
  if (fields.length === 0) return res.status(400).json({ error: 'No hay cambios para guardar.' });

  const assignments = fields.map((field, index) => `${field} = $${index + 1}`);
  assignments.push('updated_at = now()');

  try {
    const { rows } = await pool.query(
      `UPDATE shoes SET ${assignments.join(', ')} WHERE id = $${fields.length + 1} RETURNING ${COLUMNS}`,
      [...fields.map((field) => data[field]), id],
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Ese zapato ya no existe.' });
    res.json(serialize(rows[0]));
  } catch (error) {
    next(error);
  }
});

app.delete('/api/shoes/:id', async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Identificador inválido.' });

  try {
    const { rowCount } = await pool.query('DELETE FROM shoes WHERE id = $1', [id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Ese zapato ya no existe.' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'No se pudo completar la operación.' });
});

initDb()
  .then(() => {
    app.listen(port, '0.0.0.0', () => {
      console.log(`API de inventario escuchando en el puerto ${port}`);
    });
  })
  .catch((error) => {
    console.error('No se pudo preparar la base de datos:', error);
    process.exit(1);
  });
