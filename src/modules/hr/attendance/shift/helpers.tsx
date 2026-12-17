// ============================================================
// Module  : Shift (Jadwal Kerja)
// File    : src/modules/attendance/shift/helpers.tsx
//
// Purpose :
// Konfigurasi kolom tabel dan helper tampilan jam untuk
// modul Jadwal Kerja.
// ============================================================

import type { MasterColumnConfig } from "../../../../types/master";
import { formatClockDisplay } from "../../../../utils/datetime";
import type { Shift } from "./types";

function renderClock(raw?: string | null) {
  const val = formatClockDisplay(raw, "");
  return val ? <span>{val}</span> : <span className="text-muted">—</span>;
}

export const SHIFT_COLUMNS: MasterColumnConfig<Shift>[] = [
  {
    key: "shift_code",
    label: "Kode Shift",
    sortField: "shift_code",
    render: (row) => (
      <span className="otv-cell-primary">{row.shift_code || "—"}</span>
    ),
  },
  {
    key: "shift_name",
    label: "Nama Shift",
    sortField: "shift_name",
    render: (row) =>
      row.shift_name ? (
        <span>{row.shift_name}</span>
      ) : (
        <span className="text-muted">—</span>
      ),
  },
  {
    key: "shift_begin",
    label: "Jam Masuk",
    sortField: "shift_begin",
    render: (row) => renderClock(row.shift_begin),
  },
  {
    key: "shift_end",
    label: "Jam Pulang",
    sortField: "shift_end",
    render: (row) => renderClock(row.shift_end),
  },
  {
    key: "tolerance_in",
    label: "Tol. Masuk",
    sortField: "tolerance_in",
    render: (row) => <span>{row.tolerance_in ?? 0} mnt</span>,
  },
  {
    key: "tolerance_out",
    label: "Tol. Pulang",
    sortField: "tolerance_out",
    render: (row) => <span>{row.tolerance_out ?? 0} mnt</span>,
  },
  {
    key: "ot_in",
    label: "OT In",
    render: (row) => renderClock(row.ot_in),
  },
  {
    key: "ot_out",
    label: "OT Out",
    render: (row) => renderClock(row.ot_out),
  },
];
