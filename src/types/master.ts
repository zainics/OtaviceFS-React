// ============================================================
// Module  : Master CRUD Types
// File    : src/types/master.ts
//
// Purpose :
// Kontrak tipe generik untuk halaman daftar master, widget
// partial, dan modal form Create / Edit lintas modul.
// ============================================================

import type { ReactNode } from "react";
export type BulkActionVariant = "default" | "primary" | "danger";

export type FormFieldType =
  | "text"
  | "number"
  | "email"
  | "password"
  | "date"
  | "textarea"
  | "select"
  | "file"
  | "image";

export type ViewMode = "table" | "card";

export interface BreadcrumbItem {
  label: string;
  to?: string;
  active?: boolean;
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface ToolbarActionItem {
  key: string;
  label: string;
  icon?: string;
  danger?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export interface MasterBulkAction {
  key: string;
  label: string;
  variant?: BulkActionVariant;
  confirmMessage?: string;
}

export interface MasterFieldConfig<TForm extends Record<string, unknown>> {
  name: keyof TForm & string;
  label: string;
  type: FormFieldType;
  colClassName?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  helpText?: string;
  rows?: number;
  step?: string | number;
  options?: SelectOption[];
  accept?: string;
  uploadFolder?: string;
  formatFilePath?: (file: File) => string;
  resolvePreviewUrl?: (rawValue: string, file: File | null) => string;
}


export interface MasterColumnConfig<TRow> {
  key: string;
  label: string;
  sortField?: string;
  width?: string;
  align?: "start" | "center" | "end";
  render: (row: TRow) => ReactNode;
}

export interface MasterFilterOption {
  value: string;
  label: string;
  values?: SelectOption[];
}

export interface MasterQueryParams {
  page: number;
  limit: number;
  keyword: string;
  filter: string;
  filterVal: string;
  sort: string;
  order: "asc" | "desc";
}

export interface PaginatedResponse<TRow> {
  data: TRow[];
  totalRows: number;
  page?: number;
  limit?: number;
}