// ============================================================
// Module  : Layouts
// File    : src/layouts/Sidebar.tsx
//
// Purpose :
// Navigasi samping dinamis yang menampilkan daftar modul dalam
// satu kelompok aktif (misal: HR MODULES) beserta ikon tile,
// penanda rute aktif (.is-active), dan garis batas blok.
//
// Alur utama:
// 1. Merender container <aside className="otv-sidebar"> dengan
//    support drawer mobile (.is-open)
// 2. Menampilkan judul grup menu (.otv-sidebar-heading) bila tersedia
// 3. Merender tiap item navigasi (.otv-nav-item) lengkap dengan
//    garis batas blok bila diaktifkan, serta menutup drawer mobile
//    otomatis saat menu dipilih (onCloseMobile)
// ============================================================

import { Fragment } from "react";
import { Link } from "react-router-dom";
import type { SidebarMenuItem } from "../app/moduleRegistry";
import IconTile from "./IconTile";

interface SidebarProps {
  title: string;
  items: SidebarMenuItem[];
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  title,
  items,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  return (
    <aside
      className={`otv-sidebar${mobileOpen ? " is-open" : ""}`}
      aria-label="Menu Modul"
    >
      {/* --- Bagian Grup Navigasi Sidebar --- */}
      <div className="otv-sidebar-section">
        {/* Judul kelompok modul (misal: HR MODULES) */}
        {title && <div className="otv-sidebar-heading">{title}</div>}

        {/* Daftar tautan menu modul */}
        <nav className="otv-sidebar-nav">
          {items.map((item) => (
            <Fragment key={item.key}>
              {item.dividerTop && (
                <div className="otv-sidebar-divider" role="separator" />
              )}

              <Link
                to={item.url}
                className={`otv-nav-item${item.active ? " is-active" : ""}${
                  item.grouped ? " is-grouped" : ""
                }`}
                aria-current={item.active ? "page" : undefined}
                onClick={onCloseMobile}
              >
                <IconTile icon={item.icon} color={item.color} />
                <span className="otv-nav-item__label">{item.label}</span>
              </Link>

              {item.dividerBottom && (
                <div className="otv-sidebar-divider" role="separator" />
              )}
            </Fragment>
          ))}
        </nav>
      </div>
    </aside>
  );
}

export default Sidebar;
