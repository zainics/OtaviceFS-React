// ============================================================
// Module  : Position
// File    : src/modules/hr/position/index.ts
//
// Purpose :
// Definisi modul Position yang mendaftarkan konfigurasi
// master CRUD dan service API ke registry aplikasi.
// ============================================================

import type { AppModuleDefinition } from "../../../types/module";
import {
  buildPositionFormFields,
  EMPTY_POSITION_FORM,
  mapPositionToForm,
} from "./config";
import { POSITION_BULK_ACTIONS, POSITION_COLUMNS } from "./helpers";
import {
  createPosition,
  deletePosition,
  fetchPositions,
  updatePosition,
} from "./service";
import type { Position, PositionFormValues } from "./types";

export { POSITION_BULK_ACTIONS, POSITION_COLUMNS };

export const positionModule: AppModuleDefinition<Position, PositionFormValues> = {
  key: "hr.position",
  groupKey: "hr",
  label: "Informasi Jabatan",
  path: "/position",
  icon: "bi-award",
  order: 3,

  master: {
    title: "Jabatan",
    description: "Kelola data jabatan perusahaan.",
    createButtonLabel: "Add New",
    searchPlaceholder: "Cari data...",

    columns: POSITION_COLUMNS,
    formFields: buildPositionFormFields(),
    emptyFormValues: EMPTY_POSITION_FORM,

    defaultSort: "position_name",
    defaultOrder: "asc",
    defaultLimit: 10,

    mapRowToForm: mapPositionToForm,
    fetchList: fetchPositions,
    createItem: createPosition,
    updateItem: updatePosition,
    deleteItem: deletePosition,
  },
};

export default positionModule;
export * from "./types";
export * from "./service";
export * from "./config";