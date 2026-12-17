// ============================================================
// Module  : Employee
// File    : src/features/filters/useEmployeeFormFields.ts
//
// Purpose :
// Hook penghubung data master Divisi dan Jabatan ke konfigurasi
// field form Create/Edit pada modul Employee.
//
// Alur utama:
// 1. Memanfaatkan useDivisionFilterOptions("division") &
//    usePositionFilterOptions("position") agar data master ter-load otomatis
// 2. Mengubah DivisionItem[] & PositionItem[] menjadi SelectOption[]
// 3. Menghasilkan array MasterFieldConfig<EmployeeFormValues> via buildEmployeeFormFields
// ============================================================

import { useMemo } from "react";
import { buildEmployeeFormFields } from "../../modules/hr/employee/config";
import type { EmployeeFormValues } from "../../modules/hr/employee/types";
import type { MasterFieldConfig, SelectOption } from "../../types/master";
import { useDivisionFilterOptions } from "./useDivisionFilterOptions";
import { usePositionFilterOptions } from "./usePositionFilterOptions";

export function useEmployeeFormFields(): MasterFieldConfig<EmployeeFormValues>[] {
  // --- Ambil daftar Divisi dan Jabatan melalui hook cache yang sudah ada ---
  const { options: divisionItems } = useDivisionFilterOptions("division");
  const { options: positionItems } = usePositionFilterOptions("position");

  // --- Mapping data Divisi menjadi SelectOption ({ value, label }) ---
  const divisionOptions: SelectOption[] = useMemo(
    () =>
      (divisionItems || []).map((div) => ({
        value: String(div.id),
        label: div.name,
      })),
    [divisionItems]
  );

  // --- Mapping data Jabatan menjadi SelectOption ({ value, label }) ---
  const positionOptions: SelectOption[] = useMemo(
    () =>
      (positionItems || []).map((pos) => ({
        value: String(pos.id),
        label: pos.name,
      })),
    [positionItems]
  );

  // --- Bangun ulang konfigurasi field form ketika daftar Divisi atau Jabatan berubah ---
  return useMemo(
    () =>
      buildEmployeeFormFields({
        divisionOptions,
        positionOptions,
      }),
    [divisionOptions, positionOptions]
  );
}

export default useEmployeeFormFields;