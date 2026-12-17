// ============================================================
// Module  : App Core
// File    : src/app/registerModules.ts
//
// Purpose :
// Mendaftarkan modul-modul aktif ke dalam moduleRegistry.
// ============================================================
import attendanceModule from "../modules/hr/attendance";
import logAttendanceModule from "../modules/hr/attendance/log_attendance";
import shiftModule from "../modules/hr/attendance/shift";
import divisionModule from "../modules/hr/division";
import employeeModule from "../modules/hr/employee";
import positionModule from "../modules/hr/position";
import { registerModules } from "./moduleRegistry";

let isRegistered = false;

export function initModules(): void {
  if (isRegistered) return;
  isRegistered = true;

  registerModules([
    employeeModule,
    divisionModule,
    positionModule,
    shiftModule,
    attendanceModule,
    logAttendanceModule,
  ]);
}
