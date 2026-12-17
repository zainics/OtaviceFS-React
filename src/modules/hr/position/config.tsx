// ============================================================
// Module  : Position
// File    : src/modules/hr/position/config.tsx
//
// Purpose :
// Konfigurasi field form modal dan mapping data untuk modul Position.
// ============================================================

import type { MasterFieldConfig } from "../../../types/master";
import type { Position, PositionFormValues } from "./types";

export const EMPTY_POSITION_FORM: PositionFormValues = {
  position_name: "",
  descript: "",
};

export function mapPositionToForm(row: Position): PositionFormValues {
  const rec = row as unknown as Record<string, unknown>;
  return {
    position_name: String(
      rec.position_name ?? rec.PositionName ?? rec.name ?? ""
    ),
    descript: String(rec.descript ?? rec.Descript ?? ""),
  };
}

export function buildPositionFormFields(): MasterFieldConfig<PositionFormValues>[] {
  return [
    {
      name: "position_name",
      label: "Nama Jabatan",
      type: "text",
      colClassName: "col-md-12",
      rows: 1,
      required: true,
      placeholder: "Contoh: Staff",
    },
    {
      name: "descript",
      label: "Keterangan",
      type: "textarea",
      colClassName: "col-md-12",
      rows: 3,
      placeholder: "Masukkan keterangan jabatan (opsional)",
    },
  ];
}

export const POSITION_FORM_FIELDS: MasterFieldConfig<PositionFormValues>[] =
  buildPositionFormFields();