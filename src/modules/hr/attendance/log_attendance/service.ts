// ============================================================
// Module  : Log Attendance (Log Kehadiran)
// File    : src/modules/attendance/log_attendance/service.ts
//
// Purpose :
// Layanan komunikasi REST API (fetch, create, update, delete)
// untuk modul Log Kehadiran.
// ============================================================

import { apiDelete, apiGet, apiPost, apiPut } from "../../../../services/api";
import type { MasterQueryParams, PaginatedResponse } from "../../../../types/master";
import type { LogAttendance, LogAttendanceFormValues } from "./types";

const BASE_URL = "/log-attendance";

export interface LogAttendanceMutationResponse {
  message: string;
  data?: LogAttendance;
}

function toPayload(values: LogAttendanceFormValues) {
  const verifyTrimmed = String(values.verify ?? "").trim();
  const statusTrimmed = String(values.scan_status ?? "").trim();

  const verifyNum = verifyTrimmed === "" ? null : Number(verifyTrimmed);
  const statusNum = statusTrimmed === "" ? null : Number(statusTrimmed);

  return {
    device_sn: String(values.device_sn ?? "").trim(),
    scan_date: String(values.scan_date ?? "").trim(),
    verify: verifyNum !== null && Number.isFinite(verifyNum) ? verifyNum : null,
    scan_status:
      statusNum !== null && Number.isFinite(statusNum) ? statusNum : null,
    work_code: String(values.work_code ?? "").trim(),
    scan_photo: String(values.scan_photo ?? "").trim(),
  };
}

export async function fetchLogAttendances(
  params: MasterQueryParams
): Promise<PaginatedResponse<LogAttendance>> {
  const res = await apiGet<Record<string, unknown>>(BASE_URL, {
    params: {
      page: params.page,
      limit: params.limit,
      keyword: params.keyword,
      filter: params.filter,
      filter_val: params.filterVal,
      sort: params.sort,
      order: params.order,
    },
  });

  const body = (res ?? {}) as Record<string, unknown>;
  const data = Array.isArray(body.data) ? (body.data as LogAttendance[]) : [];
  const totalRows = Number(body.totalRows ?? data.length) || 0;
  const page = Number(body.page ?? params.page ?? 1) || 1;
  const limit = Number(body.limit ?? params.limit ?? 10) || 10;

  return {
    data,
    totalRows,
    page,
    limit,
  };
}

export async function createLogAttendance(
  values: LogAttendanceFormValues
): Promise<LogAttendanceMutationResponse> {
  const res = await apiPost<Record<string, unknown>>(
    BASE_URL,
    toPayload(values)
  );
  const body = (res ?? {}) as Record<string, unknown>;
  return {
    message:
      typeof body.message === "string"
        ? body.message
        : "Data log kehadiran berhasil ditambahkan.",
    data: (body.data as LogAttendance | undefined) ?? undefined,
  };
}

export async function updateLogAttendance(
  id: string | number,
  values: LogAttendanceFormValues
): Promise<LogAttendanceMutationResponse> {
  const res = await apiPut<Record<string, unknown>>(
    `${BASE_URL}/${id}`,
    toPayload(values)
  );
  const body = (res ?? {}) as Record<string, unknown>;
  return {
    message:
      typeof body.message === "string"
        ? body.message
        : "Data log kehadiran berhasil diperbarui.",
    data: (body.data as LogAttendance | undefined) ?? undefined,
  };
}

export async function deleteLogAttendance(
  id: string | number
): Promise<LogAttendanceMutationResponse> {
  const res = await apiDelete<Record<string, unknown>>(`${BASE_URL}/${id}`);
  const body = (res ?? {}) as Record<string, unknown>;
  return {
    message:
      typeof body.message === "string"
        ? body.message
        : "Data log kehadiran berhasil dihapus.",
  };
}
