// ============================================================
// Module  : Position
// File    : src/modules/hr/position/service.ts
//
// Purpose :
// Service layer komunikasi REST/JSON API ke backend Go
// untuk modul Position.
// ============================================================

import { apiDelete, apiGet, apiPost, apiPut } from "../../../services/api";
import type { MasterQueryParams, PaginatedResponse } from "../../../types/master";
import type { Position, PositionFormValues, PositionItem } from "./types";

const ENDPOINT = "/position";
const OPTIONS_ENDPOINT = "/positions";

type RawPositionItem = Record<string, unknown>;

interface RawPositionAPIResponse {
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

function extractRawList(payload: unknown): RawPositionItem[] {
  if (Array.isArray(payload)) {
    return payload as RawPositionItem[];
  }

  if (!payload || typeof payload !== "object") {
    return [];
  }

  const p = payload as RawPositionAPIResponse & Record<string, unknown>;

  if (Array.isArray(p.data)) {
    return p.data as RawPositionItem[];
  }

  if (p.data && typeof p.data === "object") {
    const inner = p.data as Record<string, unknown>;
    for (const key of ["rows", "items", "positions", "list", "data"]) {
      if (Array.isArray(inner[key])) {
        return inner[key] as RawPositionItem[];
      }
    }
  }

  for (const key of ["rows", "items", "positions", "list"]) {
    if (Array.isArray(p[key])) {
      return p[key] as RawPositionItem[];
    }
  }

  return [];
}

function extractItem(res: unknown): RawPositionItem {
  if (
    res &&
    typeof res === "object" &&
    "data" in res &&
    (res as { data?: unknown }).data &&
    typeof (res as { data?: unknown }).data === "object"
  ) {
    return (res as { data: RawPositionItem }).data;
  }
  return (res as RawPositionItem) ?? {};
}

function normalizePosition(raw: RawPositionItem): Position {
  const positionName = cleanStr(
    raw.PositionName ?? raw.position_name ?? raw.Name ?? raw.name
  );
  return {
    id: (raw.ID ?? raw.id ?? "") as number | string,
    position_name: positionName,
    name: positionName,
    descript: cleanStr(raw.Descript ?? raw.descript ?? raw.description),
    created_at: cleanStr(raw.CreatedAt ?? raw.created_at),
    updated_at: cleanStr(raw.UpdatedAt ?? raw.updated_at),
  };
}

function buildPositionPayload(
  values: PositionFormValues
): Record<string, unknown> {
  const rec = values as unknown as Record<string, unknown>;
  const positionName = cleanStr(rec.position_name ?? rec.name);
  return {
    position_name: positionName,
    descript: cleanStr(rec.descript ?? rec.description),
  };
}

export async function fetchPositionOptions(): Promise<PositionItem[]> {
  const payload = await apiGet<RawPositionAPIResponse | RawPositionItem[]>(
    OPTIONS_ENDPOINT
  );
  return extractRawList(payload).map((raw) => ({
    id: (raw.ID ?? raw.id ?? "") as number | string,
    name: cleanStr(raw.Name ?? raw.name ?? raw.PositionName ?? raw.position_name),
    descript: cleanStr(raw.Descript ?? raw.descript),
  }));
}

export async function fetchPositions(
  params: MasterQueryParams
): Promise<PaginatedResponse<Position>> {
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

  const payload = await apiGet<RawPositionAPIResponse | RawPositionItem[]>(
    ENDPOINT,
    { params: queryParams }
  );

  const rawList = extractRawList(payload);
  const rows = rawList.map((item) => normalizePosition(item));
  const meta = !Array.isArray(payload) ? payload?.meta : undefined;
  const totalRows = meta?.total_rows ?? rows.length;

  return {
    data: rows,
    totalRows,
    page: meta?.page ?? params.page,
    limit: meta?.limit ?? params.limit,
  };
}

export async function createPosition(
  values: PositionFormValues
): Promise<Position> {
  const res = await apiPost<RawPositionItem | { data?: RawPositionItem }>(
    ENDPOINT,
    buildPositionPayload(values)
  );
  return normalizePosition(extractItem(res));
}

export async function updatePosition(
  id: string | number,
  values: PositionFormValues
): Promise<Position> {
  const res = await apiPut<RawPositionItem | { data?: RawPositionItem }>(
    `${ENDPOINT}/${id}`,
    buildPositionPayload(values)
  );
  return normalizePosition(extractItem(res));
}

export async function deletePosition(id: string | number): Promise<void> {
  await apiDelete<unknown>(`${ENDPOINT}/${id}`);
}