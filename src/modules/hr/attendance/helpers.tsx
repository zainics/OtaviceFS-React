// ============================================================
// Module  : Attendance
// File    : src/modules/attendance/helpers.tsx
//
// Purpose :
// Definisi kolom tabel untuk modul Attendance.
// ============================================================

import type { MasterColumnConfig } from "../../../types/master";
import { formatClockDisplay, formatDateDisplay } from "../../../utils/datetime";
import type { Attendance } from "./types";

function renderClockCell(rawVal: unknown) {
  const formatted = formatClockDisplay(
    rawVal as string | Date | null | undefined,
    ""
  );
  return formatted ? (
    <span>{formatted}</span>
  ) : (
    <span className="text-muted">—</span>
  );
}

export const ATTENDANCE_COLUMNS: MasterColumnConfig<Attendance>[] = [
  {
    key: "employee_name",
    label: "Karyawan",
    sortField: "employee_name",
    render: (row) => {
      const nameVal = String(
        row.employee_name || row.employee_code || row.employee_id || "-"
      ).trim();
      return <span className="otv-cell-primary">{nameVal || "-"}</span>;
    },
  },
  {
    key: "working_date",
    label: "Tanggal",
    sortField: "working_date",
    render: (row) => {
      const dateVal = formatDateDisplay(row.working_date, "");
      return dateVal ? (
        <span>{dateVal}</span>
      ) : (
        <span className="text-muted">—</span>
      );
    },
  },
  {
    key: "shift_code",
    label: "Shift",
    sortField: "shift_code",
    render: (row) => {
      const shiftLabel = String(row.shift_name || row.shift_code || "").trim();
      const beginVal = formatClockDisplay(row.shift_begin, "");
      const endVal = formatClockDisplay(row.shift_end, "");

      let timeRange = "";
      if (beginVal && endVal) {
        timeRange = `${beginVal} - ${endVal}`;
      } else if (beginVal || endVal) {
        timeRange = beginVal || endVal;
      }

      if (shiftLabel && timeRange) {
        return <span>{`${shiftLabel} (${timeRange})`}</span>;
      }
      const fallbackVal = shiftLabel || timeRange;
      return fallbackVal ? (
        <span>{fallbackVal}</span>
      ) : (
        <span className="text-muted">—</span>
      );
    },
  },
  {
    key: "check_in",
    label: "Check In",
    sortField: "check_in",
    render: (row) => renderClockCell(row.check_in),
  },
  {
    key: "check_out",
    label: "Check Out",
    sortField: "check_out",
    render: (row) => renderClockCell(row.check_out),
  },
  {
    key: "ot_in",
    label: "OT In",
    sortField: "ot_in",
    render: (row) => renderClockCell(row.ot_in),
  },
  {
    key: "ot_out",
    label: "OT Out",
    sortField: "ot_out",
    render: (row) => renderClockCell(row.ot_out),
  },
  {
    key: "attendance_status",
    label: "Status",
    sortField: "attendance_status",
    render: (row) => {
      const codeVal = String(row.attendance_status ?? "").trim();
      const nameVal = String(row.attendance_status_name ?? "").trim();

      if (codeVal && nameVal) {
        return <span>{`${codeVal} - ${nameVal}`}</span>;
      }
      const fallbackVal = codeVal || nameVal;
      return fallbackVal ? (
        <span>{fallbackVal}</span>
      ) : (
        <span className="text-muted">—</span>
      );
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
