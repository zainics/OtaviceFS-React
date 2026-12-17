// ============================================================
// Module  : Attendance
// File    : src/modules/attendance/types.ts
//
// Purpose :
// Definisi tipe data entitas Attendance dan nilai form Create/Edit.
// ============================================================

export interface Attendance {
  id: number | string;
  working_date?: string;
  employee_id?: number | string;
  employee_code?: string;
  employee_name?: string;
  division_name?: string;
  project_name?: string;
  shift_code?: string;
  shift_name?: string;
  shift_begin?: string;
  shift_end?: string;
  check_in?: string;
  check_out?: string;
  ot_in?: string;
  ot_out?: string;
  attendance_type?: string;
  attendane_type?: string;
  attendance_status?: string;
  attendance_status_name?: string;
  descript?: string;
  created_at?: string;
  updated_at?: string;
}


export interface AttendanceFormValues extends Record<string, unknown> {
  working_date: string;
  employee_id: string;
  shift_code: string;
  shift_begin: string;
  shift_end: string;
  check_in: string;
  check_out: string;
  ot_in: string;
  ot_out: string;
  attendance_type: string;
  attendance_status: string;
  descript: string;
}
