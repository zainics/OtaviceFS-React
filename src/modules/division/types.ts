// ============================================================
// Module  : Division
// File    : src/modules/division/types.ts
//
// Purpose :
// Definisi tipe data entitas Division dan nilai form Create/Edit.
// ============================================================

export interface Division {
  id: number | string;
  division_name: string;
  name?: string;
  descript?: string;
  created_at?: string;
  updated_at?: string;
}

export interface DivisionItem {
  id: number | string;
  name: string;
  descript?: string;
}

export interface DivisionFormValues extends Record<string, unknown> {
  division_name: string;
  descript: string;
}