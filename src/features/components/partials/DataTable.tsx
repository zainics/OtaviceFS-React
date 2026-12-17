// ============================================================
// Module  : Partials Widget
// File    : src/features/components/partials/DataTable.tsx
//
// Purpose :
// Widget tabel data generik dengan checkbox baris, sorting
// kolom, render kustom, dan aksi baris (tanpa tombol Delete
// per baris karena dipusatkan di toolbar More Action).
// ============================================================

import type { ReactNode } from "react";
import type { MasterColumnConfig } from "../../../types/master";

export interface RowActionItem<TRow> {
  key: string;
  icon: string;
  title: string;
  variantClass?: string;
  onClick: (row: TRow) => void;
}

interface DataTableProps<TRow extends { id: string | number }> {
  columns: MasterColumnConfig<TRow>[];
  rows: TRow[];
  sort: string;
  order: "asc" | "desc";
  loading?: boolean;
  emptyText?: string;
  selectable?: boolean;
  selectedIds?: Array<string | number>;
  extraRowActions?: (row: TRow) => RowActionItem<TRow>[] | ReactNode;
  onToggleSelectRow?: (id: string | number) => void;
  onToggleSelectAll?: (checked: boolean) => void;
  onSort: (field?: string) => void;
  onEdit: (row: TRow) => void;
}

export function DataTable<TRow extends { id: string | number }>({
  columns,
  rows,
  sort,
  order,
  loading = false,
  emptyText = "Tidak ada data yang ditampilkan.",
  selectable = true,
  selectedIds = [],
  extraRowActions,
  onToggleSelectRow,
  onToggleSelectAll,
  onSort,
  onEdit,
}: DataTableProps<TRow>) {
  const allSelected =
    selectable && rows.length > 0 && rows.every((r) => selectedIds.includes(r.id));
  const totalColSpan = columns.length + (selectable ? 2 : 1);

  return (
    <div className="ovs-table-wrap table-responsive w-100">
      <table className="ovs-table table table-hover align-middle mb-0 w-100">
        <thead className="ovs-table__head table-light">
          <tr>
            {selectable && (
              <th className="ovs-table__th ovs-table__th--checkbox" style={{ width: "42px" }}>
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={allSelected}
                  disabled={rows.length === 0 || loading}
                  onChange={(e) => onToggleSelectAll?.(e.target.checked)}
                  aria-label="Pilih semua baris"
                />
              </th>
            )}

            {columns.map((col) => {
              const isSorted = Boolean(col.sortField && sort === col.sortField);
              const alignClass =
                col.align === "center"
                  ? "text-center"
                  : col.align === "end"
                    ? "text-end"
                    : "text-start";

              return (
                <th
                  key={col.key}
                  className={`ovs-table__th small fw-semibold ${alignClass} ${
                    col.sortField ? "ovs-table__th--sortable" : ""
                  }`}
                  style={{
                    width: col.width,
                    cursor: col.sortField ? "pointer" : "default",
                    whiteSpace: "nowrap",
                  }}
                  onClick={() => onSort(col.sortField)}
                >
                  <span>{col.label}</span>
                  {col.sortField && (
                    <i
                      className={`bi ms-1 ovs-table__sort-icon ${
                        isSorted
                          ? order === "asc"
                            ? "bi-caret-up-fill text-primary"
                            : "bi-caret-down-fill text-primary"
                          : "bi-arrow-down-up text-muted opacity-50"
                      }`}
                    />
                  )}
                </th>
              );
            })}

            <th className="ovs-table__th ovs-table__th--actions small fw-semibold text-end" style={{ width: "96px" }}>
              Aksi
            </th>
          </tr>
        </thead>

        <tbody className="ovs-table__body">
          {loading ? (
            <tr className="ovs-table__row ovs-table__row--loading">
              <td colSpan={totalColSpan} className="text-center py-4 text-muted small">
                <span className="spinner-border spinner-border-sm me-2" />
                Memuat data...
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr className="ovs-table__row ovs-table__row--empty">
              <td colSpan={totalColSpan} className="text-center py-4 text-muted small">
                {emptyText}
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const isChecked = selectedIds.includes(row.id);
              const resolvedExtra = extraRowActions ? extraRowActions(row) : null;

              return (
                <tr
                  key={row.id}
                  className={`ovs-table__row ${isChecked ? "ovs-table__row--selected table-active" : ""}`}
                >
                  {selectable && (
                    <td className="ovs-table__cell ovs-table__cell--checkbox">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={isChecked}
                        onChange={() => onToggleSelectRow?.(row.id)}
                        aria-label={`Pilih baris ${row.id}`}
                      />
                    </td>
                  )}

                  {columns.map((col) => {
                    const alignClass =
                      col.align === "center"
                        ? "text-center"
                        : col.align === "end"
                          ? "text-end"
                          : "text-start";
                    return (
                      <td
                        key={col.key}
                        className={`ovs-table__cell small ${alignClass}`}
                        style={{ width: col.width }}
                      >
                        {col.render(row)}
                      </td>
                    );
                  })}

                  <td className="ovs-table__cell ovs-table__actions text-end" style={{ whiteSpace: "nowrap" }}>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm ovs-table__btn-edit"
                      onClick={() => onEdit(row)}
                      title="Edit"
                    >
                      <i className="bi bi-pencil-square" />
                    </button>

                    {Array.isArray(resolvedExtra)
                      ? resolvedExtra.map((act) => (
                          <button
                            key={act.key}
                            type="button"
                            className={`btn btn-sm ms-1 ${act.variantClass || "btn-outline-secondary"}`}
                            onClick={() => act.onClick(row)}
                            title={act.title}
                          >
                            <i className={`bi ${act.icon}`} />
                          </button>
                        ))
                      : resolvedExtra}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;