// ============================================================
// Module  : Shift (Jadwal Kerja)
// File    : src/modules/attendance/shift/index.ts
//
// Purpose :
// Definisi modul Shift yang mendaftarkan konfigurasi
// master CRUD dan service API ke registry aplikasi.
// ============================================================

import type { AppModuleDefinition } from "../../../../types/module";
import {
  buildShiftFormFields,
  EMPTY_SHIFT_FORM,
  mapShiftToForm,
} from "./config";
import { SHIFT_COLUMNS } from "./helpers";
import {
  createShift,
  deleteShift,
  fetchShifts,
  updateShift,
} from "./service";
import type { Shift, ShiftFormValues } from "./types";

export { SHIFT_COLUMNS };

export const shiftModule: AppModuleDefinition<Shift, ShiftFormValues> = {
  key: "hr.shift",
  groupKey: "hr",
  label: "Jadwal Kerja",
  path: "/shift",
  icon: "bi-clock-history",
  order: 4,

  master: {
    title: "Jadwal Kerja",
    description: "Kelola master shift kerja dan jam operasional.",
    createButtonLabel: "Add New",
    searchPlaceholder: "Cari data...",

    columns: SHIFT_COLUMNS,
    formFields: buildShiftFormFields(),
    emptyFormValues: EMPTY_SHIFT_FORM,

    defaultSort: "shift_code",
    defaultOrder: "asc",
    defaultLimit: 10,

    mapRowToForm: mapShiftToForm,
    fetchList: fetchShifts,
    createItem: createShift,
    updateItem: updateShift,
    deleteItem: deleteShift,
  },
};

export default shiftModule;
export * from "./types";
export * from "./service";
export * from "./config";
