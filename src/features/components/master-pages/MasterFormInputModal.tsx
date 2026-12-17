// ============================================================
// Module  : Master Pages
// File    : src/features/components/master-pages/MasterFormInputModal.tsx
//
// Purpose :
// Form input/edit universal berbasis popup modal Bootstrap
// untuk operasi Create dan Update lintas modul.
//
// Alur utama:
// 1. Sinkronisasi initialValues & reset state saat modal dibuka/ditutup
// 2. Update nilai field per nama properti via handleFieldChange
// 3. Validasi field wajib (required) lalu kirim ke onSubmit
// 4. Render kontrol dinamis (select, textarea, file/image picker, input umum)
//
// Catatan:
// onSubmit menerima argumen kedua `files` berisi objek File asli
// (kunci = field.name) agar bisa diunggah via multipart/form-data.
// ============================================================

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { MasterFieldConfig } from "../../../types/master";

export type MasterUploadFieldConfig<TForm extends Record<string, unknown>> =
  MasterFieldConfig<TForm> & {
    accept?: string;
    uploadFolder?: string;
    formatFilePath?: (file: File) => string;
    resolvePreviewUrl?: (rawValue: string, file: File | null) => string;
  };

interface MasterFormInputModalProps<TForm extends Record<string, unknown>> {
  show: boolean;
  title: string;
  submitLabel?: string;
  fields: Array<MasterFieldConfig<TForm> | MasterUploadFieldConfig<TForm>>;
  initialValues: TForm;
  submitting?: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  // files: objek File asli per field (kosong jika user tidak memilih file baru)
  onSubmit: (
    values: TForm,
    files: Record<string, File>
  ) => Promise<void> | void;
}

function defaultFormatFilePath(file: File, uploadFolder?: string): string {
  const cleanFolder = String(uploadFolder ?? "")
    .trim()
    .replace(/^\/+|\/+$/g, "");
  if (cleanFolder) {
    return `/${cleanFolder}/${file.name}`;
  }
  return `/uploads/${file.name}`;
}

export function MasterFormInputModal<TForm extends Record<string, unknown>>({
  show,
  title,
  submitLabel = "Simpan",
  fields,
  initialValues,
  submitting = false,
  errorMessage = null,
  onClose,
  onSubmit,
}: MasterFormInputModalProps<TForm>) {
  // --- State lokal form, error validasi, preview file/gambar, dan ref input file ---
  const [values, setValues] = useState<TForm>(initialValues);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [filePreviews, setFilePreviews] = useState<Record<string, string>>({});
  const [failedPreviewKeys, setFailedPreviewKeys] = useState<Record<string, boolean>>({});
  const [prevSessionKey, setPrevSessionKey] = useState<{
    show: boolean;
    initialValues: TForm;
  }>({ show, initialValues });

  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const filePreviewsRef = useRef<Record<string, string>>({});
  const selectedFilesRef = useRef<Record<string, File>>({});

  filePreviewsRef.current = filePreviews;

  function clearAllBlobUrls(map: Record<string, string>) {
    Object.values(map).forEach((url) => {
      if (url && url.startsWith("blob:")) {
        URL.revokeObjectURL(url);
      }
    });
  }

  // Sinkronkan langsung saat render jika modal baru dibuka atau initialValues berganti
  if (
    prevSessionKey.show !== show ||
    prevSessionKey.initialValues !== initialValues
  ) {
    setPrevSessionKey({ show, initialValues });
    setValues(initialValues);
    setValidationError(null);
    setFailedPreviewKeys({});
    selectedFilesRef.current = {};

    if (Object.keys(filePreviews).length > 0) {
      clearAllBlobUrls(filePreviews);
      setFilePreviews({});
    }
  }

  // --- Reset nilai form, file & preview saat modal dibuka/ditutup atau initialValues berubah ---
  useEffect(() => {
    setValues(initialValues);
    setValidationError(null);
    setFailedPreviewKeys({});
    selectedFilesRef.current = {};
    setFilePreviews((prev) => {
      clearAllBlobUrls(prev);
      return {};
    });
  }, [show, initialValues]);

  // --- Cleanup object URL saat komponen di-unmount ---
  useEffect(() => {
    return () => {
      clearAllBlobUrls(filePreviewsRef.current);
    };
  }, []);

  // Guard: jangan render apa pun jika modal tertutup
  if (!show) return null;

  // --- Helper: memperbarui satu field di state form ---
  function handleFieldChange(name: keyof TForm & string, rawValue: unknown) {
    setValues((prev) => ({
      ...prev,
      [name]: rawValue,
    }));
  }

  // --- Handler submit: validasi field bertanda required sebelum memanggil onSubmit ---
  async function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    setValidationError(null);

    for (const field of fields) {
      if (field.required) {
        const val = values[field.name];
        if (val === undefined || val === null || String(val).trim() === "") {
          setValidationError(`Field "${field.label}" wajib diisi.`);
          return;
        }
      }
    }

    await onSubmit(values, { ...selectedFilesRef.current });
  }

  // Prioritaskan error validasi lokal di form, lalu error dari proses submit/API
  const activeError = validationError || errorMessage;

  return (
    <>
      {/* Backdrop modal; klik luar menutup modal kecuali saat proses submit berjalan */}
      <div
        className="modal-backdrop fade show"
        onClick={submitting ? undefined : onClose}
      />

      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
          <div
            className="modal-content border-0 shadow d-flex flex-column overflow-hidden"
            style={{ maxHeight: "calc(100vh - 32px)" }}
          >
            <form
              onSubmit={handleFormSubmit}
              noValidate
              className="d-flex flex-column overflow-hidden flex-grow-1"
            >
              {/* --- Header Modal --- */}
              <div className="modal-header px-4 py-3 flex-shrink-0">
                <h5 className="modal-title fw-semibold">{title}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={onClose}
                  disabled={submitting}
                  aria-label="Tutup"
                />
              </div>

              {/* --- Body Modal: pesan error + grid field dinamis --- */}
              <div className="modal-body px-4 py-4 overflow-y-auto flex-grow-1">
                {activeError && (
                  <div className="alert alert-danger py-2 px-3 small mb-4" role="alert">
                    <i className="bi bi-exclamation-triangle-fill me-2" />
                    {activeError}
                  </div>
                )}

                <div className="row g-3 gy-3">
                  {fields.map((rawField) => {
                    const field = rawField as MasterUploadFieldConfig<TForm>;
                    const fieldKey = String(field.name);
                    const currentVal = values[field.name] ?? "";
                    const strVal = String(currentVal ?? "").trim();
                    const colCls = field.colClassName || "col-md-6";

                    const isFileField =
                      String(field.type) === "file" || String(field.type) === "image";
                    const isImageField =
                      String(field.type) === "image" ||
                      /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(strVal) ||
                      Boolean(filePreviews[fieldKey]);

                    // Tinggi kustom opsional jika field non-textarea memakai rows > 1
                    const customHeight =
                      field.rows && field.rows > 1 && field.type !== "textarea"
                        ? `${field.rows * 34}px`
                        : undefined;

                    // Buang opsi kosong dari config agar tidak ganda dengan <option value=""> bawaan
                    const normalizedOptions = (field.options || []).filter(
                      (opt) => String(opt.value) !== ""
                    );

                    const rawPreview = filePreviews[fieldKey] || strVal;
                    const activePreviewSrc = field.resolvePreviewUrl
                      ? field.resolvePreviewUrl(rawPreview, null)
                      : rawPreview;
                    const isPreviewFailed = Boolean(failedPreviewKeys[fieldKey]);

                    return (
                      <div key={fieldKey} className={colCls}>
                        <label className="form-label small fw-medium mb-1">
                          {field.label}
                          {field.required && <span className="text-danger ms-1">*</span>}
                        </label>

                        {/* 1. Kontrol Dropdown (<select>) */}
                        {field.type === "select" ? (
                          <select
                            className="form-select form-select-sm"
                            style={customHeight ? { height: customHeight } : undefined}
                            value={String(currentVal)}
                            disabled={field.disabled || submitting}
                            onChange={(e) => handleFieldChange(field.name, e.target.value)}
                          >
                            <option value="">
                              {field.placeholder || `-- Pilih ${field.label} --`}
                            </option>
                            {normalizedOptions.map((opt) => (
                              <option key={String(opt.value)} value={String(opt.value)}>
                                {opt.label}
                              </option>
                            ))}
                          </select>

                        /* 2. Kontrol Multi-baris (<textarea>) */
                        ) : field.type === "textarea" ? (
                          <textarea
                            className="form-control form-control-sm"
                            rows={field.rows || 3}
                            value={String(currentVal)}
                            placeholder={field.placeholder}
                            disabled={field.disabled || submitting}
                            onChange={(e) => handleFieldChange(field.name, e.target.value)}
                          />

                        /* 3. Kontrol Generik File / Image Picker */
                        ) : isFileField ? (
                          <div className="d-flex align-items-center gap-3">
                            <input
                              type="hidden"
                              name={fieldKey}
                              value={String(currentVal)}
                            />

                            {isImageField && activePreviewSrc && !isPreviewFailed ? (
                              <img
                                key={activePreviewSrc}
                                src={activePreviewSrc}
                                alt={field.label}
                                className="rounded border object-fit-cover"
                                style={{ width: "56px", height: "56px" }}
                                onError={() =>
                                  setFailedPreviewKeys((prev) => ({
                                    ...prev,
                                    [fieldKey]: true,
                                  }))
                                }
                              />
                            ) : (
                              <div
                                className="d-flex align-items-center justify-content-center rounded border bg-light text-secondary"
                                style={{ width: "56px", height: "56px" }}
                              >
                                <i
                                  className={`bi ${
                                    isImageField ? "bi-image" : "bi-file-earmark"
                                  } fs-5`}
                                />
                              </div>
                            )}

                            <div className="d-flex flex-column align-items-start gap-1" style={{ minWidth: 0 }}>
                              <button
                                type="button"
                                className="btn btn-outline-secondary btn-sm align-self-start text-nowrap"
                                disabled={field.disabled || submitting}
                                onClick={() => fileInputRefs.current[fieldKey]?.click()}
                              >
                                <i className="bi bi-folder2-open me-1" />
                                Pilih
                              </button>

                              <input
                                ref={(el) => {
                                  fileInputRefs.current[fieldKey] = el;
                                }}
                                type="file"
                                accept={
                                  field.accept ||
                                  (String(field.type) === "image" ? "image/*" : undefined)
                                }
                                className="d-none"
                                disabled={field.disabled || submitting}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;

                                  // Simpan objek File asli untuk dikirim saat submit
                                  selectedFilesRef.current[fieldKey] = file;

                                  const prevBlob = filePreviews[fieldKey];
                                  if (prevBlob && prevBlob.startsWith("blob:")) {
                                    URL.revokeObjectURL(prevBlob);
                                  }

                                  const nextBlobUrl = URL.createObjectURL(file);
                                  setFailedPreviewKeys((prev) => ({
                                    ...prev,
                                    [fieldKey]: false,
                                  }));
                                  setFilePreviews((prev) => ({
                                    ...prev,
                                    [fieldKey]: nextBlobUrl,
                                  }));

                                  const formattedPath = field.formatFilePath
                                    ? field.formatFilePath(file)
                                    : defaultFormatFilePath(file, field.uploadFolder);

                                  handleFieldChange(field.name, formattedPath);

                                  // Reset input file agar memilih file yang sama lagi tetap memicu onChange
                                  e.target.value = "";
                                }}
                              />

                              {strVal && (
                                <span
                                  className="text-muted text-truncate"
                                  style={{ fontSize: "11px", maxWidth: "220px" }}
                                  title={strVal}
                                >
                                  {strVal.split("/").pop()}
                                </span>
                              )}
                            </div>
                          </div>

                        /* 4. Kontrol Input Standar (text, number, date, dll.) */
                        ) : (
                          <input
                            type={field.type}
                            step={field.step}
                            className="form-control form-control-sm"
                            style={customHeight ? { height: customHeight } : undefined}
                            value={String(currentVal)}
                            placeholder={field.placeholder}
                            disabled={field.disabled || submitting}
                            onChange={(e) => handleFieldChange(field.name, e.target.value)}
                          />
                        )}

                        {field.helpText && (
                          <div className="form-text small">{field.helpText}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* --- Footer Modal: tombol Batal & Submit --- */}
              <div className="modal-footer px-4 py-3 gap-2 flex-shrink-0 bg-body">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={onClose}
                  disabled={submitting}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        aria-hidden="true"
                      />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check2 me-1" />
                      {submitLabel}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default MasterFormInputModal;