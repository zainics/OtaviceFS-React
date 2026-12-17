// ============================================================
// Module  : Attendance
// File    : src/modules/attendance/index.ts
//
// Purpose :
// Definisi modul Attendance yang mendaftarkan konfigurasi
// master CRUD dan service API ke registry aplikasi.
// ============================================================

import {
  buildEmployeeMonthFilterOptions,
  useAttendanceFilters,
} from "../../../features/filters/useAttendanceFilters";
import type { AppModuleDefinition } from "../../../types/module";
import {
  buildAttendanceFormFields,
  EMPTY_ATTENDANCE_FORM,
  mapAttendanceToForm,
} from "./config";
import { ATTENDANCE_COLUMNS } from "./helpers";
import {
  createAttendance,
  deleteAttendance,
  fetchAttendances,
  updateAttendance,
} from "./service";
import type { Attendance, AttendanceFormValues } from "./types";

export { ATTENDANCE_COLUMNS };

export const attendanceModule: AppModuleDefinition<
  Attendance,
  AttendanceFormValues
> = {
  key: "hr.attendance",
  groupKey: "hr",
  label: "Kehadiran",
  path: "/attendance",
  icon: "bi-calendar-check",
  order: 5,

  master: {
    title: "Kehadiran",
    description: "Kelola data kehadiran karyawan.",
    createButtonLabel: "Add New",
    searchPlaceholder: "Cari data...",
    hideSearch: true,

    columns: ATTENDANCE_COLUMNS,
    formFields: buildAttendanceFormFields(),
    emptyFormValues: EMPTY_ATTENDANCE_FORM,

    filters: buildEmployeeMonthFilterOptions([]),
    useDynamicFilters: useAttendanceFilters,

    defaultSort: "working_date",
    defaultOrder: "desc",
    defaultLimit: 10,

    mapRowToForm: mapAttendanceToForm,
    fetchList: fetchAttendances,
    createItem: createAttendance,
    updateItem: updateAttendance,
    deleteItem: deleteAttendance,
  },
};

export default attendanceModule;
export * from "./types";
export * from "./service";
export * from "./config";
