// ============================================================
// Module  : Employee
// File    : src/features/filters/usePositionFilterOptions.ts
//
// Purpose :
// Hook pemuat data opsi Jabatan (Position) untuk filter
// pada halaman daftar Employee.
// ============================================================

import { useEffect, useState } from "react";
import { fetchPositionOptions } from "../../modules/hr/position/service";
import type { PositionItem } from "../../modules/hr/position/types";

export function usePositionFilterOptions(filterBy: string) {
  const [options, setOptions] = useState<PositionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (filterBy !== "position") {
      setError("");
      return;
    }

    let active = true;
    setLoading(true);
    setError("");

    fetchPositionOptions()
      .then((items: PositionItem[]) => {
        if (active) setOptions(items);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : "Gagal memuat daftar jabatan";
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