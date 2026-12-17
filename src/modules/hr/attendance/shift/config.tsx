// ============================================================
// Module  : Shift (Jadwal Kerja)
// File    : src/modules/attendance/shift/config.tsx
//
// Purpose :
// Konfigurasi field form modal dan mapping data untuk
// modul Jadwal Kerja.
// ============================================================

import type { MasterFieldConfig } from "../../../../types/master";
import { formatClockDisplay } from "../../../../utils/datetime";
import type { Shift, ShiftFormValues } from "./types";

export const EMPTY_SHIFT_FORM: ShiftFormValues = {
  shift_code: "",
  shift_name: "",
  shift_begin: "07:00",
  shift_end: "15:00",
  tolerance_in: "0",
  tolerance_out: "0",
  ot_in: "",
  ot_out: "",
};

export function mapShiftToForm(row: Shift): ShiftFormValues {
  return {
    shift_code: row.shift_code ?? "",
    shift_name: row.shift_name ?? "",
    shift_begin: formatClockDisplay(row.shift_begin, "07:00"),
    shift_end: formatClockDisplay(row.shift_end, "15:00"),
    tolerance_in: String(row.tolerance_in ?? 0),
    tolerance_out: String(row.tolerance_out ?? 0),
    ot_in: row.ot_in ? formatClockDisplay(row.ot_in, "") : "",
    ot_out: row.ot_out ? formatClockDisplay(row.ot_out, "") : "",
  };
}

export function buildShiftFormFields(): MasterFieldConfig<ShiftFormValues>[] {
  return [
    {
      name: "shift_code",
      label: "Kode Shift",
      type: "text",
      required: true,
      placeholder: "Contoh: SHIFT 1",
    },
    {
      name: "shift_name",
      label: "Nama Shift",
      type: "text",
      required: true,
      placeholder: "Contoh: SHIFT 1",
    },
    {
      name: "shift_begin",
      label: "Jam Masuk",
      type: "text",
      required: true,
      placeholder: "HH:mm (contoh: 07:00)",
    },
    {
      name: "shift_end",
      label: "Jam Pulang",
      type: "text",
      required: true,
      placeholder: "HH:mm (contoh: 15:00)",
    },
    {
      name: "tolerance_in",
      label: "Toleransi Masuk (Menit)",
      type: "number",
      placeholder: "0",
    },
    {
      name: "tolerance_out",
      label: "Toleransi Pulang (Menit)",
      type: "number",
      placeholder: "0",
    },
    {
      name: "ot_in",
      label: "OT In",
      type: "text",
      placeholder: "HH:mm (opsional)",
    },
    {
      name: "ot_out",
      label: "OT Out",
      type: "text",
      placeholder: "HH:mm (opsional)",
    },
  ];
}
