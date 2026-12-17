// ============================================================
// Module  : Projects -> Project
// File    : src/modules/projects/project/types.ts
//
// Purpose :
// Definisi tipe data entitas Project dan nilai form
// untuk modul Manajemen Proyek.
// ============================================================

export interface Project {
  id: number;
  project_type?: string | null;
  contract_no?: string | null;
  project_name: string;
  address?: string | null;
  start_date?: string | null;
  finish_date?: string | null;
  contact_person?: string | null;
  phone?: string | null;
  project_status?: string | null;
  descript?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface ProjectFormValues {
  project_type: string;
  contract_no: string;
  project_name: string;
  address: string;
  start_date: string;
  finish_date: string;
  contact_person: string;
  phone: string;
  project_status: string;
  descript: string;
  [key: string]: unknown;
}
