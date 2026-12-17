// ============================================================
// Module  : Shared Utils
// File    : src/utils/datetime.ts
//
// Purpose :
// Helper universal untuk parsing dan pemformatan tanggal,
// tanggal-waktu, serta jam di frontend React.
// ============================================================
import type { SelectOption } from "../types/master";

function pad2(num: number): string {
  return String(num).padStart(2, "0");
}

function isEmptyToken(raw: string): boolean {
  const trimmed = raw.trim();
  return trimmed === "" || trimmed === "-" || trimmed === "--:--";
}

/**
 * Mem-parsing string tanggal/waktu atau Date menjadi objek Date valid.
 * Mendukung ISO string / RFC3339, "YYYY-MM-DD HH:mm:ss", "YYYY-MM-DD",
 * maupun "DD-MM-YYYY" / "DD-MM-YYYY HH:mm".
 */
export function parseDateFlexible(input?: string | Date | null): Date | null {
  if (!input) return null;

  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : input;
  }

  const val = input.trim();
  if (isEmptyToken(val)) return null;

  // Format DD-MM-YYYY atau DD-MM-YYYY HH:mm[:ss]
  const dmyMatch = val.match(
    /^(\d{2})-(\d{2})-(\d{4})(?:[T\s](\d{2}):(\d{2})(?::(\d{2}))?)?$/
  );
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]) - 1;
    const year = Number(dmyMatch[3]);
    const hour = dmyMatch[4] ? Number(dmyMatch[4]) : 0;
    const minute = dmyMatch[5] ? Number(dmyMatch[5]) : 0;
    const second = dmyMatch[6] ? Number(dmyMatch[6]) : 0;
    const dt = new Date(year, month, day, hour, minute, second);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  // Format YYYY-MM-DD (hindari pergeseran timezone UTC pada tanggal murni)
  const ymdDateOnly = val.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (ymdDateOnly) {
    const year = Number(ymdDateOnly[1]);
    const month = Number(ymdDateOnly[2]) - 1;
    const day = Number(ymdDateOnly[3]);
    const dt = new Date(year, month, day, 0, 0, 0);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  // Normalisasi spasi menjadi 'T' untuk datetime standar
  const normalized = val.includes(" ") && !val.includes("T") ? val.replace(" ", "T") : val;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Format ke yyyy-MM-dd (cocok untuk value input HTML type="date").
 */
export function formatDateISO(input?: string | Date | null): string {
  const dt = parseDateFlexible(input);
  if (!dt) return "";
  return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
}

/**
 * Format ke dd-MM-yyyy untuk tampilan tabel/detail.
 */
export function formatDateDisplay(input?: string | Date | null, fallback = "-"): string {
  const dt = parseDateFlexible(input);
  if (!dt) return fallback;
  return `${pad2(dt.getDate())}-${pad2(dt.getMonth() + 1)}-${dt.getFullYear()}`;
}

/**
 * Format ke dd-MM-yyyy HH:mm untuk timestamp / Check In / Check Out.
 */
export function formatDateTimeDisplay(input?: string | Date | null, fallback = "--:--"): string {
  if (typeof input === "string") {
    const trimmed = input.trim();
    if (isEmptyToken(trimmed)) return fallback;

    // Jika input hanya berupa jam ("07:45:00" atau "07:45")
    const timeOnly = trimmed.match(/^(\d{2}:\d{2})(?::\d{2})?$/);
    if (timeOnly) {
      return timeOnly[1];
    }
  }

  const dt = parseDateFlexible(input);
  if (!dt) return fallback;

  return `${pad2(dt.getDate())}-${pad2(dt.getMonth() + 1)}-${dt.getFullYear()} ${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`;
}

/**
 * Format jam menjadi HH:mm (untuk shift atau jam kerja).
 */
export function formatClockDisplay(input?: string | Date | null, fallback = "--:--"): string {
  if (typeof input === "string") {
    const trimmed = input.trim();
    if (isEmptyToken(trimmed)) return fallback;

    const timeOnly = trimmed.match(/^(\d{2}:\d{2})(?::\d{2})?$/);
    if (timeOnly) {
      return timeOnly[1];
    }
  }

  const dt = parseDateFlexible(input);
  if (!dt) return fallback;

  return `${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`;
}

/**
 * Konversi tanggal / Date menjadi string RFC3339 (untuk payload API / *time.Time di Go).
 * Mengembalikan null jika kosong atau tidak valid.
 */
export function toRfc3339Date(input?: unknown): string | null {
  if (input === null || input === undefined) return null;

  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : input.toISOString();
  }

  const trimmed = String(input).trim();
  if (!trimmed || isEmptyToken(trimmed)) return null;

  // Jika input sudah berupa YYYY-MM-DD, pakai awal hari dalam UTC agar konsisten dengan *time.Time
  const ymdOnly = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (ymdOnly) {
    return `${ymdOnly[1]}-${ymdOnly[2]}-${ymdOnly[3]}T00:00:00Z`;
  }

  // Jika input berupa DD-MM-YYYY, ubah ke YYYY-MM-DDT00:00:00Z
  const dmyOnly = trimmed.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (dmyOnly) {
    return `${dmyOnly[3]}-${dmyOnly[2]}-${dmyOnly[1]}T00:00:00Z`;
  }

  const dt = parseDateFlexible(trimmed);
  if (!dt) return null;

  return dt.toISOString();
}


export function buildMonthFilterOptions(monthsBack = 12): SelectOption[] {
  const options: SelectOption[] = [];
  const now = new Date();

  for (let i = 0; i < monthsBack; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const monthNum = String(d.getMonth() + 1).padStart(2, "0");
    const value = `${year}-${monthNum}`;
    const label = d.toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    });
    options.push({ value, label });
  }

  return options;
}