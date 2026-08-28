export default function WishlistFilters({
  draft,
  onDraftChange,
  onApply,
  onReset,
  filtersOpen,
  onToggleFiltersOpen,
  onExpandAll,
  onCollapseAll,
}) {
  return (
    <div className="wishlist-controls">
      <div className="control-buttons">
        <button onClick={onExpandAll}>expand all</button>
        <button onClick={onCollapseAll}>collapse all</button>
        <button onClick={onToggleFiltersOpen}>filters</button>
      </div>

      <div className={`filters-controls ${filtersOpen ? "open" : ""}`}>
        <div className="filter-row">
          <select
            value={draft.type}
            onChange={(e) => onDraftChange("type", e.target.value)}
          >
            <option value="all-types">all categories</option>
            <option value="album">album pcs</option>
            <option value="benefit">benefits</option>
          </select>

          <select
            value={draft.priority}
            onChange={(e) => onDraftChange("priority", e.target.value)}
          >
            <option value="show-all">any priority</option>
            <option value="1">priority only</option>
            <option value="0">non-priority only</option>
          </select>

          <select
            value={draft.owned}
            onChange={(e) => onDraftChange("owned", e.target.value)}
          >
            <option value="show-all">show all</option>
            <option value="y">owned</option>
            <option value="n">not owned</option>
          </select>
        </div>

        <div className="button-row">
          <button id="apply-filters" onClick={onApply}>
            apply filters
          </button>
          <button onClick={onReset}>reset</button>
        </div>
      </div>
    </div>
  );
}
