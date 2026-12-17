// ============================================================
// Module  : Partials Widget
// File    : src/features/components/partials/CardList.tsx
//
// Purpose :
// Widget daftar kartu (grid card view) untuk menampilkan
// data dalam format kartu terstruktur.
// ============================================================

import type { ReactNode } from "react";

interface CardListProps<TRow extends { id: string | number }> {
  rows: TRow[];
  loading?: boolean;
  emptyText?: string;
  colClassName?: string;
  renderCard: (row: TRow) => ReactNode;
}

export function CardList<TRow extends { id: string | number }>({
  rows,
  loading = false,
  emptyText = "Tidak ada data yang ditampilkan.",
  colClassName = "col-md-6 col-xl-3",
  renderCard,
}: CardListProps<TRow>) {
  if (loading) {
    return (
      <div className="ovs-card-list ovs-card-list--loading text-center py-4 text-muted small">
        <span className="spinner-border spinner-border-sm me-2" />
        Memuat data...
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="ovs-card-list ovs-card-list--empty text-center py-4 text-muted small">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="ovs-card-list row g-3 p-3">
      {rows.map((row) => (
        <div key={row.id} className={`ovs-card-item ${colClassName}`}>
          <div className="ovs-card-item__inner card h-100 border shadow-sm">
            {renderCard(row)}
          </div>
        </div>
      ))}
    </div>
  );
}

export default CardList;