// ============================================================
// Module  : Shift (Jadwal Kerja)
// File    : src/modules/attendance/shift/types.ts
//
// Purpose :
// Definisi tipe data entitas Shift dan nilai form
// untuk modul Jadwal Kerja.
// ============================================================

export interface Shift {
  id: number;
  shift_code: string;
  shift_name: string;
  shift_begin: string;
  shift_end: string;
  tolerance_in: number;
  tolerance_out: number;
  ot_in?: string | null;
  ot_out?: string | null;
}

export interface ShiftFormValues {
  shift_code: string;
  shift_name: string;
  shift_begin: string;
  shift_end: string;
  tolerance_in: string;
  tolerance_out: string;
  ot_in: string;
  ot_out: string;
  [key: string]: unknown;
}
