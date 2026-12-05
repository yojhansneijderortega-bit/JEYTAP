import { useEffect, useState } from 'react';

const EMPTY = {
  name: '',
  brand: '',
  size: '',
  color: '',
  price: '',
  quantity: '0',
  min_stock: '1',
};

function toForm(shoe) {
  if (!shoe) return EMPTY;
  return {
    name: shoe.name ?? '',
    brand: shoe.brand ?? '',
    size: shoe.size ?? '',
    color: shoe.color ?? '',
    price: shoe.price === null || shoe.price === undefined ? '' : String(shoe.price),
    quantity: String(shoe.quantity ?? 0),
    min_stock: String(shoe.min_stock ?? 1),
  };
}

export default function ShoeFormModal({ shoe, onClose, onSave }) {
  const [form, setForm] = useState(() => toForm(shoe));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(toForm(shoe));
    setError('');
  }, [shoe]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setError('Escribe el nombre del zapato.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave({
        name: form.name,
        brand: form.brand,
        size: form.size,
        color: form.color,
        price: form.price === '' ? null : Number(form.price),
        quantity: Number(form.quantity),
        min_stock: Number(form.min_stock),
      });
    } catch (saveError) {
      setError(saveError.message);
      setSaving(false);
    }
  }

  return (
    <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="shoe-form-title">
        <div className="modal-head">
          <h2 id="shoe-form-title">{shoe?.id ? 'Editar zapato' : 'Agregar zapato'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form">
          <label className="field">
            <span>Nombre del zapato *</span>
            <input
              autoFocus
              type="text"
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
              placeholder="Ej. Tenis deportivos blancos"
              maxLength={120}
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span>Marca</span>
              <input
                type="text"
                value={form.brand}
                onChange={(event) => update('brand', event.target.value)}
                placeholder="Ej. Nike"
                maxLength={60}
              />
            </label>
            <label className="field">
              <span>Color</span>
              <input
                type="text"
                value={form.color}
                onChange={(event) => update('color', event.target.value)}
                placeholder="Ej. Negro"
                maxLength={40}
              />
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              <span>Talla</span>
              <input
                type="text"
                value={form.size}
                onChange={(event) => update('size', event.target.value)}
                placeholder="Ej. 38"
                maxLength={20}
              />
            </label>
            <label className="field">
              <span>Precio (COP)</span>
              <input
                type="number"
                min="0"
                step="100"
                value={form.price}
                onChange={(event) => update('price', event.target.value)}
                placeholder="120000"
              />
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              <span>Cantidad de pares</span>
              <input
                type="number"
                min="0"
                step="1"
                value={form.quantity}
                onChange={(event) => update('quantity', event.target.value)}
              />
            </label>
            <label className="field">
              <span>Avisar stock bajo desde</span>
              <input
                type="number"
                min="0"
                step="1"
                value={form.min_stock}
                onChange={(event) => update('min_stock', event.target.value)}
              />
            </label>
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
