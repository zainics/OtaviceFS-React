// ============================================================
// Module  : Layouts
// File    : src/layouts/MainLayout.tsx
//
// Purpose :
// Kerangka layout utama aplikasi yang menyatukan Navbar atas,
// Sidebar modul, serta area konten halaman (<Outlet />).
// ============================================================

import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { getSidebarMenu } from "../app/moduleRegistry";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

import "../styles/css/app.css";        // dulu: ovs-master.css
import "../styles/css/otv-shell.css";

export function MainLayout() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { title, items, hideSidebar, pageTitle } = getSidebarMenu(pathname);

  // tutup drawer mobile saat pindah halaman
  useEffect(() => setMobileOpen(false), [pathname]);

  // padanan <title>{{ .Title }} - OTAVICE FS</title>
  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} - OTAVICE FS` : "OTAVICE FS";
  }, [pageTitle]);

  return (
    <div className="otv-app">
      <Navbar onToggleSidebar={() => setMobileOpen((p) => !p)} />

      <div className={`otv-shell${hideSidebar ? " is-full" : ""}`}>
        {!hideSidebar && mobileOpen && (
          <div
            className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-lg-none"
            style={{ zIndex: 1040 }}
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}

        {!hideSidebar && (
          <Sidebar
            title={title}
            items={items}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
          />
        )}

        <main className={`otv-content${hideSidebar ? " is-full" : ""}`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;