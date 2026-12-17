// ============================================================
// Module  : Employee
// File    : src/modules/employee/index.ts
//
// Purpose :
// Definisi modul Employee yang mendaftarkan konfigurasi
// master CRUD, filter dinamis, field form dinamis, aksi
// massal, aksi baris kustom (Detail), dan service API ke
// kerangka utama aplikasi.
//
// Alur utama:
// 1. Menyediakan helper aksi massal status (handleBulkSetEmployeeStatus)
// 2. Menyediakan helper getEmployeeFormFields untuk membangun field
//    form dengan opsi Divisi dan Jabatan
// 3. Mendaftarkan konfigurasi, hook dinamis, serta tombol Detail
//    (Employee background) per baris ke employeeModule
// 4. Create/Update meneruskan file foto (File asli dari modal)
//    ke service agar diunggah via POST /employee/:id/photo
// ============================================================

import type { SelectOption } from "../../../types/master";
import type { AppModuleDefinition } from "../../../types/module";
import { useEmployeeFilters } from "../../../features/filters/useEmployeeFilters";
import { useEmployeeFormFields } from "../../../features/filters/useEmployeeFormFields";
import {
  buildEmployeeFormFields,
  buildEmployeeMoreActions,
  EMPLOYEE_FILTERS,
  EMPTY_EMPLOYEE_FORM,
  mapEmployeeToForm,
} from "./config";
import {
  EMPLOYEE_BULK_ACTIONS,
  EMPLOYEE_COLUMNS,
  resolvePhotoSrc,
} from "./helpers";
import {
  bulkUpdateEmployeeStatus,
  createEmployee,
  deleteEmployee,
  fetchEmployees,
  updateEmployee,
} from "./service";
import type { Employee, EmployeeFormValues } from "./types";

export {
  EMPLOYEE_BULK_ACTIONS,
  EMPLOYEE_COLUMNS,
  resolvePhotoSrc,
};

// Nama field foto pada config form (lihat buildEmployeeFormFields).
const PHOTO_FIELD_NAME = "photo";

// --- Helper: konfirmasi & eksekusi ubah status massal (Active / Inactive) ---
async function handleBulkSetEmployeeStatus(
  selectedRows: Employee[],
  targetStatus: "Active" | "Inactive"
): Promise<void> {
  if (selectedRows.length === 0) return;

  const confirmed = window.confirm(
    selectedRows.length === 1
      ? `Ubah status karyawan terpilih menjadi ${targetStatus}?`
      : `Ubah status ${selectedRows.length} karyawan terpilih menjadi ${targetStatus}?`
  );
  if (!confirmed) return;

  await bulkUpdateEmployeeStatus(selectedRows, targetStatus);
}

// --- Helper: membangun field form Employee dengan opsi Divisi & Jabatan ---
export function getEmployeeFormFields(params?: {
  divisionOptions?: SelectOption[];
  positionOptions?: SelectOption[];
}) {
  return buildEmployeeFormFields({
    divisionOptions: params?.divisionOptions ?? [],
    positionOptions: params?.positionOptions ?? [],
  });
}

// --- Helper: ambil File foto dari kumpulan file modal ---
function pickPhotoFile(files?: Record<string, File>): File | null {
  const file = files?.[PHOTO_FIELD_NAME];
  return file instanceof File ? file : null;
}

// --- Definisi utama modul Employee yang didaftarkan ke registry aplikasi ---
export const employeeModule: AppModuleDefinition<Employee, EmployeeFormValues> = {
  // Identitas & penempatan menu pada navigasi utama
  key: "hr.employee",
  groupKey: "hr",
  label: "Informasi Karyawan",
  path: "/employee",
  icon: "bi-person-badge",
  order: 1,

  // Konfigurasi halaman master CRUD standar
  master: {
    title: "Informasi Karyawan",
    description: "Kelola informasi data karyawan.",
    createButtonLabel: "Add New",
    searchPlaceholder: "Cari data...",

    // Kolom tabel & field form Create/Edit (fallback statis + hook dinamis)
    columns: EMPLOYEE_COLUMNS,
    formFields: getEmployeeFormFields(),
    useDynamicFormFields: useEmployeeFormFields,
    emptyFormValues: EMPTY_EMPLOYEE_FORM,

    // Filter statis + hook filter dinamis (Divisi, Jabatan, Status)
    filters: EMPLOYEE_FILTERS,
    useDynamicFilters: useEmployeeFilters,

    // Aksi tambahan pada menu More Action di toolbar
    moreActions: buildEmployeeMoreActions({
      onSetActive: async (selectedRows) => {
        await handleBulkSetEmployeeStatus(selectedRows, "Active");
      },
      onSetInactive: async (selectedRows) => {
        await handleBulkSetEmployeeStatus(selectedRows, "Inactive");
      },
    }),

    // Tombol aksi tambahan per baris di kolom Aksi (di samping Edit bawaan)
    extraRowActions: (row: Employee) => [
      {
        key: "detail",
        label: "Detail",
        title: "Detail (Employee background)",
        icon: "bi-card-list",
        onClick: () => {
          // Arahkan ke halaman / tab / modal Employee background
          window.location.assign(`/employee/${row.id}/background`);
        },
      },
    ],

    // Pengaturan awal sorting & paginasi tabel
    defaultSort: "name",
    defaultOrder: "asc",
    defaultLimit: 10,

    // Pemetaan data row <-> form serta operasi CRUD ke service/API
    mapRowToForm: mapEmployeeToForm,
    fetchList: fetchEmployees,

    // Argumen `files` berisi File asli dari modal (kunci = nama field).
    // Foto diunggah terpisah lewat POST /employee/:id/photo.
    createItem: (values: EmployeeFormValues, files?: Record<string, File>) =>
      createEmployee(values, pickPhotoFile(files)),
    updateItem: (
      id: string | number,
      values: EmployeeFormValues,
      files?: Record<string, File>
    ) => updateEmployee(id, values, pickPhotoFile(files)),
    deleteItem: deleteEmployee,
  },
};

export default employeeModule;
export * from "./types";
export * from "./service";
export * from "./config";
export { useEmployeeFilters, useEmployeeFormFields };