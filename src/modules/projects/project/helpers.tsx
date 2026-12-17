// ============================================================
// Module  : Projects -> Project
// File    : src/modules/projects/project/helpers.tsx
//
// Purpose :
// Definisi kolom tabel untuk modul Project.
// ============================================================

import type { MasterColumn } from "../../../types/master";
import type { Project } from "./types";

function formatDateDisplay(val?: string | null): string {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val).slice(0, 10);
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export const PROJECT_COLUMNS: MasterColumn<Project>[] = [
  {
    key: "contract_no",
    label: "No. Kontrak",
    sortable: true,
    render: (row) => row.contract_no || "—",
  },
  {
    key: "project_name",
    label: "Nama Proyek",
    sortable: true,
  },
  {
    key: "project_type",
    label: "Tipe",
    sortable: true,
    render: (row) => row.project_type || "—",
  },
  {
    key: "start_date",
    label: "Mulai",
    sortable: true,
    render: (row) => formatDateDisplay(row.start_date),
  },
  {
    key: "finish_date",
    label: "Selesai",
    sortable: true,
    render: (row) => formatDateDisplay(row.finish_date),
  },
  {
    key: "contact_person",
    label: "PIC",
    sortable: true,
    render: (row) => row.contact_person || "—",
  },
  {
    key: "project_status",
    label: "Status",
    sortable: true,
    render: (row) => row.project_status || "—",
  },
];
