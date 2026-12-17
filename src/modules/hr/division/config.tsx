// ============================================================
// Module  : Division
// File    : src/modules/division/config.tsx
//
// Purpose :
// Konfigurasi field form modal dan mapping data untuk modul Division.
// ============================================================

import type { MasterFieldConfig } from "../../../types/master";
import type { Division, DivisionFormValues } from "./types";

export const EMPTY_DIVISION_FORM: DivisionFormValues = {
  division_name: "",
  descript: "",
};

export function mapDivisionToForm(row: Division): DivisionFormValues {
  const rec = row as unknown as Record<string, unknown>;
  return {
    division_name: String(
      rec.division_name ?? rec.DivisionName ?? rec.name ?? ""
    ),
    descript: String(rec.descript ?? rec.Descript ?? ""),
  };
}

export function buildDivisionFormFields(): MasterFieldConfig<DivisionFormValues>[] {
  return [
    {
      name: "division_name",
      label: "Nama Divisi",
      type: "text",
      colClassName: "col-md-12",
      rows: 1,
      required: true,
      placeholder: "Contoh: Engineering",
    },
    {
      name: "descript",
      label: "Keterangan",
      type: "textarea",
      colClassName: "col-md-12",
      rows: 3,
      placeholder: "Masukkan keterangan divisi (opsional)",
    },
  ];
}

export const DIVISION_FORM_FIELDS: MasterFieldConfig<DivisionFormValues>[] =
  buildDivisionFormFields();