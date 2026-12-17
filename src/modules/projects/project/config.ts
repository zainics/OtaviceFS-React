// ============================================================
// Module  : Projects -> Project
// File    : src/modules/projects/project/config.ts
//
// Purpose :
// Konfigurasi form, nilai awal, mapping data, dan opsi filter
// untuk modul Project.
// ============================================================

import type {
  MasterFieldConfig,
  MasterFilterOption,
} from "../../../types/master";
import type { Project, ProjectFormValues } from "./types";

export const EMPTY_PROJECT_FORM: ProjectFormValues = {
  project_type: "",
  contract_no: "",
  project_name: "",
  address: "",
  start_date: "",
  finish_date: "",
  contact_person: "",
  phone: "",
  project_status: "Active",
  descript: "",
};

function toDateInputValue(val?: string | null): string {
  if (!val) return "";
  return String(val).slice(0, 10);
}

export function mapProjectToForm(row: Project): ProjectFormValues {
  return {
    project_type: row.project_type ?? "",
    contract_no: row.contract_no ?? "",
    project_name: row.project_name ?? "",
    address: row.address ?? "",
    start_date: toDateInputValue(row.start_date),
    finish_date: toDateInputValue(row.finish_date),
    contact_person: row.contact_person ?? "",
    phone: row.phone ?? "",
    project_status: row.project_status ?? "",
    descript: row.descript ?? "",
  };
}

export function buildProjectFormFields(): MasterFieldConfig[] {
  return [
    {
      name: "project_name",
      label: "Nama Proyek",
      type: "text",
      required: true,
      placeholder: "Masukkan nama proyek",
    },
    {
      name: "project_type",
      label: "Tipe Proyek",
      type: "text",
      placeholder: "Contoh: Facility Service, Infrastructure",
    },
    {
      name: "contract_no",
      label: "No. Kontrak",
      type: "text",
      placeholder: "Masukkan nomor kontrak",
    },
    {
      name: "project_status",
      label: "Status Proyek",
      type: "select",
      options: [
        { value: "Active", label: "Active" },
        { value: "Pending", label: "Pending" },
        { value: "Completed", label: "Completed" },
        { value: "Inactive", label: "Inactive" },
      ],
    },
    {
      name: "start_date",
      label: "Tanggal Mulai",
      type: "date",
    },
    {
      name: "finish_date",
      label: "Tanggal Selesai",
      type: "date",
    },
    {
      name: "contact_person",
      label: "PIC / Contact Person",
      type: "text",
      placeholder: "Nama penanggung jawab",
    },
    {
      name: "phone",
      label: "No. Telepon",
      type: "text",
      placeholder: "08xxxxxxxxxx",
    },
    {
      name: "address",
      label: "Alamat / Lokasi",
      type: "textarea",
      placeholder: "Alamat lokasi proyek",
    },
    {
      name: "descript",
      label: "Keterangan",
      type: "textarea",
      placeholder: "Catatan tambahan proyek",
    },
  ];
}

export function buildProjectFilterOptions(
  projectTypes: string[] = []
): MasterFilterOption[] {
  const uniqueTypes = Array.from(
    new Set(projectTypes.map((t) => t.trim()).filter(Boolean))
  );

  return [
    {
      value: "project_status",
      label: "Status",
      values: [
        { value: "Active", label: "Active" },
        { value: "Pending", label: "Pending" },
        { value: "Completed", label: "Completed" },
        { value: "Inactive", label: "Inactive" },
      ],
    },
    {
      value: "project_type",
      label: "Tipe Proyek",
      values: uniqueTypes.map((t) => ({ value: t, label: t })),
    },
  ];
}
