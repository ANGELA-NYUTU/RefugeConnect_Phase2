function Pagination({ meta, onPageChange }) {
  if (!meta || meta.total_pages <= 1) return null;

  return (
    <div className="pagination">
      <button
        type="button"
        className="btn btn-outline"
        onClick={() => onPageChange(meta.page - 1)}
        disabled={!meta.has_prev}
      >
        ← Prev
      </button>
      <span className="pagination-status">
        Page {meta.page} of {meta.total_pages} · {meta.total_items} total
      </span>
      <button
        type="button"
        className="btn btn-outline"
        onClick={() => onPageChange(meta.page + 1)}
        disabled={!meta.has_next}
      >
        Next →
      </button>
    </div>
  );
}

export default Pagination;
