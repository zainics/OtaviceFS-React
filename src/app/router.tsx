// ============================================================
// Module  : App Core
// File    : src/app/router.tsx
//
// Purpose :
// Router React yang merakit rute secara otomatis dari
// modul-modul yang terdaftar di moduleRegistry.
// ============================================================

import { Navigate, Route, Routes } from "react-router-dom";
import ModulePageRenderer from "../features/components/master-pages/ModulePageRenderer";
import MainLayout from "../layouts/MainLayout";
import { getRegisteredModules } from "./moduleRegistry";

function HomeFallbackPage() {
  const modules = getRegisteredModules();
  const firstMasterOrPage = modules.find((m) => m.path !== "/");

  if (firstMasterOrPage) {
    return <Navigate to={firstMasterOrPage.path} replace />;
  }

  return (
    <div className="ovs-welcome card border-0 shadow-sm">
      <div className="card-body p-4">
        <h5 className="fw-semibold mb-1">Kerangka Otavice FS Siap</h5>
        <p className="text-muted small mb-0">
          Fondasi layout, navigasi, router, dan komponen master sudah aktif. Daftarkan modul ke{" "}
          <code>moduleRegistry</code> untuk menampilkan halaman fitur.
        </p>
      </div>
    </div>
  );
}

export function AppRouter() {
  const modules = getRegisteredModules();
  const hasRootModule = modules.some((m) => m.path === "/");

  return (
    <Routes>
      <Route element={<MainLayout />}>
        {!hasRootModule && <Route path="/" element={<HomeFallbackPage />} />}

        {modules.map((mod) => (
          <Route
            key={mod.key}
            path={mod.path}
            element={<ModulePageRenderer moduleDef={mod} />}
          />
        ))}

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default AppRouter;