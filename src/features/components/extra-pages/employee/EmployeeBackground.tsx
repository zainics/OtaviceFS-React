// ============================================================
// Feature : Extra Pages / Employee
// File    : src/features/components/extra-pages/employee/EmployeeBackground.tsx
//
// Purpose :
// Komponen kustom sub-resource latar belakang & dokumen
// pendukung karyawan (pendidikan, pengalaman, sertifikasi).
// ============================================================

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { extractApiErrorMessage } from "../../../../services/api";
import {
  createEmployeeBackground,
  deleteEmployeeBackground,
  fetchEmployeeBackgrounds,
} from "../../../../modules/employee/service";
import type {
  CreateBackgroundInput,
  EmployeeBackground as EmployeeBackgroundItem,
} from "../../../../modules/employee/types";

interface EmployeeBackgroundProps {
  employeeId: string | number;
  employeeName?: string;
}

const INITIAL_FORM: CreateBackgroundInput = {
  category: "education",
  institution_name: "",
  title: "",
  location: "",
  credential_number: "",
  descript: "",
  start_date: "",
  end_date: "",
  documentFile: null,
};

export function EmployeeBackground({ employeeId, employeeName }: EmployeeBackgroundProps) {
  const [items, setItems] = useState<EmployeeBackgroundItem[]>([]);
  const [form, setForm] = useState<CreateBackgroundInput>(INITIAL_FORM);
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadBackgrounds = useCallback(async () => {
    if (!employeeId) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchEmployeeBackgrounds(employeeId);
      setItems(data);
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, "Gagal memuat data background karyawan."));
    } finally {
      setLoading(false);
    }
  }, [employeeId]);

  useEffect(() => {
    void loadBackgrounds();
  }, [loadBackgrounds]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await createEmployeeBackground(employeeId, form);
      setForm(INITIAL_FORM);
      setSuccessMsg("Data background berhasil ditambahkan.");
      await loadBackgrounds();
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, "Gagal menyimpan data background."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(backgroundId: string | number) {
    const confirmed = window.confirm("Yakin ingin menghapus riwayat background ini?");
    if (!confirmed) return;

    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await deleteEmployeeBackground(employeeId, backgroundId);
      setSuccessMsg("Data background berhasil dihapus.");
      await loadBackgrounds();
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, "Gagal menghapus data background."));
    }
  }

  return (
    <div className="container-fluid px-0">
      <div className="mb-3">
        <h6 className="mb-0 fw-semibold">
          Riwayat & Dokumen Background{employeeName ? ` — ${employeeName}` : ""}
        </h6>
      </div>

      {successMsg && (
        <div className="alert alert-success py-2 small" role="alert">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="alert alert-danger py-2 small" role="alert">
          {errorMsg}
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="row g-2 mb-3">
        <div className="col-md-3">
          <label className="form-label small mb-1">Kategori</label>
          <select
            className="form-select form-select-sm"
            value={form.category}
            onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
          >
            <option value="education">Pendidikan</option>
            <option value="experience">Pengalaman Kerja</option>
            <option value="certification">Sertifikasi</option>
            <option value="document">Dokumen</option>
          </select>
        </div>

        <div className="col-md-4">
          <label className="form-label small mb-1">Institusi / Perusahaan</label>
          <input
            type="text"
            className="form-control form-control-sm"
            value={form.institution_name}
            onChange={(e) => setForm((prev) => ({ ...prev, institution_name: e.target.value }))}
            required
          />
        </div>

        <div className="col-md-5">
          <label className="form-label small mb-1">Judul / Posisi / Gelar</label>
          <input
            type="text"
            className="form-control form-control-sm"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            required
          />
        </div>

        <div className="col-md-3">
          <label className="form-label small mb-1">Tanggal Mulai</label>
          <input
            type="date"
            className="form-control form-control-sm"
            value={form.start_date}
            onChange={(e) => setForm((prev) => ({ ...prev, start_date: e.target.value }))}
            required
          />
        </div>

        <div className="col-md-3">
          <label className="form-label small mb-1">Tanggal Selesai</label>
          <input
            type="date"
            className="form-control form-control-sm"
            value={form.end_date || ""}
            onChange={(e) => setForm((prev) => ({ ...prev, end_date: e.target.value }))}
          />
        </div>

        <div className="col-md-4">
          <label className="form-label small mb-1">File Dokumen</label>
          <input
            type="file"
            className="form-control form-control-sm"
            accept=".pdf,image/jpeg,image/png,image/webp"
            onChange={(e) =>
              setForm((prev) => ({ ...prev, documentFile: e.target.files?.[0] ?? null }))
            }
          />
        </div>

        <div className="col-md-2 d-flex align-items-end">
          <button
            type="submit"
            className="btn btn-primary btn-sm w-100"
            disabled={submitting}
          >
            {submitting ? "Simpan..." : "Tambah"}
          </button>
        </div>
      </form>

      {loading ? (
        <div className="text-muted small py-2">Memuat riwayat background...</div>
      ) : items.length === 0 ? (
        <div className="text-muted small py-2">Belum ada data background.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-sm table-bordered align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Kategori</th>
                <th>Institusi</th>
                <th>Judul</th>
                <th>Periode</th>
                <th>Lampiran</th>
                <th style={{ width: 80 }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.category}</td>
                  <td>{item.institution_name}</td>
                  <td>{item.title}</td>
                  <td>
                    {item.start_date} {item.end_date ? `– ${item.end_date}` : ""}
                  </td>
                  <td>
                    {item.document_path ? (
                      <a href={item.document_path} target="_blank" rel="noreferrer">
                        {item.document_name || "Lihat File"}
                      </a>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => void handleDelete(item.id)}
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default EmployeeBackground;