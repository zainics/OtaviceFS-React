// ============================================================
// Module  : Attendance
// File    : src/modules/attendance/config.tsx
//
// Purpose :
// Konfigurasi field form modal dan mapping data untuk modul Attendance.
// ============================================================

import type { MasterFieldConfig } from "../../../types/master";
import { formatClockDisplay } from "../../../utils/datetime";
import type { Attendance, AttendanceFormValues } from "./types";

export const EMPTY_ATTENDANCE_FORM: AttendanceFormValues = {
  working_date: "",
  employee_id: "",
  shift_code: "",
  shift_begin: "",
  shift_end: "",
  check_in: "",
  check_out: "",
  ot_in: "",
  ot_out: "",
  attendance_type: "REGULAR",
  attendance_status: "PRESENT",
  descript: "",
};

export function mapAttendanceToForm(row: Attendance): AttendanceFormValues {
  const rec = row as unknown as Record<string, unknown>;
  const rawDate = String(rec.working_date ?? rec.WorkingDate ?? "").trim();
  const formattedDate =
    rawDate.length >= 10 && rawDate[4] === "-" && rawDate[7] === "-"
      ? rawDate.slice(0, 10)
      : rawDate;

  const rawShiftBegin = String(rec.shift_begin ?? rec.ShiftBegin ?? "").trim();
  const rawShiftEnd = String(rec.shift_end ?? rec.ShiftEnd ?? "").trim();
  const rawCheckIn = String(rec.check_in ?? rec.CheckIn ?? "").trim();
  const rawCheckOut = String(rec.check_out ?? rec.CheckOut ?? "").trim();
  const rawOtIn = String(rec.ot_in ?? rec.OtIn ?? "").trim();
  const rawOtOut = String(rec.ot_out ?? rec.OtOut ?? "").trim();

  return {
    working_date: formattedDate,
    employee_id: String(rec.employee_id ?? rec.EmployeeID ?? ""),
    shift_code: String(rec.shift_code ?? rec.ShiftCode ?? ""),
    shift_begin: formatClockDisplay(rawShiftBegin, ""),
    shift_end: formatClockDisplay(rawShiftEnd, ""),
    check_in: formatClockDisplay(rawCheckIn, ""),
    check_out: formatClockDisplay(rawCheckOut, ""),
    ot_in: formatClockDisplay(rawOtIn, ""),
    ot_out: formatClockDisplay(rawOtOut, ""),
    attendance_type: String(
      rec.attendance_type ??
        rec.AttendanceType ??
        rec.attendane_type ??
        rec.AttendaneType ??
        "REGULAR"
    ),
    attendance_status: String(
      rec.attendance_status ?? rec.AttendanceStatus ?? "PRESENT"
    ),
    descript: String(rec.descript ?? rec.Descript ?? ""),
  };
}

export function buildAttendanceFormFields(): MasterFieldConfig<AttendanceFormValues>[] {
  return [
    {
      name: "working_date",
      label: "Tanggal Kerja",
      type: "date",
      colClassName: "col-md-6",
      required: true,
    },
    {
      name: "employee_id",
      label: "ID Karyawan",
      type: "number",
      colClassName: "col-md-6",
      required: true,
      placeholder: "Masukkan ID Karyawan",
    },
    {
      name: "shift_code",
      label: "Kode Shift",
      type: "text",
      colClassName: "col-md-6",
      required: true,
      placeholder: "Contoh: SHIFT-1",
    },
    {
      name: "attendance_status",
      label: "Kode Status Kehadiran",
      type: "text",
      colClassName: "col-md-6",
      required: true,
      placeholder: "Contoh: PRESENT / LATE / LEAVE",
    },
    {
      name: "attendance_type",
      label: "Tipe Kehadiran",
      type: "text",
      colClassName: "col-md-6",
      required: true,
      placeholder: "Contoh: REGULAR / WFH / FIELD",
    },
    {
      name: "check_in",
      label: "Jam Masuk",
      type: "text",
      colClassName: "col-md-6",
      placeholder: "Contoh: 08:00",
    },
    {
      name: "check_out",
      label: "Jam Pulang",
      type: "text",
      colClassName: "col-md-6",
      placeholder: "Contoh: 17:00",
    },
    {
      name: "shift_begin",
      label: "Jam Mulai Shift",
      type: "text",
      colClassName: "col-md-6",
      placeholder: "Contoh: 08:00",
    },
    {
      name: "shift_end",
      label: "Jam Selesai Shift",
      type: "text",
      colClassName: "col-md-6",
      placeholder: "Contoh: 17:00",
    },
    {
      name: "ot_in",
      label: "Lembur Masuk",
      type: "text",
      colClassName: "col-md-6",
      placeholder: "Contoh: 17:00",
    },
    {
      name: "ot_out",
      label: "Lembur Pulang",
      type: "text",
      colClassName: "col-md-6",
      placeholder: "Contoh: 20:00",
    },
    {
      name: "descript",
      label: "Keterangan",
      type: "textarea",
      colClassName: "col-md-12",
      rows: 3,
      placeholder: "Catatan kehadiran (opsional)",
    },
  ];
}

export const ATTENDANCE_FORM_FIELDS: MasterFieldConfig<AttendanceFormValues>[] =
  buildAttendanceFormFields();
