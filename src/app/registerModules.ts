// ============================================================
// Module  : App Core
// File    : src/app/registerModules.ts
//
// Purpose :
// Mendaftarkan modul-modul aktif ke dalam moduleRegistry.
// ============================================================
import attendanceModule from "../modules/attendance";
import logAttendanceModule from "../modules/attendance/log_attendance";
import shiftModule from "../modules/attendance/shift";
import divisionModule from "../modules/division";
import employeeModule from "../modules/employee";
import positionModule from "../modules/position";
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
