// ============================================================
// Module  : Partials Widget
// File    : src/features/components/partials/TabPanel.tsx
//
// Purpose :
// Widget tab dinamis (.ovs-tabs) yang jumlah, judul, dan
// kontennya diatur dari konfigurasi modul.
// ============================================================

import { useEffect, useRef, useState } from "react";
import type { ModuleTabItem } from "../../../types/module";

export interface TabPanelProps {
  tabs: ModuleTabItem[];
  defaultActiveKey?: string;
  activeKey?: string;
  onTabChange?: (key: string) => void;
}

export function TabPanel({
  tabs,
  defaultActiveKey,
  activeKey: controlledKey,
  onTabChange,
}: TabPanelProps) {
  const firstEnabledKey =
    defaultActiveKey || tabs.find((t) => !t.disabled)?.key || tabs[0]?.key || "";

  const [internalKey, setInternalKey] = useState<string>(firstEnabledKey);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(false);
  const scrollRef = useRef<HTMLUListElement | null>(null);

  const activeKey = controlledKey ?? internalKey;

  useEffect(() => {
    if (!tabs.some((t) => t.key === activeKey && !t.disabled)) {
      const fallback = tabs.find((t) => !t.disabled)?.key || "";
      setInternalKey(fallback);
    }
  }, [tabs, activeKey]);

  function updateScrollButtons() {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [tabs]);

  function handleSelectTab(tab: ModuleTabItem) {
    if (tab.disabled) return;
    if (controlledKey === undefined) {
      setInternalKey(tab.key);
    }
    onTabChange?.(tab.key);
  }

  function handleScroll(direction: "left" | "right") {
    const el = scrollRef.current;
    if (!el) return;
    const delta = direction === "left" ? -220 : 220;
    el.scrollBy({ left: delta, behavior: "smooth" });
    setTimeout(updateScrollButtons, 250);
  }

  if (!tabs || tabs.length === 0) return null;

  const activeTab = tabs.find((t) => t.key === activeKey) || tabs[0];

  function renderTabContent(tab: ModuleTabItem) {
    const content = tab.content;
    if (typeof content === "function") {
      const TabComponent = content;
      return <TabComponent />;
    }
    return content;
  }

  return (
    <div className="ovs-tabs card border-0 shadow-sm">
      <div className="ovs-tabs__header d-flex align-items-center border-bottom bg-light px-2 pt-2">
        <button
          type="button"
          className={`btn btn-sm btn-link text-secondary px-2 ovs-tabs__scroll-btn ${
            canScrollLeft ? "" : "invisible"
          }`}
          onClick={() => handleScroll("left")}
          aria-label="Geser tab ke kiri"
          tabIndex={canScrollLeft ? 0 : -1}
        >
          <i className="bi bi-chevron-left" />
        </button>

        <ul
          ref={scrollRef}
          onScroll={updateScrollButtons}
          className="nav nav-tabs border-0 flex-nowrap overflow-auto ovs-tabs__nav flex-grow-1"
          role="tablist"
          style={{ scrollbarWidth: "none" }}
        >
          {tabs.map((tab) => {
            const isActive = tab.key === activeTab.key;
            return (
              <li
                key={tab.key}
                className="nav-item ovs-tabs__item flex-shrink-0"
                role="presentation"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  disabled={tab.disabled}
                  onClick={() => handleSelectTab(tab)}
                  className={`nav-link ovs-tabs__link text-uppercase small fw-semibold px-3 py-2 border-0 border-bottom border-2 ${
                    isActive
                      ? "active text-primary border-primary bg-transparent ovs-tabs__link--active"
                      : "text-muted border-transparent bg-transparent"
                  }`}
                >
                  {tab.icon && <i className={`bi ${tab.icon} me-1`} />}
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span className="badge rounded-pill text-bg-secondary ms-2 ovs-tabs__badge">
                      {tab.badge}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          className={`btn btn-sm btn-link text-secondary px-2 ovs-tabs__scroll-btn ${
            canScrollRight ? "" : "invisible"
          }`}
          onClick={() => handleScroll("right")}
          aria-label="Geser tab ke kanan"
          tabIndex={canScrollRight ? 0 : -1}
        >
          <i className="bi bi-chevron-right" />
        </button>
      </div>

      <div className="ovs-tabs__body card-body p-3" role="tabpanel">
        {renderTabContent(activeTab)}
      </div>
    </div>
  );
}

export default TabPanel;