// ============================================================
// Module  : Shift (Jadwal Kerja)
// File    : src/modules/attendance/shift/service.ts
//
// Purpose :
// Layanan komunikasi REST API (fetch, create, update, delete)
// untuk modul Jadwal Kerja.
// ============================================================

import { apiDelete, apiGet, apiPost, apiPut } from "../../../../services/api";
import type { MasterQueryParams, PaginatedResponse } from "../../../../types/master";
import type { Shift, ShiftFormValues } from "./types";

const BASE_URL = "/shift";

export interface ShiftMutationResponse {
  message: string;
  data?: Shift;
}

function toPayload(values: ShiftFormValues) {
  const tolInRaw = Number(String(values.tolerance_in ?? "0").trim());
  const tolOutRaw = Number(String(values.tolerance_out ?? "0").trim());

  return {
    shift_code: String(values.shift_code ?? "").trim(),
    shift_name: String(values.shift_name ?? "").trim(),
    shift_begin: String(values.shift_begin ?? "").trim(),
    shift_end: String(values.shift_end ?? "").trim(),
    tolerance_in: Number.isFinite(tolInRaw) && tolInRaw >= 0 ? tolInRaw : 0,
    tolerance_out: Number.isFinite(tolOutRaw) && tolOutRaw >= 0 ? tolOutRaw : 0,
    ot_in: String(values.ot_in ?? "").trim(),
    ot_out: String(values.ot_out ?? "").trim(),
  };
}

export async function fetchShifts(
  params: MasterQueryParams
): Promise<PaginatedResponse<Shift>> {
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
  const data = Array.isArray(body.data) ? (body.data as Shift[]) : [];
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

export async function createShift(
  values: ShiftFormValues
): Promise<ShiftMutationResponse> {
  const res = await apiPost<Record<string, unknown>>(BASE_URL, toPayload(values));
  const body = (res ?? {}) as Record<string, unknown>;
  return {
    message:
      typeof body.message === "string"
        ? body.message
        : "Data shift berhasil ditambahkan.",
    data: (body.data as Shift | undefined) ?? undefined,
  };
}

export async function updateShift(
  id: string | number,
  values: ShiftFormValues
): Promise<ShiftMutationResponse> {
  const res = await apiPut<Record<string, unknown>>(
    `${BASE_URL}/${id}`,
    toPayload(values)
  );
  const body = (res ?? {}) as Record<string, unknown>;
  return {
    message:
      typeof body.message === "string"
        ? body.message
        : "Data shift berhasil diperbarui.",
    data: (body.data as Shift | undefined) ?? undefined,
  };
}

export async function deleteShift(
  id: string | number
): Promise<ShiftMutationResponse> {
  const res = await apiDelete<Record<string, unknown>>(`${BASE_URL}/${id}`);
  const body = (res ?? {}) as Record<string, unknown>;
  return {
    message:
      typeof body.message === "string"
        ? body.message
        : "Data shift berhasil dihapus.",
  };
}
