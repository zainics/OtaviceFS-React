// ============================================================
// Module  : Attendance
// File    : src/modules/attendance/service.ts
//
// Purpose :
// Service layer komunikasi REST/JSON API ke backend Go
// untuk modul Attendance (/api/attendance).
// ============================================================

import { apiDelete, apiGet, apiPost, apiPut } from "../../../services/api";
import type { MasterQueryParams, PaginatedResponse } from "../../../types/master";
import type { Attendance, AttendanceFormValues } from "./types";

const ENDPOINT = "/attendance";

type RawAttendanceItem = Record<string, unknown>;

interface RawAttendanceAPIResponse {
  success?: boolean;
  message?: string;
  data?: unknown;
  totalRows?: number;
  page?: number;
  limit?: number;
  meta?: {
    page?: number;
    limit?: number;
    total_rows?: number;
  };
}

function cleanStr(val: unknown): string {
  return String(val ?? "").trim();
}

function extractRawList(payload: unknown): RawAttendanceItem[] {
  if (Array.isArray(payload)) {
    return payload as RawAttendanceItem[];
  }
  if (!payload || typeof payload !== "object") {
    return [];
  }

  const p = payload as RawAttendanceAPIResponse & Record<string, unknown>;
  if (Array.isArray(p.data)) {
    return p.data as RawAttendanceItem[];
  }
  if (p.data && typeof p.data === "object") {
    const inner = p.data as Record<string, unknown>;
    for (const key of ["rows", "items", "attendances", "list", "data"]) {
      if (Array.isArray(inner[key])) {
        return inner[key] as RawAttendanceItem[];
      }
    }
  }
  for (const key of ["rows", "items", "attendances", "list"]) {
    if (Array.isArray(p[key])) {
      return p[key] as RawAttendanceItem[];
    }
  }
  return [];
}

function extractItem(res: unknown): RawAttendanceItem {
  if (
    res &&
    typeof res === "object" &&
    "data" in res &&
    (res as { data?: unknown }).data &&
    typeof (res as { data?: unknown }).data === "object"
  ) {
    return (res as { data: RawAttendanceItem }).data;
  }
  return (res as RawAttendanceItem) ?? {};
}

function normalizeDateOnly(rawVal: unknown): string {
  const s = cleanStr(rawVal);
  if (!s) return "";
  return s.length >= 10 && s[4] === "-" && s[7] === "-" ? s.slice(0, 10) : s;
}

function normalizeAttendance(raw: RawAttendanceItem): Attendance {
  const attType = cleanStr(
    raw.AttendanceType ??
      raw.attendance_type ??
      raw.AttendaneType ??
      raw.attendane_type
  );

  return {
    id: (raw.ID ?? raw.id ?? "") as number | string,
    working_date: normalizeDateOnly(raw.WorkingDate ?? raw.working_date),
    employee_id: (raw.EmployeeID ?? raw.employee_id ?? "") as number | string,
    employee_code: cleanStr(raw.EmployeeCode ?? raw.employee_code),
    employee_name: cleanStr(
      raw.EmployeeName ?? raw.employee_name ?? raw.Name ?? raw.name
    ),
    division_name: cleanStr(raw.DivisionName ?? raw.division_name),
    project_name: cleanStr(raw.ProjectName ?? raw.project_name),
    shift_code: cleanStr(raw.ShiftCode ?? raw.shift_code),
    shift_name: cleanStr(raw.ShiftName ?? raw.shift_name),
    shift_begin: cleanStr(raw.ShiftBegin ?? raw.shift_begin),
    shift_end: cleanStr(raw.ShiftEnd ?? raw.shift_end),
    check_in: cleanStr(raw.CheckIn ?? raw.check_in),
    check_out: cleanStr(raw.CheckOut ?? raw.check_out),
    ot_in: cleanStr(raw.OtIn ?? raw.ot_in),
    ot_out: cleanStr(raw.OtOut ?? raw.ot_out),
    attendance_type: attType,
    attendane_type: attType,
    attendance_status: cleanStr(
      raw.AttendanceStatus ?? raw.attendance_status
    ),
    attendance_status_name: cleanStr(
      raw.AttendanceStatusName ??
        raw.attendance_status_name ??
        raw.StatusName ??
        raw.status_name
    ),
    descript: cleanStr(raw.Descript ?? raw.descript ?? raw.description),
    created_at: cleanStr(raw.CreatedAt ?? raw.created_at),
    updated_at: cleanStr(raw.UpdatedAt ?? raw.updated_at),
  };
}

function buildAttendancePayload(
  values: AttendanceFormValues
): Record<string, unknown> {
  const rec = values as unknown as Record<string, unknown>;
  const rawEmpId = cleanStr(rec.employee_id);
  const numericEmpId = Number(rawEmpId);
  const attType = cleanStr(rec.attendance_type ?? rec.attendane_type);

  return {
    working_date: normalizeDateOnly(rec.working_date),
    employee_id:
      rawEmpId !== "" && !Number.isNaN(numericEmpId) ? numericEmpId : rawEmpId,
    shift_code: cleanStr(rec.shift_code),
    shift_begin: cleanStr(rec.shift_begin),
    shift_end: cleanStr(rec.shift_end),
    check_in: cleanStr(rec.check_in),
    check_out: cleanStr(rec.check_out),
    ot_in: cleanStr(rec.ot_in),
    ot_out: cleanStr(rec.ot_out),
    attendance_type: attType,
    attendane_type: attType,
    attendance_status: cleanStr(rec.attendance_status).toUpperCase(),
    descript: cleanStr(rec.descript ?? rec.description),
  };
}

export async function fetchAttendances(
  params: MasterQueryParams
): Promise<PaginatedResponse<Attendance>> {
  const queryParams: Record<string, string | number> = {
    page: params.page,
    limit: params.limit,
  };

  if (cleanStr(params.keyword)) queryParams.keyword = cleanStr(params.keyword);
  if (cleanStr(params.filter)) queryParams.filter = cleanStr(params.filter);
  if (cleanStr(params.filterVal)) {
    queryParams.filter_val = cleanStr(params.filterVal);
  }
  if (cleanStr(params.sort)) queryParams.sort = cleanStr(params.sort);
  if (cleanStr(params.order)) queryParams.order = cleanStr(params.order);

  const payload = await apiGet<RawAttendanceAPIResponse | RawAttendanceItem[]>(
    ENDPOINT,
    { params: queryParams }
  );

  const rawList = extractRawList(payload);
  const rows = rawList.map((item) => normalizeAttendance(item));
  const meta = !Array.isArray(payload) ? payload?.meta : undefined;
  const totalFromRoot = !Array.isArray(payload) ? payload?.totalRows : undefined;

  return {
    data: rows,
    totalRows: totalFromRoot ?? meta?.total_rows ?? rows.length,
    page: (!Array.isArray(payload) ? payload?.page : undefined) ?? meta?.page ?? params.page,
    limit: (!Array.isArray(payload) ? payload?.limit : undefined) ?? meta?.limit ?? params.limit,
  };
}

export async function createAttendance(
  values: AttendanceFormValues
): Promise<Attendance> {
  const res = await apiPost<RawAttendanceItem | { data?: RawAttendanceItem }>(
    ENDPOINT,
    buildAttendancePayload(values)
  );
  return normalizeAttendance(extractItem(res));
}

export async function updateAttendance(
  id: string | number,
  values: AttendanceFormValues
): Promise<Attendance> {
  const res = await apiPut<RawAttendanceItem | { data?: RawAttendanceItem }>(
    `${ENDPOINT}/${id}`,
    buildAttendancePayload(values)
  );
  return normalizeAttendance(extractItem(res));
}

export async function deleteAttendance(id: string | number): Promise<void> {
  await apiDelete<unknown>(`${ENDPOINT}/${id}`);
}
