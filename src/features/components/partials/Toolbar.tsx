// ============================================================
// Module  : Partials Widget
// File    : src/features/components/partials/Toolbar.tsx
//
// Purpose :
// Widget toolbar (.ovs-toolbar): Add New, More Action dropdown
// (dengan menu Delete tetap & menu tambahan per modul),
// View Switcher, Filter By + nilai, input keyword, dan Search.
// ============================================================

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";

import type {
  MasterFilterOption,
  ToolbarActionItem,
  ViewMode,
} from "../../../types/master";
import { SearchableFilterSelect } from "./SearchableFilterSelect";
interface ToolbarProps {
  keywordInput: string;
  searchPlaceholder?: string;
  hideSearch?: boolean;
  filters?: MasterFilterOption[];
  filterType: string;
  filterVal: string;
  loading?: boolean;
  createButtonLabel?: string;
  moreActionLabel?: string;
  moreActionDisabled?: boolean;
  selectedCount?: number;
  moreActions?: ToolbarActionItem[];
  onDeleteSelected?: () => void;
  deleteSelectedLabel?: string;
  viewMode?: ViewMode;
  showViewSwitcher?: boolean;
  onKeywordInputChange: (val: string) => void;
  onSearchSubmit: (e: FormEvent) => void;
  onFilterTypeChange: (val: string) => void;
  onFilterValChange: (val: string) => void;
  onViewModeChange?: (mode: ViewMode) => void;
  onCreateClick: () => void;
}

export function Toolbar({
  keywordInput,
  searchPlaceholder = "Cari data...",
  hideSearch = false,
  filters = [],
  filterType,
  filterVal,
  loading = false,
  createButtonLabel = "Add New",
  moreActionLabel = "More Action",
  moreActionDisabled = false,
  selectedCount = 0,
  moreActions = [],
  onDeleteSelected,
  deleteSelectedLabel = "Delete",
  viewMode = "table",
  showViewSwitcher = false,
  onKeywordInputChange,
  onSearchSubmit,
  onFilterTypeChange,
  onFilterValChange,
  onViewModeChange,
  onCreateClick,
}: ToolbarProps) {
  const [actionMenuOpen, setActionMenuOpen] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const activeFilterObj = useMemo(
    () => filters.find((f) => f.value === filterType),
    [filters, filterType]
  );

  useEffect(() => {
    if (moreActionDisabled && actionMenuOpen) {
      setActionMenuOpen(false);
    }
  }, [moreActionDisabled, actionMenuOpen]);

  useEffect(() => {
    if (!actionMenuOpen) return;

    function handleOutsideClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setActionMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [actionMenuOpen]);

  const hasDeleteMenu = Boolean(onDeleteSelected);

  return (
    <div className="ovs-toolbar w-100 mb-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 ovs-toolbar__bar">
        {/* Kiri: Add New & More Action Dropdown */}
        <div className="d-flex flex-wrap align-items-center gap-2 ovs-toolbar__actions">
          <button
            type="button"
            className="btn btn-primary btn-sm ovs-toolbar__btn-add"
            onClick={onCreateClick}
          >
            <i className="bi bi-plus-lg me-1" />
            <span>{createButtonLabel}</span>
          </button>

          <div ref={menuRef} className="position-relative ovs-toolbar__action-menu">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm dropdown-toggle ovs-toolbar__btn-more"
              disabled={moreActionDisabled}
              aria-expanded={actionMenuOpen}
              onClick={() => {
                if (!moreActionDisabled) {
                  setActionMenuOpen((prev) => !prev);
                }
              }}
            >
              <i className="bi bi-three-dots-vertical me-1" />
              <span>{moreActionLabel}</span>
              {selectedCount > 0 && (
                <span className="badge text-bg-secondary ms-1">{selectedCount}</span>
              )}
            </button>

            {actionMenuOpen && !moreActionDisabled && (
              <div
                className="dropdown-menu show shadow-sm py-1"
                style={{ position: "absolute", top: "100%", left: 0, zIndex: 1020, minWidth: "170px" }}
              >
                {moreActions.map((act) => (
                  <button
                    key={act.key}
                    type="button"
                    disabled={act.disabled}
                    className={`dropdown-item small ${act.danger ? "text-danger" : ""}`}
                    onClick={() => {
                      setActionMenuOpen(false);
                      act.onClick();
                    }}
                  >
                    {act.icon && <i className={`bi ${act.icon} me-2`} />}
                    <span>{act.label}</span>
                  </button>
                ))}

                {moreActions.length > 0 && hasDeleteMenu && <div className="dropdown-divider my-1" />}

                {hasDeleteMenu && (
                  <button
                    type="button"
                    className="dropdown-item small text-danger ovs-toolbar__item-delete"
                    onClick={() => {
                      setActionMenuOpen(false);
                      onDeleteSelected?.();
                    }}
                  >
                    <i className="bi bi-trash me-2" />
                    <span>{deleteSelectedLabel}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Kanan: View Switcher + Filter By + (Opsional) Cari data... & Search */}
        <form
          onSubmit={onSearchSubmit}
          className="d-flex flex-wrap align-items-center gap-2 ovs-toolbar__controls"
        >
          {showViewSwitcher && onViewModeChange && (
            <div
              className="btn-group btn-group-sm ovs-toolbar__view-switch"
              role="group"
              aria-label="Mode tampilan"
            >
              <button
                type="button"
                className={`btn ${
                  viewMode === "table" ? "btn-secondary active" : "btn-outline-secondary"
                }`}
                onClick={() => onViewModeChange("table")}
                title="Tampilan Tabel"
              >
                <i className="bi bi-list-ul" />
              </button>
              <button
                type="button"
                className={`btn ${
                  viewMode === "card" ? "btn-secondary active" : "btn-outline-secondary"
                }`}
                onClick={() => onViewModeChange("card")}
                title="Tampilan Kartu"
              >
                <i className="bi bi-grid-3x3-gap" />
              </button>
            </div>
          )}

          {filters.length > 0 && (
            <div className="d-flex align-items-center gap-1 ovs-toolbar__filters">
              <span className="small text-muted text-nowrap me-1">Filter By</span>

              <select
                className="form-select form-select-sm ovs-toolbar__filter-select"
                style={{ width: "145px" }}
                value={filterType}
                onChange={(e) => onFilterTypeChange(e.target.value)}
              >
                <option value="">-- Semua --</option>
                {filters.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>

                            {(() => {
                const filterValues = activeFilterObj?.values || [];
                const isDisabled = !filterType || filterValues.length === 0;
                const useSearchable =
                  filterType === "employee" || filterValues.length > 12;

                if (useSearchable) {
                  return (
                    <SearchableFilterSelect
                      value={filterVal}
                      options={filterValues}
                      placeholder="-- Semua --"
                      searchPlaceholder="Cari karyawan..."
                      disabled={isDisabled}
                      onChange={onFilterValChange}
                    />
                  );
                }

                return (
                  <select
                    className="form-select form-select-sm ovs-toolbar__filter-val"
                    style={{ width: "145px" }}
                    value={filterVal}
                    disabled={isDisabled}
                    onChange={(e) => onFilterValChange(e.target.value)}
                  >
                    <option value="">-- Semua --</option>
                    {filterValues.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                );
              })()}

            </div>
          )}

          {!hideSearch && (
            <>
              <div
                className="input-group input-group-sm ovs-toolbar__search"
                style={{ width: "210px" }}
              >
                <input
                  type="text"
                  className="form-control"
                  placeholder={searchPlaceholder}
                  value={keywordInput}
                  onChange={(e) => onKeywordInputChange(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-sm ovs-toolbar__btn-search"
                disabled={loading}
              >
                Search
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

export default Toolbar;
