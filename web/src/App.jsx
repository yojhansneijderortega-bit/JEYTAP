import { useEffect, useMemo, useState } from 'react';
import Summary from './components/Summary.jsx';
import Toolbar from './components/Toolbar.jsx';
import ShoeCard from './components/ShoeCard.jsx';
import ShoeFormModal from './components/ShoeFormModal.jsx';
import { listShoes, createShoe, updateShoe, deleteShoe } from './lib/api.js';
import { stockStatus } from './lib/stock.js';

const FILTERS = {
  all: () => true,
  in: (shoe) => stockStatus(shoe).key === 'in',
  low: (shoe) => stockStatus(shoe).key === 'low',
  out: (shoe) => stockStatus(shoe).key === 'out',
};

export default function App() {
  const [shoes, setShoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [modalShoe, setModalShoe] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function load() {
    try {
      setLoading(true);
      setError('');
      setShoes(await listShoes());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const visibleShoes = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return shoes.filter((shoe) => {
      if (!FILTERS[filter](shoe)) return false;
      if (!needle) return true;
      return [shoe.name, shoe.brand, shoe.color, shoe.size]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(needle));
    });
  }, [shoes, query, filter]);

  async function adjustQuantity(shoe, delta) {
    const quantity = Math.max(0, shoe.quantity + delta);
    if (quantity === shoe.quantity) return;

    setShoes((prev) => prev.map((item) => (item.id === shoe.id ? { ...item, quantity } : item)));
    try {
      const updated = await updateShoe(shoe.id, { quantity });
      setShoes((prev) => prev.map((item) => (item.id === shoe.id ? updated : item)));
    } catch (adjustError) {
      setShoes((prev) => prev.map((item) => (item.id === shoe.id ? shoe : item)));
      setError(adjustError.message);
    }
  }

  async function handleSave(payload) {
    if (modalShoe?.id) {
      const updated = await updateShoe(modalShoe.id, payload);
      setShoes((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } else {
      const created = await createShoe(payload);
      setShoes((prev) => [created, ...prev]);
    }
    setModalOpen(false);
    setModalShoe(null);
  }

  async function handleDelete(shoe) {
    try {
      await deleteShoe(shoe.id);
      setShoes((prev) => prev.filter((item) => item.id !== shoe.id));
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  function openCreate() {
    setModalShoe(null);
    setModalOpen(true);
  }

  function openEdit(shoe) {
    setModalShoe(shoe);
    setModalOpen(true);
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">👟</span>
            <div>
              <h1>Inventario de Zapatos</h1>
              <p>Revisa de un vistazo qué tienes y qué se acabó</p>
            </div>
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            + Agregar zapato
          </button>
        </div>
      </header>

      <main className="page">
        <Summary shoes={shoes} />

        <Toolbar
          query={query}
          onQueryChange={setQuery}
          filter={filter}
          onFilterChange={setFilter}
          counts={{
            all: shoes.length,
            in: shoes.filter(FILTERS.in).length,
            low: shoes.filter(FILTERS.low).length,
            out: shoes.filter(FILTERS.out).length,
          }}
        />

        {error && (
          <div className="alert" role="alert">
            <span>{error}</span>
            <button type="button" className="alert-close" onClick={() => setError('')} aria-label="Cerrar aviso">
              ×
            </button>
          </div>
        )}

        {loading ? (
          <p className="state">Cargando inventario…</p>
        ) : visibleShoes.length === 0 ? (
          <div className="empty">
            <span className="empty-icon" aria-hidden="true">📦</span>
            {shoes.length === 0 ? (
              <>
                <h2>Tu inventario está vacío</h2>
                <p>Agrega el primer zapato para empezar a controlar cuántos pares te quedan.</p>
                <button type="button" className="btn btn-primary" onClick={openCreate}>
                  + Agregar zapato
                </button>
              </>
            ) : (
              <>
                <h2>No hay zapatos con ese filtro</h2>
                <p>Prueba con otro nombre o cambia el filtro de stock.</p>
              </>
            )}
          </div>
        ) : (
          <div className="grid">
            {visibleShoes.map((shoe) => (
              <ShoeCard
                key={shoe.id}
                shoe={shoe}
                onAdjust={(delta) => adjustQuantity(shoe, delta)}
                onEdit={() => openEdit(shoe)}
                onDelete={() => handleDelete(shoe)}
              />
            ))}
          </div>
        )}
      </main>

      {modalOpen && (
        <ShoeFormModal
          shoe={modalShoe}
          onClose={() => {
            setModalOpen(false);
            setModalShoe(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
