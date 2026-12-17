// ============================================================
// Module  : Division
// File    : src/modules/division/helpers.tsx
//
// Purpose :
// Kumpulan konstanta aksi massal dan definisi kolom tabel
// untuk modul Division.
// ============================================================

import type { MasterBulkAction, MasterColumnConfig } from "../../../types/master";
import type { Division } from "./types";

export const DIVISION_BULK_ACTIONS: MasterBulkAction[] = [
  {
    key: "delete",
    label: "Delete",
    variant: "danger",
    confirmMessage: "Hapus data divisi terpilih?",
  },
];

export const DIVISION_COLUMNS: MasterColumnConfig<Division>[] = [
  {
    key: "division_name",
    label: "Nama Divisi",
    sortField: "division_name",
    render: (row) => {
      const nameVal = String(row.division_name || row.name || "-").trim();
      return <span className="otv-cell-primary">{nameVal || "-"}</span>;
    },
  },
  {
    key: "descript",
    label: "Keterangan",
    sortField: "descript",
    render: (row) => {
      const descVal = String(row.descript ?? "").trim();
      return descVal ? (
        <span>{descVal}</span>
      ) : (
        <span className="text-muted">—</span>
      );
    },
  },
];