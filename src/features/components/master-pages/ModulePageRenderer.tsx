// ============================================================
// Module  : Master Pages
// File    : src/features/components/master-pages/ModulePageRenderer.tsx
//
// Purpose :
// Renderer penghubung antara definisi modul dengan TabPanel,
// komponen kustom (extra-pages), atau MasterFormListStandard.
//
// Alur utama:
// 1. Jika modul memiliki tabs -> render TabPanel sesuai defaultTabKey
// 2. Jika modul memiliki komponen kustom -> render CustomComponent
// 3. Jika modul memiliki konfigurasi master -> teruskan prop master
//    (termasuk useDynamicFilters & useDynamicFormFields) ke MasterFormListStandard
// 4. Jika belum ada konfigurasi tampilan -> render card placeholder kosong
// ============================================================

import type { AppModuleDefinition } from "../../../types/module";
import { TabPanel } from "../partials/TabPanel";
import MasterFormListStandard from "./MasterFormListStandard";

interface ModulePageRendererProps {
  moduleDef: AppModuleDefinition<any, any>;
}

export function ModulePageRenderer({ moduleDef }: ModulePageRendererProps) {
  // --- 1. Mode Tabbed Module: render TabPanel bila modul mendefinisikan tabs ---
  if (moduleDef.tabs && moduleDef.tabs.length > 0) {
    return (
      <div className="ovs-module-tabs">
        <div className="mb-3">
          <h4 className="mb-0 fw-semibold">{moduleDef.label}</h4>
        </div>
        <TabPanel
          tabs={moduleDef.tabs}
          defaultActiveKey={moduleDef.defaultTabKey}
        />
      </div>
    );
  }

  // --- 2. Mode Custom Component: render halaman khusus (mis. extra-pages) ---
  if (moduleDef.component) {
    const CustomComponent = moduleDef.component;
    return <CustomComponent />;
  }

    // --- 3. Mode Standard CRUD Master: teruskan konfigurasi & hook dinamis ---
  if (moduleDef.master) {
    const {
      useDynamicFilters,
      useDynamicFormFields,
      extraRowActions,
      ...masterProps
    } = moduleDef.master;

    return (
      <MasterFormListStandard
        key={moduleDef.key}
        {...masterProps}
        useDynamicFilters={useDynamicFilters}
        useDynamicFormFields={useDynamicFormFields}
        extraRowActions={extraRowActions}
        hideSearch={moduleDef.master.hideSearch}
      />
    );
  }


  // --- 4. Fallback: tampilan kosong bila modul belum memiliki tab, komponen, maupun master ---
  return (
    <div className="ovs-empty-module card border-0 shadow-sm">
      <div className="card-body text-center py-5 text-muted">
        <i className="bi bi-grid fs-2 d-block mb-2" />
        <h6 className="fw-semibold mb-1">{moduleDef.label}</h6>
        <p className="small mb-0">
          Konfigurasi tampilan untuk modul ini belum dipasang.
        </p>
      </div>
    </div>
  );
}

export default ModulePageRenderer;