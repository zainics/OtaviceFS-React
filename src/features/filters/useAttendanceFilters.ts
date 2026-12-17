// ============================================================
// Module  : Attendance Filters
// File    : src/features/filters/useAttendanceFilters.ts
//
// Purpose :
// Hook dan helper penyusun opsi filter Karyawan & Bulan untuk
// modul Kehadiran & Log Kehadiran.
// ============================================================

import { useEffect, useMemo, useState } from "react";
import { apiGet } from "../../services/api";
import type { MasterFilterOption, SelectOption } from "../../types/master";

export function buildMonthFilterOptions(monthsBack = 12): SelectOption[] {
  const options: SelectOption[] = [];
  const now = new Date();

  for (let i = 0; i < monthsBack; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    options.push({
      value: `${year}-${month}`,
      label: d.toLocaleDateString("id-ID", {
        month: "long",
        year: "numeric",
      }),
    });
  }

  return options;
}

export function buildEmployeeMonthFilterOptions(
  employeeOptions: SelectOption[],
  monthsBack = 12
): MasterFilterOption[] {
  return [
    {
      value: "employee",
      label: "Karyawan",
      values: employeeOptions,
    },
    {
      value: "month",
      label: "Bulan",
      values: buildMonthFilterOptions(monthsBack),
    },
  ];
}

export function useAttendanceFilters(
  selectedFilterKey: string,
  monthsBack = 12
): MasterFilterOption[] {
  const [employeeOptions, setEmployeeOptions] = useState<SelectOption[]>([]);

  useEffect(() => {
    if (selectedFilterKey !== "employee") {
      return;
    }

    let active = true;

    apiGet<Record<string, unknown>>("/employee", {
      params: { page: 1, limit: 200 },
    })
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data)
          ? (res.data as Array<Record<string, unknown>>)
          : [];

        const mapped: SelectOption[] = list
          .map((emp) => {
            const id = emp.id ?? emp.employee_id;
            const name =
              emp.full_name ??
              emp.employee_name ??
              emp.name ??
              `Karyawan #${String(id ?? "")}`;
            if (id === undefined || id === null || String(id).trim() === "") {
              return null;
            }
            return {
              value: String(id),
              label: String(name),
            };
          })
          .filter((item): item is SelectOption => item !== null);

        setEmployeeOptions(mapped);
      })
      .catch(() => {
        if (active) {
          setEmployeeOptions([]);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedFilterKey]);

  return useMemo(
    () => buildEmployeeMonthFilterOptions(employeeOptions, monthsBack),
    [employeeOptions, monthsBack]
  );
}
