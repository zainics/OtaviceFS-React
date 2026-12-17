// ============================================================
// Module  : Shared Partials
// File    : src/features/components/partials/SearchableFilterSelect.tsx
//
// Purpose :
// Dropdown/popover filter dengan kolom pencarian dan tampilan
// grid table agar nyaman dipakai pada dataset besar (mis. Karyawan).
// ============================================================

import { useEffect, useMemo, useRef, useState } from "react";
import type { SelectOption } from "../../../types/master";

interface SearchableFilterSelectProps {
  value: string;
  options: SelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}

export function SearchableFilterSelect({
  value,
  options,
  placeholder = "-- Semua --",
  searchPlaceholder = "Cari nama...",
  disabled = false,
  onChange,
}: SearchableFilterSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const selectedLabel = useMemo(() => {
    if (!value) return placeholder;
    return options.find((opt) => String(opt.value) === String(value))?.label ?? placeholder;
  }, [value, options, placeholder]);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.label.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    } else {
      setQuery("");
    }
  }, [open]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  function handleSelect(val: string) {
    onChange(val);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="position-relative" style={{ minWidth: 210 }}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className="form-select form-select-sm text-start d-flex align-items-center justify-content-between"
        aria-expanded={open}
      >
        <span className="text-truncate">{selectedLabel}</span>
      </button>

      {open && (
        <div
          className="position-absolute end-0 mt-1 bg-white border rounded shadow-sm"
          style={{ width: 280, zIndex: 1050 }}
        >
          {/* Search input di atas grid */}
          <div className="p-2 border-bottom bg-light">
            <input
              ref={inputRef}
              type="text"
              className="form-control form-control-sm"
              placeholder={searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {/* Grid Table list */}
          <div style={{ maxHeight: 240, overflowY: "auto" }}>
            <table className="table table-sm table-hover mb-0" style={{ fontSize: "0.85rem" }}>
              <tbody>
                <tr
                  role="button"
                  className={!value ? "table-primary" : ""}
                  onClick={() => handleSelect("")}
                >
                  <td className="px-2 py-1 text-muted">{placeholder}</td>
                </tr>

                {filteredOptions.length === 0 ? (
                  <tr>
                    <td className="px-2 py-3 text-center text-muted">
                      Tidak ditemukan
                    </td>
                  </tr>
                ) : (
                  filteredOptions.map((opt) => {
                    const isSelected = String(opt.value) === String(value);
                    return (
                      <tr
                        key={String(opt.value)}
                        role="button"
                        className={isSelected ? "table-primary fw-semibold" : ""}
                        onClick={() => handleSelect(String(opt.value))}
                      >
                        <td className="px-2 py-1">{opt.label}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default SearchableFilterSelect;
