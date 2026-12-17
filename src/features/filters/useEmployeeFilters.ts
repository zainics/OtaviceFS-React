// ============================================================
// Module  : Employee
// File    : src/features/filters/useEmployeeFilters.ts
//
// Purpose :
// Hook penghubung data cache Divisi dan Jabatan dengan
// konfigurasi filter pada halaman daftar Employee.
// ============================================================

import { useEffect, useMemo, useState } from "react";
import { fetchDivisionOptions } from "../../modules/hr/division/service";
import type { DivisionItem } from "../../modules/hr/division/types";
import { buildEmployeeFilters } from "../../modules/hr/employee/config";
import type { MasterFilterOption } from "../../types/master";
import { usePositionFilterOptions } from "./usePositionFilterOptions";

export function useEmployeeFilters(
  selectedFilterKey: string
): MasterFilterOption[] {
  const [divisions, setDivisions] = useState<DivisionItem[]>([]);
  const { options: positions } = usePositionFilterOptions(selectedFilterKey);

  useEffect(() => {
    if (selectedFilterKey !== "division") {
      return;
    }

    let active = true;

    fetchDivisionOptions()
      .then((items: DivisionItem[]) => {
        if (active) {
          setDivisions(items);
        }
      })
      .catch(() => {
        // Biarkan opsi kosong bila endpoint belum tersedia
      });

    return () => {
      active = false;
    };
  }, [selectedFilterKey]);

  return useMemo(
    () => buildEmployeeFilters(divisions, positions),
    [divisions, positions]
  );
}