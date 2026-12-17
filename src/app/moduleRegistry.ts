// ============================================================
// Module  : App Core
// File    : src/app/moduleRegistry.ts
//
// Purpose :
// Pusat pendaftaran modul & generator otomatis untuk menu
// Top Header, Sidebar, dan Router aplikasi.
// ============================================================

import type {
  AppModuleDefinition,
  NavGroupMeta,
  TileColor,
} from "../types/module";

const DEFAULT_NAV_GROUPS: NavGroupMeta[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    defaultPath: "/",
    sidebarTitle: "",
    icon: "bi-speedometer2",
    color: "slate",
    order: 1,
    hideSidebar: true,
  },
  {
    key: "hr",
    label: "Manajemen SDM",
    defaultPath: "/employee",
    sidebarTitle: "HR Modules",
    icon: "bi-people",
    color: "blue",
    order: 2,
  },
  {
    key: "projects",
    label: "Manajemen Proyek",
    defaultPath: "/project",
    sidebarTitle: "Project Modules",
    icon: "bi-kanban",
    color: "green",
    order: 3,
  },
  {
    key: "reports",
    label: "Laporan",
    defaultPath: "/reports",
    sidebarTitle: "Reports Modules",
    icon: "bi-file-earmark-bar-graph",
    color: "orange",
    order: 4,
  },
];

const ATTENDANCE_BLOCK_KEYS = new Set([
  "hr.shift",
  "hr.attendance",
  "hr.log_attendance",
]);

const groupStore = new Map<string, NavGroupMeta>(
  DEFAULT_NAV_GROUPS.map((g) => [g.key, g])
);

const moduleStore = new Map<string, AppModuleDefinition<any, any>>();

export interface TopNavItem {
  key: string;
  label: string;
  icon?: string;
  color?: TileColor;
  url: string;
  active: boolean;
}

export interface SidebarMenuItem {
  key: string;
  label: string;
  url: string;
  icon?: string;
  color?: TileColor;
  active: boolean;
  dividerTop?: boolean;
  dividerBottom?: boolean;
  grouped?: boolean;
}

export interface SidebarMenu {
  groupKey: string;
  title: string;
  items: SidebarMenuItem[];
  /** true bila halaman harus tampil full tanpa sidebar */
  hideSidebar: boolean;
  /** Judul halaman untuk <title> dokumen */
  pageTitle: string;
}

/**
 * Mendaftarkan kelompok navigasi atas baru jika project membutuhkannya.
 */
export function registerNavGroup(group: NavGroupMeta): void {
  groupStore.set(group.key, group);
}

/**
 * Mendaftarkan satu modul ke dalam kerangka aplikasi.
 */
export function registerModule<
  TRow extends { id: string | number },
  TForm extends Record<string, unknown>,
>(mod: AppModuleDefinition<TRow, TForm>): void {
  moduleStore.set(mod.key, mod);
}

/**
 * Mendaftarkan beberapa modul sekaligus.
 */
export function registerModules(modules: AppModuleDefinition<any, any>[]): void {
  for (const mod of modules) {
    registerModule(mod);
  }
}

export function getRegisteredModules(): AppModuleDefinition<any, any>[] {
  return Array.from(moduleStore.values()).sort(
    (a, b) => (a.order ?? 999) - (b.order ?? 999)
  );
}

export function getNavGroups(): NavGroupMeta[] {
  return Array.from(groupStore.values()).sort(
    (a, b) => (a.order ?? 999) - (b.order ?? 999)
  );
}

/**
 * Menentukan groupKey aktif berdasarkan pathname URL saat ini.
 */
export function resolveActiveGroupByPath(pathname: string): string {
  const cleanPath = pathname.trim() || "/";
  if (cleanPath === "/") return "dashboard";

  const matchedModule = getRegisteredModules().find(
    (m) => cleanPath === m.path || cleanPath.startsWith(`${m.path}/`)
  );
  if (matchedModule) {
    return matchedModule.groupKey;
  }

  const matchedGroup = getNavGroups().find(
    (g) =>
      g.defaultPath !== "/" &&
      (cleanPath === g.defaultPath || cleanPath.startsWith(`${g.defaultPath}/`))
  );
  return matchedGroup ? matchedGroup.key : "dashboard";
}

/**
 * Menghasilkan daftar menu utama untuk Navbar atas.
 */
export function getTopNavItems(pathname: string): TopNavItem[] {
  const activeGroup = resolveActiveGroupByPath(pathname);
  const allModules = getRegisteredModules();

  return getNavGroups().map((group) => {
    const firstChild = allModules.find(
      (m) => m.groupKey === group.key && !m.hiddenInMenu
    );
    return {
      key: group.key,
      label: group.label,
      icon: group.icon,
      color: group.color,
      url: firstChild ? firstChild.path : group.defaultPath,
      active: group.key === activeGroup,
    };
  });
}

/**
 * Menghasilkan judul, item sidebar, dan status tampilan untuk group aktif.
 */
export function getSidebarMenu(pathname: string): SidebarMenu {
  const activeGroupKey = resolveActiveGroupByPath(pathname);
  const group = groupStore.get(activeGroupKey);
  const cleanPath = pathname.trim() || "/";

  const rawItems = getRegisteredModules().filter(
    (m) => m.groupKey === activeGroupKey && !m.hiddenInMenu
  );

  const items: SidebarMenuItem[] = rawItems.map((m, idx) => {
    const isGrouped = ATTENDANCE_BLOCK_KEYS.has(m.key);
    const prevGrouped =
      idx > 0 && ATTENDANCE_BLOCK_KEYS.has(rawItems[idx - 1].key);
    const nextGrouped =
      idx < rawItems.length - 1 && ATTENDANCE_BLOCK_KEYS.has(rawItems[idx + 1].key);

    return {
      key: m.key,
      label: m.label,
      url: m.path,
      icon: m.icon,
      color: m.color ?? group?.color,
      active: cleanPath === m.path || cleanPath.startsWith(`${m.path}/`),
      grouped: isGrouped,
      dividerTop: isGrouped && !prevGrouped,
      dividerBottom: isGrouped && !nextGrouped,
    };
  });

  const activeItem = items.find((i) => i.active);

  return {
    groupKey: activeGroupKey,
    title: group?.sidebarTitle || "",
    items,
    hideSidebar: Boolean(group?.hideSidebar) || items.length === 0,
    pageTitle: activeItem?.label ?? group?.label ?? "",
  };
}
