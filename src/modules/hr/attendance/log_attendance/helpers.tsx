// ============================================================
// Module  : Log Attendance (Log Kehadiran)
// File    : src/modules/attendance/log_attendance/helpers.tsx
//
// Purpose :
// Konfigurasi kolom tabel dan helper tampilan baris untuk
// modul Log Kehadiran.
// ============================================================

import type { MasterColumnConfig } from "../../../../types/master";
import { SCAN_STATUS_LABELS, VERIFY_LABELS } from "./config";
import type { LogAttendance } from "./types";

export const LOG_ATTENDANCE_COLUMNS: MasterColumnConfig<LogAttendance>[] = [
  {
    key: "scan_date",
    label: "Waktu Scan",
    sortField: "scan_date",
    render: (row) => (
      <span className="otv-cell-primary">{row.scan_date || "—"}</span>
    ),
  },
  {
    key: "device_sn",
    label: "Device SN",
    sortField: "device_sn",
    render: (row) =>
      row.device_sn ? (
        <span>{row.device_sn}</span>
      ) : (
        <span className="text-muted">—</span>
      ),
  },
  {
    key: "verify",
    label: "Verifikasi",
    sortField: "verify",
    render: (row) => {
      if (row.verify === null || row.verify === undefined) {
        return <span className="text-muted">—</span>;
      }
      const label = VERIFY_LABELS[row.verify];
      return (
        <span>{label ? `${row.verify} - ${label}` : String(row.verify)}</span>
      );
    },
  },
  {
    key: "scan_status",
    label: "Status Scan",
    sortField: "scan_status",
    render: (row) => {
      if (row.scan_status === null || row.scan_status === undefined) {
        return <span className="text-muted">—</span>;
      }
      const label = SCAN_STATUS_LABELS[row.scan_status];
      return (
        <span>
          {label ? `${row.scan_status} - ${label}` : String(row.scan_status)}
        </span>
      );
    },
  },
  {
    key: "work_code",
    label: "Work Code",
    render: (row) =>
      row.work_code ? (
        <span>{row.work_code}</span>
      ) : (
        <span className="text-muted">—</span>
      ),
  },
];
