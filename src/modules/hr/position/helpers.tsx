// ============================================================
// Module  : Position
// File    : src/modules/hr/position/helpers.tsx
//
// Purpose :
// Kumpulan konstanta aksi massal dan definisi kolom tabel
// untuk modul Position.
// ============================================================

import type { MasterBulkAction, MasterColumnConfig } from "../../../types/master";
import type { Position } from "./types";

export const POSITION_BULK_ACTIONS: MasterBulkAction[] = [
  {
    key: "delete",
    label: "Delete",
    variant: "danger",
    confirmMessage: "Hapus data jabatan terpilih?",
  },
];

export const POSITION_COLUMNS: MasterColumnConfig<Position>[] = [
  {
    key: "position_name",
    label: "Nama Jabatan",
    sortField: "position_name",
    render: (row) => {
      const nameVal = String(row.position_name || row.name || "-").trim();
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