// ============================================================
// Module  : Employee
// File    : src/features/filters/useDivisionFilterOptions.ts
//
// Purpose :
// Hook pemuat data opsi Divisi (Division) untuk filter
// pada halaman daftar Employee.
// ============================================================

import { useEffect, useState } from "react";
import { fetchDivisionOptions } from "../../modules/hr/division/service";
import type { DivisionItem } from "../../modules/hr/division/types";

export function useDivisionFilterOptions(filterBy: string) {
  const [options, setOptions] = useState<DivisionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (filterBy !== "division") {
      setError("");
      return;
    }

    let active = true;
    setLoading(true);
    setError("");

    fetchDivisionOptions()
      .then((items: DivisionItem[]) => {
        if (active) setOptions(items);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : "Gagal memuat daftar divisi";
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filterBy]);

  return { options, loading, error };
}