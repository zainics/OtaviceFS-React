// ============================================================
// Module  : Layouts
// File    : src/layouts/Navbar.tsx
//
// Purpose :
// Top header dinamis yang membaca menu modul utama dari
// moduleRegistry berdasarkan URL aktif.
//
// Alur utama:
// 1. Membaca pathname aktif via useLocation() dan mengambil daftar
//    navigasi utama dari getTopNavItems(pathname)
// 2. Merender Baris 1 (.otv-shellbar__top): tombol toggle drawer mobile,
//    brand logo, kolom pencarian modul, dan tombol aksi/profil kanan
// 3. Merender Baris 2 (.otv-shellbar__tabs): tab modul utama dengan
//    indikator aktif (.is-active) dan ikon ber-tile
// ============================================================

import { Link, useLocation } from "react-router-dom";
import { getTopNavItems } from "../app/moduleRegistry";
import IconTile from "./IconTile";

interface NavbarProps {
  brandName?: string;
  brandBadge?: string;
  onToggleSidebar?: () => void;
}

export function Navbar({
  brandName = "OTAVICE FS",
  brandBadge = "ERP",
  onToggleSidebar,
}: NavbarProps) {
  // --- Ambil URL aktif & daftar tab modul utama ---
  const { pathname } = useLocation();
  const topNavs = getTopNavItems(pathname);

  return (
    <header className="otv-shellbar" role="banner">
      {/* --- BARIS 1: Brand, pencarian cepat modul, dan aksi kanan --- */}
      <div className="otv-shellbar__top">
        <div className="otv-shellbar__left">
          {/* Tombol buka/tutup sidebar pada layar mobile/tablet */}
          {onToggleSidebar && (
            <button
              type="button"
              className="otv-iconbtn d-lg-none"
              onClick={onToggleSidebar}
              aria-label="Toggle navigasi samping"
            >
              <i className="bi bi-list" />
            </button>
          )}

          {/* Identitas brand aplikasi */}
          <Link to="/" className="otv-brand">
            <span className="otv-brand__mark">OT</span>
            <span className="otv-brand__name">{brandName}</span>
            {brandBadge && <span className="otv-brand__badge">{brandBadge}</span>}
          </Link>
        </div>

        {/* Kolom cari modul (tampil mulai breakpoint md ke atas) */}
        <div className="otv-shellbar__search d-none d-md-flex">
          <i className="bi bi-search" aria-hidden="true" />
          <input
            type="search"
            placeholder="Cari modul..."
            aria-label="Cari modul"
          />
        </div>

        {/* Aksi utilitas & avatar pengguna */}
        <div className="otv-shellbar__right">
          <button
            type="button"
            className="otv-iconbtn"
            aria-label="Notifikasi"
            title="Notifikasi"
          >
            <i className="bi bi-bell" />
          </button>
          <button
            type="button"
            className="otv-iconbtn"
            aria-label="Bantuan"
            title="Bantuan"
          >
            <i className="bi bi-question-circle" />
          </button>
          <span className="otv-avatar" title="Pengguna">
            ZN
          </span>
        </div>
      </div>

      {/* --- BARIS 2: Tab navigasi kelompok/modul utama --- */}
      <nav className="otv-shellbar__tabs" aria-label="Navigasi Modul Utama">
        {topNavs.map((item) => (
          <Link
            key={item.key}
            to={item.url}
            className={`otv-tab${item.active ? " is-active" : ""}`}
            aria-current={item.active ? "page" : undefined}
          >
            <IconTile icon={item.icon} color={item.color} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </header>
  );
}

export default Navbar;