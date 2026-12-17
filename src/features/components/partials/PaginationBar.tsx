// ============================================================
// Module  : Partials Widget
// File    : src/features/components/partials/PaginationBar.tsx
//
// Purpose :
// Widget footer paginasi untuk menampilkan ringkasan baris
// dan navigasi halaman.
// ============================================================

interface PaginationBarProps {
  page: number;
  limit: number;
  totalRows: number;
  loading?: boolean;
  onPageChange: (nextPage: number) => void;
}

export function PaginationBar({
  page,
  limit,
  totalRows,
  loading = false,
  onPageChange,
}: PaginationBarProps) {
  const safeLimit = Math.max(1, limit);
  const totalPages = Math.max(1, Math.ceil(totalRows / safeLimit));
  const fromRow = totalRows === 0 ? 0 : (page - 1) * safeLimit + 1;
  const toRow = Math.min(totalRows, page * safeLimit);

  return (
    <div className="ovs-pagination card-footer bg-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-2">
      <div className="ovs-pagination__info small text-muted">
        Menampilkan {fromRow}–{toRow} dari {totalRows} data
      </div>

      <div className="ovs-pagination__controls btn-group btn-group-sm">
        <button
          type="button"
          className="btn btn-outline-secondary ovs-pagination__btn"
          disabled={page <= 1 || loading}
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          <i className="bi bi-chevron-left" />
        </button>
        <button type="button" className="btn btn-light border disabled ovs-pagination__status">
          Hal {page} / {totalPages}
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary ovs-pagination__btn"
          disabled={page >= totalPages || loading}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        >
          <i className="bi bi-chevron-right" />
        </button>
      </div>
    </div>
  );
}

export default PaginationBar;