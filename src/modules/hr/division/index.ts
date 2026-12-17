// ============================================================
// Module  : Division
// File    : src/modules/division/index.ts
//
// Purpose :
// Definisi modul Division yang mendaftarkan konfigurasi
// master CRUD dan service API ke registry aplikasi.
// ============================================================

import type { AppModuleDefinition } from "../../../types/module";
import {
  buildDivisionFormFields,
  EMPTY_DIVISION_FORM,
  mapDivisionToForm,
} from "./config";
import { DIVISION_BULK_ACTIONS, DIVISION_COLUMNS } from "./helpers";
import {
  createDivision,
  deleteDivision,
  fetchDivisions,
  updateDivision,
} from "./service";
import type { Division, DivisionFormValues } from "./types";

export { DIVISION_BULK_ACTIONS, DIVISION_COLUMNS };

export const divisionModule: AppModuleDefinition<Division, DivisionFormValues> = {
  key: "hr.division",
  groupKey: "hr",
  label: "Informasi Divisi",
  path: "/division",
  icon: "bi-diagram-3",
  order: 2,

  master: {
    title: "Divisi",
    description: "Kelola data divisi perusahaan.",
    createButtonLabel: "Add New",
    searchPlaceholder: "Cari data...",

    columns: DIVISION_COLUMNS,
    formFields: buildDivisionFormFields(),
    emptyFormValues: EMPTY_DIVISION_FORM,

    defaultSort: "division_name",
    defaultOrder: "asc",
    defaultLimit: 10,

    mapRowToForm: mapDivisionToForm,
    fetchList: fetchDivisions,
    createItem: createDivision,
    updateItem: updateDivision,
    deleteItem: deleteDivision,
  },
};

export default divisionModule;
export * from "./types";
export * from "./service";
export * from "./config";