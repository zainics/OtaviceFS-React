// ============================================================
// Module  : Position
// File    : src/modules/hr/position/types.ts
//
// Purpose :
// Definisi tipe data entitas Position dan nilai form Create/Edit.
// ============================================================

export interface Position {
  id: number | string;
  position_name: string;
  name?: string;
  descript?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PositionItem {
  id: number | string;
  name: string;
  descript?: string;
}

export interface PositionFormValues extends Record<string, unknown> {
  position_name: string;
  descript: string;
}