import { useState } from 'react';
import { formatPrice, stockStatus } from '../lib/stock.js';

export default function ShoeCard({ shoe, onAdjust, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const status = stockStatus(shoe);
  const details = [shoe.brand, shoe.color].filter(Boolean).join(' · ');
  const price = formatPrice(shoe.price);

  return (
    <article className="shoe-card" data-status={status.key}>
      <div className="card-head">
        <div className="card-title">
          <h3>{shoe.name}</h3>
          <p className="card-meta">{details || 'Sin marca ni color'}</p>
        </div>
        <span className="badge" data-status={status.key}>
          {status.label}
        </span>
      </div>

      <div className="card-chips">
        {shoe.size && <span className="chip-static">Talla {shoe.size}</span>}
        {price && <span className="chip-static">{price}</span>}
        <span className="chip-static">Aviso en {shoe.min_stock}</span>
      </div>

      <div className="card-foot">
        <div className="stepper">
          <button
            type="button"
            onClick={() => onAdjust(-1)}
            disabled={shoe.quantity === 0}
            aria-label={`Quitar un par de ${shoe.name}`}
          >
            −
          </button>
          <span className="qty">
            <strong>{shoe.quantity}</strong> {shoe.quantity === 1 ? 'par' : 'pares'}
          </span>
          <button
            type="button"
            onClick={() => onAdjust(1)}
            aria-label={`Agregar un par de ${shoe.name}`}
          >
            +
          </button>
        </div>

        <div className="card-actions">
          {confirming ? (
            <>
              <span className="confirm-text">¿Eliminar?</span>
              <button type="button" className="link-btn danger" onClick={onDelete}>
                Sí
              </button>
              <button type="button" className="link-btn" onClick={() => setConfirming(false)}>
                No
              </button>
            </>
          ) : (
            <>
              <button type="button" className="link-btn" onClick={onEdit}>
                Editar
              </button>
              <button type="button" className="link-btn danger" onClick={() => setConfirming(true)}>
                Eliminar
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
