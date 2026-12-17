// ============================================================
// Module  : Employee
// File    : src/modules/employee/service.ts
//
// Purpose :
// Service layer komunikasi REST/JSON API ke backend Go
// menggunakan helper apiGet / apiPost / apiPut / apiDelete.
// ============================================================

import { apiDelete, apiGet, apiPost, apiPut } from "../../../services/api";
import type { MasterQueryParams, PaginatedResponse } from "../../../types/master";
import type {
  CreateBackgroundInput,
  Employee,
  EmployeeBackground,
  EmployeeFormValues,
} from "./types";

import { toRfc3339Date } from "../../../utils/datetime";

const ENDPOINT = "/employee";

type RawEmployeeItem = Record<string, unknown>;

interface RawEmployeeAPIResponse {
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

function normalizeGender(raw: unknown): "L" | "P" | "" {
  const val = cleanStr(raw).toLowerCase();
  if (!val) return "";
  if (
    val === "l" ||
    val === "laki-laki" ||
    val === "laki" ||
    val === "male" ||
    val === "m"
  ) {
    return "L";
  }
  if (
    val === "p" ||
    val === "perempuan" ||
    val === "wanita" ||
    val === "female" ||
    val === "f"
  ) {
    return "P";
  }
  return "";
}

function normalizeEmployeeStatus(raw: unknown): string {
  const val = cleanStr(raw).toLowerCase();
  if (!val) return "";
  if (val === "tetap" || val === "pkwtt" || val === "permanent") {
    return "Tetap";
  }
  if (val === "kontrak" || val === "pkwt" || val === "contract") {
    return "Kontrak";
  }
  if (
    val === "harian lepas" ||
    val === "harian" ||
    val === "harian_lepas" ||
    val === "daily"
  ) {
    return "Harian Lepas";
  }
  if (val === "borongan") {
    return "Borongan";
  }
  if (val === "magang" || val === "intern" || val === "internship") {
    return "Magang";
  }
  return cleanStr(raw);
}

function normalizeStatusLabel(raw: unknown): "Active" | "Inactive" {
  if (typeof raw === "boolean") {
    return raw ? "Active" : "Inactive";
  }
  const val = cleanStr(raw).toLowerCase();
  if (
    val === "inactive" ||
    val === "nonaktif" ||
    val === "0" ||
    val === "false"
  ) {
    return "Inactive";
  }
  return "Active";
}

function parseIdValue(raw: unknown): number | string | null {
  const str = cleanStr(raw);
  if (!str) return null;
  const num = Number(str);
  return Number.isFinite(num) && num > 0 ? num : str;
}

function extractRawList(payload: unknown): RawEmployeeItem[] {
  if (Array.isArray(payload)) {
    return payload as RawEmployeeItem[];
  }

  if (!payload || typeof payload !== "object") {
    return [];
  }

  const p = payload as RawEmployeeAPIResponse & Record<string, unknown>;

  if (Array.isArray(p.data)) {
    return p.data as RawEmployeeItem[];
  }

  if (p.data && typeof p.data === "object") {
    const inner = p.data as Record<string, unknown>;
    for (const key of ["rows", "items", "employees", "list", "data"]) {
      if (Array.isArray(inner[key])) {
        return inner[key] as RawEmployeeItem[];
      }
    }
  }

  for (const key of ["rows", "items", "employees", "list"]) {
    if (Array.isArray(p[key])) {
      return p[key] as RawEmployeeItem[];
    }
  }

  return [];
}

function extractItem(res: unknown): RawEmployeeItem {
  if (
    res &&
    typeof res === "object" &&
    "data" in res &&
    (res as { data?: unknown }).data &&
    typeof (res as { data?: unknown }).data === "object"
  ) {
    return (res as { data: RawEmployeeItem }).data;
  }
  return (res as RawEmployeeItem) ?? {};
}

function normalizeEmployee(raw: RawEmployeeItem): Employee {
  return {
    id: (raw.ID ?? raw.id ?? "") as number | string,
    code: cleanStr(raw.EmployeeCode ?? raw.employee_code ?? raw.code),
    name: cleanStr(raw.EmployeeName ?? raw.employee_name ?? raw.name),
    nik: cleanStr(
      raw.IdentityNo ?? raw.identity_no ?? raw.NIK ?? raw.nik
    ),
    birth_place: cleanStr(
      raw.PlaceOfBirth ?? raw.place_of_birth ?? raw.BirthPlace ?? raw.birth_place
    ),
    birth_date: cleanStr(
      raw.DateOfBirth ?? raw.date_of_birth ?? raw.BirthDate ?? raw.birth_date
    ),
    division_id: (raw.DivisionID ?? raw.division_id ?? "") as number | string,
    division_name:
      cleanStr(raw.DivisionName ?? raw.division_name ?? raw.division) || "-",
    position_id: (raw.PositionID ?? raw.position_id ?? "") as number | string,
    position_name:
      cleanStr(raw.PositionName ?? raw.position_name ?? raw.position) || "-",
    gender: normalizeGender(raw.Gender ?? raw.gender ?? raw.sex ?? raw.Sex),
    employee_status: normalizeEmployeeStatus(
      raw.EmployeeStatus ??
        raw.employee_status ??
        raw.EmploymentStatus ??
        raw.employment_status
    ),
    status: normalizeStatusLabel(
      raw.IsActive ??
        raw.is_active ??
        raw.ActiveStatus ??
        raw.active_status ??
        raw.status
    ),
    join_date: cleanStr(raw.JoinDate ?? raw.join_date),
    end_date: cleanStr(raw.EndDate ?? raw.end_date),
    email: cleanStr(raw.GoogleEmail ?? raw.google_email ?? raw.email),
    phone: cleanStr(raw.Phone ?? raw.phone),
    address: cleanStr(raw.Address ?? raw.address),
    photo_url: cleanStr(raw.Photo ?? raw.photo ?? raw.photo_url),
    created_at: cleanStr(raw.CreatedAt ?? raw.created_at),
    updated_at: cleanStr(raw.UpdatedAt ?? raw.updated_at),
  };
}

// Foto TIDAK ikut payload JSON. Foto hanya berubah lewat
// uploadEmployeePhoto (POST /employee/:id/photo).
function buildEmployeePayload(
  values: EmployeeFormValues
): Record<string, unknown> {
  const rec = values as unknown as Record<string, unknown>;

  const employeeCode = cleanStr(rec.employee_code ?? rec.code);
  const employeeName = cleanStr(rec.employee_name ?? rec.name);
  const divisionId = parseIdValue(rec.division_id);
  const positionId = parseIdValue(rec.position_id);
  const activeStatus = normalizeStatusLabel(rec.is_active ?? rec.status);

  return {
    employee_code: employeeCode,
    employee_name: employeeName,
    identity_no: cleanStr(rec.nik ?? rec.identity_no),
    address: cleanStr(rec.address),
    place_of_birth: cleanStr(rec.birth_place ?? rec.place_of_birth),
    date_of_birth: toRfc3339Date(rec.birth_date ?? rec.date_of_birth),
    division_id: divisionId,
    position_id: positionId,
    employee_status: cleanStr(rec.employee_status),
    join_date: toRfc3339Date(rec.join_date),
    end_date: toRfc3339Date(rec.end_date),
    active_status: activeStatus,
    gender: cleanStr(rec.gender),
    google_email: cleanStr(rec.google_email ?? rec.email),
  };
}

export async function fetchEmployees(
  params: MasterQueryParams
): Promise<PaginatedResponse<Employee>> {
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

  const payload = await apiGet<RawEmployeeAPIResponse | RawEmployeeItem[]>(
    ENDPOINT,
    {
      params: queryParams,
    }
  );

  const rawList = extractRawList(payload);
  const rows = rawList.map((item) => normalizeEmployee(item));
  const meta = !Array.isArray(payload) ? payload?.meta : undefined;
  const totalRows = meta?.total_rows ?? rows.length;

  return {
    data: rows,
    totalRows,
    page: meta?.page ?? params.page,
    limit: meta?.limit ?? params.limit,
  };
}

export async function createEmployee(
  values: EmployeeFormValues,
  photoFile?: File | null
): Promise<Employee> {
  const res = await apiPost<RawEmployeeItem | { data?: RawEmployeeItem }>(
    ENDPOINT,
    buildEmployeePayload(values)
  );

  const created = normalizeEmployee(extractItem(res));

  if (photoFile instanceof File && created.id !== "") {
    return uploadEmployeePhoto(created.id, photoFile);
  }
  return created;
}

export async function updateEmployee(
  id: string | number,
  values: EmployeeFormValues,
  photoFile?: File | null
): Promise<Employee> {
  const res = await apiPut<RawEmployeeItem | { data?: RawEmployeeItem }>(
    `${ENDPOINT}/${id}`,
    buildEmployeePayload(values)
  );

  const updated = normalizeEmployee(extractItem(res));

  if (photoFile instanceof File) {
    return uploadEmployeePhoto(id, photoFile);
  }
  return updated;
}

// Mengirim data lengkap karena backend menulis ulang semua kolom
// pada PUT. Foto tidak dikirim.
export async function bulkUpdateEmployeeStatus(
  rows: Employee[],
  status: "Active" | "Inactive"
): Promise<void> {
  if (rows.length === 0) return;

  await Promise.all(
    rows.map((row) =>
      apiPut<unknown>(`${ENDPOINT}/${row.id}`, {
        employee_code: cleanStr(row.code),
        employee_name: cleanStr(row.name),
        identity_no: cleanStr(row.nik),
        address: cleanStr(row.address),
        place_of_birth: cleanStr(row.birth_place),
        date_of_birth: toRfc3339Date(row.birth_date),
        division_id: parseIdValue(row.division_id),
        position_id: parseIdValue(row.position_id),
        employee_status: cleanStr(row.employee_status),
        join_date: toRfc3339Date(row.join_date),
        end_date: toRfc3339Date(row.end_date),
        gender: cleanStr(row.gender),
        active_status: status,
        google_email: cleanStr(row.email),
      })
    )
  );
}

export async function deleteEmployee(id: string | number): Promise<void> {
  await apiDelete<unknown>(`${ENDPOINT}/${id}`);
}

export async function uploadEmployeePhoto(
  id: string | number,
  photoFile: File
): Promise<Employee> {
  const fd = new FormData();
  fd.append("photo", photoFile);
  const res = await apiPost<RawEmployeeItem | { data?: RawEmployeeItem }>(
    `${ENDPOINT}/${id}/photo`,
    fd
  );
  return normalizeEmployee(extractItem(res));
}

// --- Sub-resource Backgrounds ---

export async function fetchEmployeeBackgrounds(
  employeeId: string | number
): Promise<EmployeeBackground[]> {
  const res = await apiGet<{ data?: EmployeeBackground[] } | EmployeeBackground[]>(
    `${ENDPOINT}/${employeeId}/backgrounds`
  );
  if (Array.isArray(res)) return res;
  return Array.isArray(res?.data) ? res.data : [];
}

export async function createEmployeeBackground(
  employeeId: string | number,
  input: CreateBackgroundInput
): Promise<EmployeeBackground> {
  let payload: FormData | Omit<CreateBackgroundInput, "documentFile">;
  if (input.documentFile) {
    const fd = new FormData();
    fd.append("category", input.category);
    fd.append("institution_name", input.institution_name);
    fd.append("title", input.title);
    fd.append("start_date", input.start_date);
    if (input.location) fd.append("location", input.location);
    if (input.credential_number)
      fd.append("credential_number", input.credential_number);
    if (input.descript) fd.append("descript", input.descript);
    if (input.end_date) fd.append("end_date", input.end_date);
    fd.append("document", input.documentFile);
    payload = fd;
  } else {
    const { documentFile: _ignored, ...rest } = input;
    payload = rest;
  }

  const res = await apiPost<{ data?: EmployeeBackground } | EmployeeBackground>(
    `${ENDPOINT}/${employeeId}/backgrounds`,
    payload
  );
  if (res && typeof res === "object" && "data" in res && res.data) {
    return res.data;
  }
  return res as EmployeeBackground;
}

export async function deleteEmployeeBackground(
  employeeId: string | number,
  backgroundId: string | number
): Promise<void> {
  await apiDelete<unknown>(
    `${ENDPOINT}/${employeeId}/backgrounds/${backgroundId}`
  );
}