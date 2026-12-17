// ============================================================
// Module  : Log Attendance
// File    : src/modules/attendance/log_attendance/index.ts
//
// Purpose :
// Definisi modul Log Attendance yang mendaftarkan konfigurasi
// master CRUD dan service API ke registry aplikasi.
// ============================================================

import {
  buildEmployeeMonthFilterOptions,
  useAttendanceFilters,
} from "../../../../features/filters/useAttendanceFilters";
import type { AppModuleDefinition } from "../../../../types/module";
import {
  buildLogAttendanceFormFields,
  EMPTY_LOG_ATTENDANCE_FORM,
  mapLogAttendanceToForm,
} from "./config";
import { LOG_ATTENDANCE_COLUMNS } from "./helpers";
import {
  createLogAttendance,
  deleteLogAttendance,
  fetchLogAttendances,
  updateLogAttendance,
} from "./service";
import type { LogAttendance, LogAttendanceFormValues } from "./types";

export { LOG_ATTENDANCE_COLUMNS };

export const logAttendanceModule: AppModuleDefinition<
  LogAttendance,
  LogAttendanceFormValues
> = {
  key: "hr.log_attendance",
  groupKey: "hr",
  label: "Log Kehadiran",
  path: "/log-attendance",
  icon: "bi-fingerprint",
  order: 6,

  master: {
    title: "Log Kehadiran",
    description: "Kelola data log pemindaian mesin absensi.",
    createButtonLabel: "Add New",
    searchPlaceholder: "Cari data...",
    hideSearch: true,

    columns: LOG_ATTENDANCE_COLUMNS,
    formFields: buildLogAttendanceFormFields(),
    emptyFormValues: EMPTY_LOG_ATTENDANCE_FORM,

    filters: buildEmployeeMonthFilterOptions([]),
    useDynamicFilters: useAttendanceFilters,

    defaultSort: "scan_date",
    defaultOrder: "desc",
    defaultLimit: 10,

    mapRowToForm: mapLogAttendanceToForm,
    fetchList: fetchLogAttendances,
    createItem: createLogAttendance,
    updateItem: updateLogAttendance,
    deleteItem: deleteLogAttendance,
  },
};

export default logAttendanceModule;
export * from "./types";
export * from "./service";
export * from "./config";
