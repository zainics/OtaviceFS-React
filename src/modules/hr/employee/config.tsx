// ============================================================
// Module  : Employee
// File    : src/modules/employee/config.tsx
//
// Purpose :
// Konfigurasi field form modal, filter, aksi lanjutan, dan
// mapping data untuk modul Employee.
// ============================================================

import type {
  MasterFieldConfig,
  MasterFilterOption,
  SelectOption,
} from "../../../types/master";

import type { DivisionItem } from "../division/types";
import type { PositionItem } from "../position/types";
import type { Employee, EmployeeFormValues } from "./types";
import type { ModuleMoreAction } from "../../../features/components/master-pages/MasterFormListStandard";
import {
  formatDateInputValue,
  normalizeActiveValue,
  normalizeEmployeeStatusValue,
  normalizeGenderValue,
  resolvePhotoSrc,
} from "./helpers";

export function buildEmployeeMoreActions(handlers: {
  onSetActive: (
    selectedRows: Employee[],
    selectedIds: Array<string | number>
  ) => void | Promise<void>;
  onSetInactive: (
    selectedRows: Employee[],
    selectedIds: Array<string | number>
  ) => void | Promise<void>;
  disabled?: boolean | ((selectedRows: Employee[]) => boolean);
}): ModuleMoreAction<Employee>[] {
  return [
    {
      key: "set-active",
      label: "Active",
      icon: "bi-check-circle",
      disabled: handlers.disabled,
      onClick: handlers.onSetActive,
    },
    {
      key: "set-inactive",
      label: "Inactive",
      icon: "bi-slash-circle",
      disabled: handlers.disabled,
      onClick: handlers.onSetInactive,
    },
  ];
}

export const EMPTY_EMPLOYEE_FORM: EmployeeFormValues = {
  employee_code: "",
  employee_name: "",
  nik: "",
  birth_place: "",
  birth_date: "",
  division_id: "",
  position_id: "",
  gender: "",
  employee_status: "",
  is_active: "active", // Default Create: Active
  join_date: "",
  end_date: "",
  google_email: "",
  address: "",
  photo: "",
};

export function mapEmployeeToForm(row: Employee): EmployeeFormValues {
  const rec = row as unknown as Record<string, unknown>;
  return {
    employee_code: String(rec.employee_code ?? rec.code ?? ""),
    employee_name: String(rec.employee_name ?? rec.name ?? ""),
    nik: String(rec.nik ?? rec.identity_no ?? ""),
    birth_place: String(rec.birth_place ?? rec.place_of_birth ?? ""),
    birth_date: formatDateInputValue(
      rec.birth_date ?? rec.date_of_birth
    ),
    division_id:
      rec.division_id !== undefined && rec.division_id !== null
        ? String(rec.division_id)
        : "",
    position_id:
      rec.position_id !== undefined && rec.position_id !== null
        ? String(rec.position_id)
        : "",
    gender: normalizeGenderValue(rec.gender ?? rec.Gender),
    employee_status: normalizeEmployeeStatusValue(
      rec.employee_status ?? rec.EmployeeStatus ?? rec.status
    ),
    is_active: normalizeActiveValue(rec.is_active ?? rec.status),
    join_date: formatDateInputValue(rec.join_date),
    end_date: formatDateInputValue(rec.end_date),
    google_email: String(rec.google_email ?? rec.email ?? ""),
    address: String(rec.address ?? ""),
    photo: String(rec.photo ?? rec.photo_url ?? ""),
  };
}

export const EMPLOYEE_FILTERS: MasterFilterOption[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  {
    value: "division",
    label: "Divisi",
    values: [],
  },
  {
    value: "position",
    label: "Jabatan",
    values: [],
  },
];

export function buildEmployeeFilters(
  divisions: DivisionItem[] = [],
  positions: PositionItem[] = []
): MasterFilterOption[] {
  const divisionValues: SelectOption[] = divisions.map((div) => ({
    value: String(div.id),
    label: div.name,
  }));

  const positionValues: SelectOption[] = positions.map((pos) => ({
    value: String(pos.id),
    label: pos.name,
  }));

  return EMPLOYEE_FILTERS.map((filter) => {
    if (filter.value === "division") {
      return {
        ...filter,
        values: divisionValues,
      };
    }

    if (filter.value === "position") {
      return {
        ...filter,
        values: positionValues,
      };
    }

    return filter;
  });
}

export function buildEmployeeFormFields(params?: {
  divisionOptions?: SelectOption[];
  positionOptions?: SelectOption[];
}): MasterFieldConfig<EmployeeFormValues>[] {
  const divisionOptions = params?.divisionOptions ?? [];
  const positionOptions = params?.positionOptions ?? [];

  return [
    {
      name: "employee_code",
      label: "Kode Karyawan",
      type: "text",
      colClassName: "col-md-6",
      rows: 1,
      required: true,
      placeholder: "Masukkan kode karyawan",
    },
    {
      name: "employee_name",
      label: "Nama Karyawan",
      type: "text",
      colClassName: "col-md-6",
      rows: 1,
      required: true,
      placeholder: "Masukkan nama lengkap",
    },
    {
      name: "nik",
      label: "No. Identitas (NIK)",
      type: "text",
      colClassName: "col-md-6",
      rows: 1,
      placeholder: "Masukkan NIK",
    },
    {
      name: "birth_place",
      label: "Tempat Lahir",
      type: "text",
      colClassName: "col-md-6",
      rows: 1,
      placeholder: "Contoh: Jakarta",
    },
    {
      name: "birth_date",
      label: "Tanggal Lahir",
      type: "date",
      colClassName: "col-md-6",
    },
    {
      name: "division_id",
      label: "Divisi",
      type: "select",
      colClassName: "col-md-6",
      options: divisionOptions,
    },
    {
      name: "position_id",
      label: "Jabatan",
      type: "select",
      colClassName: "col-md-6",
      options: positionOptions,
    },
    {
      name: "gender",
      label: "Jenis Kelamin",
      type: "select",
      colClassName: "col-md-6",
      options: [
        { value: "L", label: "Laki-laki" },
        { value: "P", label: "Perempuan" },
      ],
    },
    {
      name: "employee_status",
      label: "Status Kepegawaian",
      type: "select",
      colClassName: "col-md-6",
      options: [
        { value: "Tetap", label: "Tetap" },
        { value: "Kontrak", label: "Kontrak" },
        { value: "Harian Lepas", label: "Harian Lepas" },
        { value: "Borongan", label: "Borongan" },
        { value: "Magang", label: "Magang" },
      ],
    },
    {
      name: "is_active",
      label: "Status",
      type: "select",
      colClassName: "col-md-6",
      required: true,
      options: [
        { value: "active", label: "Active" },
        { value: "inactive", label: "Inactive" },
      ],
    },
    {
      name: "join_date",
      label: "Tanggal Masuk",
      type: "date",
      colClassName: "col-md-6",
    },
    {
      name: "end_date",
      label: "Tanggal Berakhir",
      type: "date",
      colClassName: "col-md-6",
    },
    {
      name: "google_email",
      label: "Email Google",
      type: "text",
      colClassName: "col-md-6",
      rows: 1,
      placeholder: "nama@perusahaan.com",
    },
    {
      name: "photo",
      label: "Photo",
      type: "image",
      colClassName: "col-md-6",
      accept: "image/*",
      uploadFolder: "uploads/employee/photos",
      resolvePreviewUrl: (raw: string) => resolvePhotoSrc(raw),
    },
    {
      name: "address",
      label: "Alamat",
      type: "textarea",
      colClassName: "col-md-12",
      rows: 3,
      placeholder: "Masukkan alamat lengkap",
    },
  ];
}

export const EMPLOYEE_FORM_FIELDS: MasterFieldConfig<EmployeeFormValues>[] =
  buildEmployeeFormFields();