const FILTERS = [
  { key: 'all', label: 'Todos' },
  { key: 'in', label: 'En stock' },
  { key: 'low', label: 'Stock bajo' },
  { key: 'out', label: 'Agotados' },
];

export default function Toolbar({ query, onQueryChange, filter, onFilterChange, counts }) {
  return (
    <section className="toolbar" aria-label="Buscar y filtrar">
      <div className="search">
        <span className="search-icon" aria-hidden="true">⌕</span>
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Buscar por nombre, marca, color o talla"
          aria-label="Buscar zapatos"
        />
      </div>

      <div className="filters" role="group" aria-label="Filtrar por disponibilidad">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            className="chip"
            aria-pressed={filter === item.key}
            data-active={filter === item.key}
            onClick={() => onFilterChange(item.key)}
          >
            {item.label}
            <span className="chip-count">{counts[item.key]}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
