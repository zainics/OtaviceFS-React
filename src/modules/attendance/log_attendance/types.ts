// ============================================================
// Module  : Log Attendance (Log Kehadiran)
// File    : src/modules/attendance/log_attendance/types.ts
//
// Purpose :
// Definisi tipe data entitas LogAttendance dan nilai form
// untuk modul Log Kehadiran.
// ============================================================

export interface LogAttendance {
  id: number;
  device_sn?: string | null;
  scan_date: string;
  verify?: number | null;
  scan_status?: number | null;
  work_code?: string | null;
  scan_photo?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface LogAttendanceFormValues {
  device_sn: string;
  scan_date: string;
  verify: string;
  scan_status: string;
  work_code: string;
  scan_photo: string;
  [key: string]: unknown;
}
