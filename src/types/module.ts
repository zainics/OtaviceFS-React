// ============================================================
// Module  : Global Types
// File    : src/types/module.ts
//
// Purpose :
// Kontrak standar pendaftaran modul (kamar) ke dalam kerangka
// utama aplikasi (navigasi, routing, tab dinamis, dan master).
//
// Alur utama:
// 1. TileColor & NavGroupMeta: mendefinisikan kelompok navigasi
//    atas, sidebar, serta gaya warna ikon
// 2. ModuleTabItem: mendefinisikan tab dinamis di dalam modul
// 3. MasterCrudBinding: kontrak data tabel, form Create/Edit,
//    filter, aksi massal, dan operasi CRUD per modul master
// 4. AppModuleDefinition: struktur utama pendaftaran modul ke registry
// ============================================================

import type { ComponentType, ReactNode } from "react";
import type {
  MasterColumnConfig,
  MasterFieldConfig,
  MasterFilterOption,
  MasterQueryParams,
  PaginatedResponse,
} from "./master";
import type { ModuleMoreAction } from "../features/components/master-pages/MasterFormListStandard";
import type { RowActionItem } from "../features/components/partials/DataTable";

/** Palet warna ikon navigasi (diatur CSS: .otv-ic--<warna>) */
export type TileColor =
  | "pink"
  | "green"
  | "blue"
  | "orange"
  | "purple"
  | "teal"
  | "red"
  | "slate";

/** Metadata kelompok menu utama (misal: Dashboard, HR, Projects, Reports) */
export interface NavGroupMeta {
  key: string;
  label: string;
  defaultPath: string;
  sidebarTitle?: string;
  icon?: string;
  /** Warna ikon group (default untuk semua modul di dalamnya) */
  color?: TileColor;
  order?: number;
  /** true = halaman full tanpa sidebar (misal: Dashboard) */
  hideSidebar?: boolean;
}

/** Definisi item tab dinamis dalam sebuah modul */
export interface ModuleTabItem {
  /** Kunci unik tab di dalam modul */
  key: string;
  /** Judul tab yang tampil pada header tab */
  label: string;
  /** Ikon Bootstrap Icons opsional, misal: "bi-info-circle" */
  icon?: string;
  /** Badge/counter opsional di sebelah judul tab */
  badge?: string | number;
  /** Menonaktifkan tab bila diperlukan */
  disabled?: boolean;
  /** Konten tab (bisa berupa JSX/ReactNode atau komponen) */
  content?: ReactNode | ComponentType;
}

/** Kontrak konfigurasi halaman CRUD standar berbasis MasterFormListStandard */
export interface MasterCrudBinding<
  TRow extends { id: string | number } = { id: string | number },
  TForm extends Record<string, unknown> = Record<string, unknown>,
> {
  // --- Identitas & label kontrol halaman master ---
  title: string;
  description?: string;
  createButtonLabel?: string;
  moreActionLabel?: string;
  deleteActionLabel?: string;
  searchPlaceholder?: string;
  hideSearch?: boolean;

  // --- Konfigurasi kolom tabel & field form modal ---
  columns: MasterColumnConfig<TRow>[];
  formFields: MasterFieldConfig<TForm>[];
  /** Hook opsional untuk menyusun field form dinamis (mis. opsi Divisi & Jabatan) */
  useDynamicFormFields?: () => MasterFieldConfig<TForm>[];
  emptyFormValues: TForm;

  // --- Konfigurasi filter & aksi toolbar ---
  filters?: MasterFilterOption[];
  useDynamicFilters?: (selectedFilterKey: string) => MasterFilterOption[];
  moreActions?: ModuleMoreAction<TRow>[];

  // --- Aksi kustom / tambahan per baris di kolom Aksi (di samping Edit bawaan) ---
  /** Tombol aksi tambahan per baris (mis. tombol Detail pada modul Employee) */
  extraRowActions?: (row: TRow) => RowActionItem<TRow>[] | ReactNode;

  // --- Pengaturan awal sorting & paginasi ---
  defaultSort?: string;
  defaultOrder?: "asc" | "desc";
  defaultLimit?: number;

  // --- Pemetaan row <-> form & fungsi komunikasi ke service/API ---
  mapRowToForm: (row: TRow) => TForm;
  fetchList: (params: MasterQueryParams) => Promise<PaginatedResponse<TRow>>;
  createItem: (values: TForm) => Promise<unknown>;
  updateItem: (id: string | number, values: TForm) => Promise<unknown>;
  deleteItem: (id: string | number) => Promise<unknown>;
}

/** Kontrak utama setiap modul yang didaftarkan ke aplikasi */
export interface AppModuleDefinition<
  TRow extends { id: string | number } = { id: string | number },
  TForm extends Record<string, unknown> = Record<string, unknown>,
> {
  /** Kunci unik modul, misal: "hr.division", "hr.employee" */
  key: string;
  /** Kunci kelompok navigasi atas, misal: "dashboard", "hr", "projects", "reports" */
  groupKey: string;
  /** Label menu pada sidebar/navigasi */
  label: string;
  /** Path URL rute React, misal: "/division" */
  path: string;
  /** Ikon Bootstrap Icons opsional, misal: "bi-building" */
  icon?: string;
  /** Warna ikon modul; bila kosong mengikuti warna group */
  color?: TileColor;
  /** Urutan tampilan di sidebar */
  order?: number;
  /** Sembunyikan dari sidebar jika true (tetap terdaftar di router) */
  hiddenInMenu?: boolean;
  /** Daftar tab yang jumlah & judulnya diatur dari definisi modul */
  tabs?: ModuleTabItem[];
  /** Kunci tab awal yang aktif (default: tab pertama aktif) */
  defaultTabKey?: string;
  /** Binding standar untuk MasterFormListStandard */
  master?: MasterCrudBinding<TRow, TForm>;
  /** Komponen halaman kustom (misal dari extra-pages/<modul>) jika tidak memakai master standar */
  component?: ComponentType;
}