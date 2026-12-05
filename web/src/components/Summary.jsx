import { stockStatus } from '../lib/stock.js';

export default function Summary({ shoes }) {
  const pairs = shoes.reduce((total, shoe) => total + shoe.quantity, 0);
  const low = shoes.filter((shoe) => stockStatus(shoe).key === 'low').length;
  const out = shoes.filter((shoe) => stockStatus(shoe).key === 'out').length;

  const tiles = [
    { label: 'Pares en total', value: pairs, tone: 'neutral' },
    { label: 'Modelos registrados', value: shoes.length, tone: 'neutral' },
    { label: 'Con stock bajo', value: low, tone: 'low' },
    { label: 'Agotados', value: out, tone: 'out' },
  ];

  return (
    <section className="summary" aria-label="Resumen del inventario">
      {tiles.map((tile) => (
        <div className="tile" data-tone={tile.tone} key={tile.label}>
          <span className="tile-value">{tile.value}</span>
          <span className="tile-label">{tile.label}</span>
        </div>
      ))}
    </section>
  );
}
