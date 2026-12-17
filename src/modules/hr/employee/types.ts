// ============================================================
// Module  : Employee
// File    : src/modules/employee/types.ts
//
// Purpose :
// Definisi tipe data entitas Employee, nilai form Create/Edit,
// dan sub-resource EmployeeBackground.
// ============================================================

export interface Employee {
  id: number | string;
  code: string;
  name: string;
  nik?: string;
  birth_place?: string;
  birth_date?: string;
  division_id?: number | string;
  division_name?: string;
  position_id?: number | string;
  position_name?: string;
  gender?: string;
  employee_status?: string;
  status?: string; // misal: "Active" | "Inactive"
  join_date?: string;
  end_date?: string;
  email?: string;
  phone?: string;
  address?: string;
  photo_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface EmployeeFormValues extends Record<string, unknown> {
  employee_code: string;
  employee_name: string;
  nik: string;
  birth_place: string;
  birth_date: string;
  division_id: string | number;
  position_id: string | number;
  gender: string;
  employee_status: string;
  is_active: string; // atau status sesuai kontrak API kamu
  join_date: string;
  end_date: string;
  google_email: string;
  address: string;
  photo: string;
}

export interface EmployeeBackground {
  id: number | string;
  employee_id: number | string;
  category: string;
  institution_name: string;
  title: string;
  location?: string;
  credential_number?: string;
  descript?: string;
  start_date: string;
  end_date?: string;
  document_path?: string;
  document_name?: string;
  document_mime?: string;
}

export interface CreateBackgroundInput {
  category: string;
  institution_name: string;
  title: string;
  location?: string;
  credential_number?: string;
  descript?: string;
  start_date: string;
  end_date?: string;
  documentFile?: File | null;
}