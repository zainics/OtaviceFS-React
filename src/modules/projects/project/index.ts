// ============================================================
// Module  : Projects -> Project
// File    : src/modules/projects/project/index.ts
//
// Purpose :
// Definisi modul Project yang mendaftarkan konfigurasi
// master CRUD dan service API ke registry aplikasi.
// ============================================================

import type { AppModuleDefinition } from "../../../types/module";
import {
  buildProjectFilterOptions,
  buildProjectFormFields,
  EMPTY_PROJECT_FORM,
  mapProjectToForm,
} from "./config";
import { PROJECT_COLUMNS } from "./helpers";
import {
  createProject,
  deleteProject,
  fetchProjects,
  updateProject,
} from "./service";
import type { Project, ProjectFormValues } from "./types";

export { PROJECT_COLUMNS };

export const projectModule: AppModuleDefinition<Project, ProjectFormValues> = {
  key: "projects.project",
  groupKey: "projects",
  label: "Proyek",
  path: "/projects",
  icon: "bi-folder2-open",
  order: 1,

  master: {
    title: "Proyek",
    description: "Kelola data proyek, kontrak, jadwal, dan status proyek.",
    createButtonLabel: "Add New",
    searchPlaceholder: "Cari proyek...",

    columns: PROJECT_COLUMNS,
    formFields: buildProjectFormFields(),
    emptyFormValues: EMPTY_PROJECT_FORM,

    filters: buildProjectFilterOptions(),

    defaultSort: "project_name",
    defaultOrder: "asc",
    defaultLimit: 10,

    mapRowToForm: mapProjectToForm,
    fetchList: fetchProjects,
    createItem: createProject,
    updateItem: updateProject,
    deleteItem: deleteProject,
  },
};

export default projectModule;
export * from "./types";
export * from "./service";
export * from "./config";
