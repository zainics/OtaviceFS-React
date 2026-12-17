// ============================================================
// Module  : Log Attendance (Log Kehadiran)
// File    : src/modules/attendance/log_attendance/config.tsx
//
// Purpose :
// Konfigurasi field form modal, label kode verifikasi & status
// scan, serta mapping data untuk modul Log Kehadiran.
// ============================================================

import type { MasterFieldConfig } from "../../../../types/master";
import type { LogAttendance, LogAttendanceFormValues } from "./types";

export const VERIFY_LABELS: Record<number, string> = {
  1: "Sidik Jari",
  2: "Password",
  3: "Kartu",
  4: "Wajah",
  6: "Vein",
  7: "QR",
};

export const SCAN_STATUS_LABELS: Record<number, string> = {
  0: "Scan Masuk",
  1: "Scan Keluar",
  2: "Istirahat Masuk",
  3: "Istirahat Keluar",
  4: "Lembur Masuk",
  5: "Lembur Keluar",
};

export const EMPTY_LOG_ATTENDANCE_FORM: LogAttendanceFormValues = {
  device_sn: "",
  scan_date: "",
  verify: "",
  scan_status: "",
  work_code: "",
  scan_photo: "",
};

export function mapLogAttendanceToForm(
  row: LogAttendance
): LogAttendanceFormValues {
  return {
    device_sn: row.device_sn ?? "",
    scan_date: row.scan_date ?? "",
    verify:
      row.verify !== null && row.verify !== undefined ? String(row.verify) : "",
    scan_status:
      row.scan_status !== null && row.scan_status !== undefined
        ? String(row.scan_status)
        : "",
    work_code: row.work_code ?? "",
    scan_photo: row.scan_photo ?? "",
  };
}

export function buildLogAttendanceFormFields(): MasterFieldConfig<LogAttendanceFormValues>[] {
  return [
    {
      name: "device_sn",
      label: "Device SN",
      type: "text",
      placeholder: "Contoh: SN123456789",
    },
    {
      name: "scan_date",
      label: "Waktu Scan",
      type: "text",
      required: true,
      placeholder: "YYYY-MM-DD HH:mm:ss",
    },
    {
      name: "verify",
      label: "Metode Verifikasi",
      type: "select",
      options: [
        { value: "1", label: "1 - Sidik Jari" },
        { value: "2", label: "2 - Password" },
        { value: "3", label: "3 - Kartu" },
        { value: "4", label: "4 - Wajah" },
        { value: "6", label: "6 - Vein" },
        { value: "7", label: "7 - QR" },
      ],
    },
    {
      name: "scan_status",
      label: "Status Scan",
      type: "select",
      options: [
        { value: "0", label: "0 - Scan Masuk" },
        { value: "1", label: "1 - Scan Keluar" },
        { value: "2", label: "2 - Istirahat Masuk" },
        { value: "3", label: "3 - Istirahat Keluar" },
        { value: "4", label: "4 - Lembur Masuk" },
        { value: "5", label: "5 - Lembur Keluar" },
      ],
    },
    {
      name: "work_code",
      label: "Work Code",
      type: "text",
      placeholder: "Kode pekerjaan (opsional)",
    },
    {
      name: "scan_photo",
      label: "Scan Photo",
      type: "text",
      placeholder: "URL / path foto scan (opsional)",
    },
  ];
}
