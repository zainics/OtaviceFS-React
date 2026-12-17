// ============================================================
// Module  : Employee
// File    : src/modules/employee/helpers.tsx
//
// Purpose :
// Kumpulan helper, konstanta, komponen avatar sel, dan
// definisi kolom tabel untuk modul Employee.
// ============================================================

import { useEffect, useState } from "react";
import type { MasterBulkAction, MasterColumnConfig } from "../../../types/master";
import type { Employee } from "./types";

function resolveApiOrigin(): string {
  const env = (
    import.meta as unknown as { env?: Record<string, string | undefined> }
  ).env;
  const raw = String(env?.VITE_API_BASE_URL ?? env?.VITE_API_URL ?? "")
    .trim()
    .replace(/\/+$/, "");

  if (!raw) return "";

  try {
    const parsed = new URL(raw);
    return parsed.origin;
  } catch {
    return raw.replace(/\/api(?:\/v\d+)?$/i, "");
  }
}

const API_ORIGIN = resolveApiOrigin();

export const EMPLOYEE_BULK_ACTIONS: MasterBulkAction[] = [
  {
    key: "active",
    label: "Active",
    variant: "primary",
    confirmMessage: "Ubah status karyawan terpilih menjadi Active?",
  },
  {
    key: "inactive",
    label: "Inactive",
    variant: "default",
    confirmMessage: "Ubah status karyawan terpilih menjadi Inactive?",
  },
  {
    key: "delete",
    label: "Delete",
    variant: "danger",
    confirmMessage: "Hapus data karyawan terpilih?",
  },
];

export function resolvePhotoSrc(rawSrc: unknown): string {
  const trimmed = String(rawSrc ?? "").trim();
  if (!trimmed) return "";

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  const normalized = trimmed.replace(/\\/g, "/");
  const cleanPath = normalized
    .replace(/^\.?\/?public\//, "")
    .replace(/^\/+/, "");

  if (!cleanPath) return "";

  let finalPath: string;
  if (cleanPath.startsWith("uploads/")) {
    finalPath = `/${cleanPath}`;
  } else if (cleanPath.startsWith("employee/")) {
    finalPath = `/uploads/${cleanPath}`;
  } else {
    finalPath = `/uploads/employee/photos/${cleanPath}`;
  }

  return API_ORIGIN ? `${API_ORIGIN}${finalPath}` : finalPath;
}

export function normalizeActiveValue(raw: unknown): "active" | "inactive" {
  const val = String(raw ?? "").trim().toLowerCase();
  if (
    val === "inactive" ||
    val === "nonaktif" ||
    val === "0" ||
    val === "false"
  ) {
    return "inactive";
  }
  return "active";
}

export function normalizeGenderValue(raw: unknown): "L" | "P" | "" {
  const val = String(raw ?? "").trim().toLowerCase();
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

export function normalizeEmployeeStatusValue(raw: unknown): string {
  const val = String(raw ?? "").trim().toLowerCase();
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
  return String(raw ?? "").trim();
}

export function formatDateInputValue(raw: unknown): string {
  if (!raw) return "";
  return String(raw).slice(0, 10);
}

function EmployeeAvatarCell({
  rawPhoto,
  displayName,
}: {
  rawPhoto: string;
  displayName: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = resolvePhotoSrc(rawPhoto);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <span
        className="d-inline-flex align-items-center justify-content-center rounded bg-light border text-secondary"
        style={{ width: "32px", height: "32px" }}
      >
        <i className="bi bi-person" />
      </span>
    );
  }

  return (
    <img
      key={src}
      src={src}
      alt={displayName}
      className="rounded-circle object-fit-cover"
      style={{ width: "32px", height: "32px" }}
      onError={() => setFailed(true)}
    />
  );
}

export const EMPLOYEE_COLUMNS: MasterColumnConfig<Employee>[] = [
  {
    key: "avatar",
    label: "#",
    width: "56px",
    align: "center",
    render: (row) => {
      const rec = row as unknown as Record<string, unknown>;
      const rawPhoto = String(rec.photo_url ?? rec.photo ?? "").trim();
      const displayName = String(rec.name ?? rec.employee_name ?? "Karyawan");

      return <EmployeeAvatarCell rawPhoto={rawPhoto} displayName={displayName} />;
    },
  },
  {
    key: "code",
    label: "Kode",
    sortField: "employee_code",
    width: "110px",
    render: (row) => {
      const rec = row as unknown as Record<string, unknown>;
      return <span>{String(rec.employee_code ?? rec.code ?? "-")}</span>;
    },
  },
  {
    key: "name",
    label: "Nama Karyawan",
    sortField: "employee_name",
    render: (row) => {
      const rec = row as unknown as Record<string, unknown>;
      const nameVal = String(rec.name ?? rec.employee_name ?? "-");
      const divVal = String(rec.division_name ?? "").trim();
      return (
        <div className="otv-cell-stack">
          <span className="otv-cell-primary">{nameVal || "-"}</span>
          <span className="otv-cell-secondary">
            {divVal && divVal !== "-" ? divVal : "Tanpa Divisi"}
          </span>
        </div>
      );
    },
  },
  {
    key: "position",
    label: "Jabatan",
    sortField: "position_name",
    render: (row) => {
      const rec = row as unknown as Record<string, unknown>;
      return <span>{String(rec.position_name ?? "-")}</span>;
    },
  },
  {
    key: "status",
    label: "Status",
    sortField: "is_active",
    width: "120px",
    render: (row) => {
      const rec = row as unknown as Record<string, unknown>;
      const isInactive =
        normalizeActiveValue(rec.is_active ?? rec.status) === "inactive";

      return (
        <span
          className={`otv-status-badge ${
            isInactive ? "otv-status-badge--inactive" : "otv-status-badge--active"
          }`}
        >
          <span className="otv-status-dot" />
          {isInactive ? "Inactive" : "Active"}
        </span>
      );
    },
  },
  {
    key: "email",
    label: "Email",
    sortField: "google_email",
    render: (row) => {
      const rec = row as unknown as Record<string, unknown>;
      const emailVal = String(rec.google_email ?? rec.email ?? "").trim();
      return emailVal ? (
        <span>{emailVal}</span>
      ) : (
        <span className="text-muted">—</span>
      );
    },
  },
];