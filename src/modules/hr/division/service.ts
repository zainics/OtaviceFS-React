// ============================================================
// Module  : Division
// File    : src/modules/division/service.ts
//
// Purpose :
// Service layer komunikasi REST/JSON API ke backend Go
// untuk modul Division.
// ============================================================

import { apiDelete, apiGet, apiPost, apiPut } from "../../../services/api";
import type { MasterQueryParams, PaginatedResponse } from "../../../types/master";
import type { Division, DivisionFormValues, DivisionItem } from "./types";

const ENDPOINT = "/division";
const OPTIONS_ENDPOINT = "/divisions";

type RawDivisionItem = Record<string, unknown>;

interface RawDivisionAPIResponse {
  success?: boolean;
  message?: string;
  data?: unknown;
  meta?: {
    page?: number;
    limit?: number;
    total_rows?: number;
  };
}

function cleanStr(val: unknown): string {
  return String(val ?? "").trim();
}

function extractRawList(payload: unknown): RawDivisionItem[] {
  if (Array.isArray(payload)) {
    return payload as RawDivisionItem[];
  }

  if (!payload || typeof payload !== "object") {
    return [];
  }

  const p = payload as RawDivisionAPIResponse & Record<string, unknown>;

  if (Array.isArray(p.data)) {
    return p.data as RawDivisionItem[];
  }

  if (p.data && typeof p.data === "object") {
    const inner = p.data as Record<string, unknown>;
    for (const key of ["rows", "items", "divisions", "list", "data"]) {
      if (Array.isArray(inner[key])) {
        return inner[key] as RawDivisionItem[];
      }
    }
  }

  for (const key of ["rows", "items", "divisions", "list"]) {
    if (Array.isArray(p[key])) {
      return p[key] as RawDivisionItem[];
    }
  }

  return [];
}

function extractItem(res: unknown): RawDivisionItem {
  if (
    res &&
    typeof res === "object" &&
    "data" in res &&
    (res as { data?: unknown }).data &&
    typeof (res as { data?: unknown }).data === "object"
  ) {
    return (res as { data: RawDivisionItem }).data;
  }
  return (res as RawDivisionItem) ?? {};
}

function normalizeDivision(raw: RawDivisionItem): Division {
  const divisionName = cleanStr(
    raw.DivisionName ?? raw.division_name ?? raw.Name ?? raw.name
  );
  return {
    id: (raw.ID ?? raw.id ?? "") as number | string,
    division_name: divisionName,
    name: divisionName,
    descript: cleanStr(raw.Descript ?? raw.descript ?? raw.description),
    created_at: cleanStr(raw.CreatedAt ?? raw.created_at),
    updated_at: cleanStr(raw.UpdatedAt ?? raw.updated_at),
  };
}

function buildDivisionPayload(
  values: DivisionFormValues
): Record<string, unknown> {
  const rec = values as unknown as Record<string, unknown>;
  const divisionName = cleanStr(rec.division_name ?? rec.name);
  return {
    division_name: divisionName,
    descript: cleanStr(rec.descript ?? rec.description),
  };
}

export async function fetchDivisionOptions(): Promise<DivisionItem[]> {
  const payload = await apiGet<RawDivisionAPIResponse | RawDivisionItem[]>(
    OPTIONS_ENDPOINT
  );
  return extractRawList(payload).map((raw) => ({
    id: (raw.ID ?? raw.id ?? "") as number | string,
    name: cleanStr(raw.Name ?? raw.name ?? raw.DivisionName ?? raw.division_name),
    descript: cleanStr(raw.Descript ?? raw.descript),
  }));
}

export async function fetchDivisions(
  params: MasterQueryParams
): Promise<PaginatedResponse<Division>> {
  const queryParams: Record<string, string | number> = {
    page: params.page,
    limit: params.limit,
  };

  if (cleanStr(params.keyword)) {
    queryParams.keyword = cleanStr(params.keyword);
  }
  if (cleanStr(params.filter)) {
    queryParams.filter = cleanStr(params.filter);
  }
  if (cleanStr(params.filterVal)) {
    queryParams.filter_val = cleanStr(params.filterVal);
  }
  if (cleanStr(params.sort)) {
    queryParams.sort = cleanStr(params.sort);
  }
  if (cleanStr(params.order)) {
    queryParams.order = cleanStr(params.order);
  }

  const payload = await apiGet<RawDivisionAPIResponse | RawDivisionItem[]>(
    ENDPOINT,
    { params: queryParams }
  );

  const rawList = extractRawList(payload);
  const rows = rawList.map((item) => normalizeDivision(item));
  const meta = !Array.isArray(payload) ? payload?.meta : undefined;
  const totalRows = meta?.total_rows ?? rows.length;

  return {
    data: rows,
    totalRows,
    page: meta?.page ?? params.page,
    limit: meta?.limit ?? params.limit,
  };
}

export async function createDivision(
  values: DivisionFormValues
): Promise<Division> {
  const res = await apiPost<RawDivisionItem | { data?: RawDivisionItem }>(
    ENDPOINT,
    buildDivisionPayload(values)
  );
  return normalizeDivision(extractItem(res));
}

export async function updateDivision(
  id: string | number,
  values: DivisionFormValues
): Promise<Division> {
  const res = await apiPut<RawDivisionItem | { data?: RawDivisionItem }>(
    `${ENDPOINT}/${id}`,
    buildDivisionPayload(values)
  );
  return normalizeDivision(extractItem(res));
}

export async function deleteDivision(id: string | number): Promise<void> {
  await apiDelete<unknown>(`${ENDPOINT}/${id}`);
}