// ============================================================
// Module  : Layouts
// File    : src/layouts/IconTile.tsx
//
// Purpose :
// Ikon navigasi berwarna. Memanggil Bootstrap Icons langsung
// (tanpa kotak latar); warna diatur CSS lewat class
// .otv-ic--<warna> di theme-fiori.css.
// ============================================================

import type { TileColor } from "../types/module";

interface IconTileProps {
  /** Nama class Bootstrap Icons, misal: "bi-people" */
  icon?: string;
  /** Warna ikon; default "slate" */
  color?: TileColor;
  /** Class tambahan opsional, misal: "me-2" */
  className?: string;
}

export function IconTile({ icon, color = "slate", className = "" }: IconTileProps) {
  if (!icon) return null;

  return (
    <i
      className={`bi ${icon} otv-ic otv-ic--${color} ${className}`.trim()}
      aria-hidden="true"
    />
  );
}

export default IconTile;