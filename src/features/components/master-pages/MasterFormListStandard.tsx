// ============================================================
// Module  : Master Pages
// File    : src/features/components/master-pages/MasterFormListStandard.tsx
//
// Purpose :
// Halaman daftar master standar (.otv-standard-view) dengan
// Toolbar, DataTable, PaginationBar, More Action berbasis
// checkbox baris, dan MasterFormInputModal untuk Create/Edit.
//
// Alur utama:
// 1. Memuat daftar data terpaginasi, filter, keyword, dan sorting (loadData)
// 2. Mengelola seleksi baris checkbox & aksi massal / hapus terpilih
// 3. Menyiapkan field form (dinamis via useDynamicFormFields atau fallback statis)
// 4. Menangani pembukaan modal Create/Edit serta submit Create/Update ke API
// ============================================================

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { extractApiErrorMessage } from "../../../services/api";
import "../../../styles/css/master-list.css";

import type {
  MasterColumnConfig,
  MasterFieldConfig,
  MasterFilterOption,
  MasterQueryParams,
  PaginatedResponse,
  ToolbarActionItem,
} from "../../../types/master";
import DataTable, { type RowActionItem } from "../partials/DataTable";
import PaginationBar from "../partials/PaginationBar";
import Toolbar from "../partials/Toolbar";
import MasterFormInputModal from "./MasterFormInputModal";

export interface ModuleMoreAction<TRow> {
  key: string;
  label: string;
  icon?: string;
  danger?: boolean;
  disabled?: boolean | ((selectedRows: TRow[]) => boolean);
  onClick: (
    selectedRows: TRow[],
    selectedIds: Array<string | number>
  ) => void | Promise<void>;
}

interface MasterFormListStandardProps<
  TRow extends { id: string | number },
  TForm extends Record<string, unknown>,
> {
  title: string;
  description?: string;
  createButtonLabel?: string;
  moreActionLabel?: string;
  deleteActionLabel?: string;
  searchPlaceholder?: string;
  columns: MasterColumnConfig<TRow>[];
  formFields: MasterFieldConfig<TForm>[];
  hideSearch?: boolean;
  /** Hook opsional untuk menyuplai field form dinamis (mis. opsi Divisi & Jabatan) */
  useDynamicFormFields?: () => MasterFieldConfig<TForm>[];
  emptyFormValues: TForm;
  filters?: MasterFilterOption[];
  useDynamicFilters?: (selectedFilterKey: string) => MasterFilterOption[];
  moreActions?: ModuleMoreAction<TRow>[];
  extraRowActions?: (row: TRow) => RowActionItem<TRow>[] | ReactNode;
  selectable?: boolean;
  defaultSort?: string;
  defaultOrder?: "asc" | "desc";
  defaultLimit?: number;
  mapRowToForm: (row: TRow) => TForm;
  fetchList: (params: MasterQueryParams) => Promise<PaginatedResponse<TRow>>;
  createItem: (values: TForm, files?: Record<string, File>) => Promise<unknown>;
  updateItem: (
    id: string | number,
    values: TForm,
    files?: Record<string, File>
  ) => Promise<unknown>;
  deleteItem: (id: string | number) => Promise<unknown>;
}

const EMPTY_FILTERS: MasterFilterOption[] = [];
const EMPTY_FORM_FIELDS: MasterFieldConfig<Record<string, unknown>>[] = [];

function DynamicFiltersProvider({
  hook,
  filterType,
  fallback,
  children,
}: {
  hook: (selectedFilterKey: string) => MasterFilterOption[];
  filterType: string;
  fallback: MasterFilterOption[];
  children: (resolved: MasterFilterOption[]) => ReactNode;
}) {
  const result = hook(filterType);
  const resolved =
    Array.isArray(result) && result.length > 0 ? result : fallback;
  return <>{children(resolved)}</>;
}

function DynamicFormFieldsProvider<TForm extends Record<string, unknown>>({
  hook,
  fallback,
  children,
}: {
  hook: () => MasterFieldConfig<TForm>[];
  fallback: MasterFieldConfig<TForm>[];
  children: (resolved: MasterFieldConfig<TForm>[]) => ReactNode;
}) {
  const result = hook();
  const resolved =
    Array.isArray(result) && result.length > 0 ? result : fallback;
  return <>{children(resolved)}</>;
}

export function MasterFormListStandard<
  TRow extends { id: string | number },
  TForm extends Record<string, unknown>,
>({
  title,
  description,
  createButtonLabel = "Add New",
  moreActionLabel = "More Action",
  deleteActionLabel = "Delete",
  searchPlaceholder = "Cari data...",
  hideSearch = false,
  columns = [],
  formFields = [],
  useDynamicFormFields,
  emptyFormValues,
  filters = [],
  useDynamicFilters,
  moreActions = [],
  extraRowActions,
  selectable = true,
  defaultSort = "id",
  defaultOrder = "desc",
  defaultLimit = 10,
  mapRowToForm,
  fetchList,
  createItem,
  updateItem,
  deleteItem,
}: MasterFormListStandardProps<TRow, TForm>) {
  const safeColumns = Array.isArray(columns) ? columns : [];
  const safeFormFields = Array.isArray(formFields) ? formFields : [];
  const safeFilters = Array.isArray(filters) ? filters : EMPTY_FILTERS;
  const safeMoreActions = Array.isArray(moreActions) ? moreActions : [];

  // --- State data tabel, loading, dan notifikasi alert ---
  const [rows, setRows] = useState<TRow[]>([]);
  const [totalRows, setTotalRows] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // --- State seleksi baris checkbox ---
  const [selectedIds, setSelectedIds] = useState<Array<string | number>>([]);

  // --- State query pencarian, filter, sorting, dan paginasi ---
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(defaultLimit);
  const [keywordInput, setKeywordInput] = useState<string>("");
  const [keyword, setKeyword] = useState<string>("");
  const [filterType, setFilterType] = useState<string>("");
  const [filterVal, setFilterVal] = useState<string>("");
  const [sort, setSort] = useState<string>(defaultSort);
  const [order, setOrder] = useState<"asc" | "desc">(defaultOrder);

  // --- State popup modal Create/Edit ---
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingRow, setEditingRow] = useState<TRow | null>(null);
  const [modalInitialValues, setModalInitialValues] =
    useState<TForm>(emptyFormValues);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // --- Mengambil data daftar dari service sesuai parameter query aktif ---
  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetchList({
        page,
        limit,
        keyword,
        filter: filterType,
        filterVal,
        sort,
        order,
      });
      setRows(Array.isArray(res?.data) ? res.data : []);
      setTotalRows(res?.totalRows ?? 0);
      setSelectedIds([]);
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, "Gagal memuat data."));
    } finally {
      setLoading(false);
    }
  }, [fetchList, page, limit, keyword, filterType, filterVal, sort, order]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // --- Handler seleksi checkbox per baris & pilih semua ---
  function handleToggleSelectRow(id: string | number) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleToggleSelectAll(checked: boolean) {
    if (checked) {
      setSelectedIds(rows.map((r) => r.id));
    } else {
      setSelectedIds([]);
    }
  }

  const selectedRows = useMemo(
    () => rows.filter((r) => selectedIds.includes(r.id)),
    [rows, selectedIds]
  );

  // --- Handler pencarian, reset filter, dan sorting kolom ---
  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    setPage(1);
    setKeyword(keywordInput.trim());
  }

  function handleResetFilter() {
    setKeywordInput("");
    setKeyword("");
    setFilterType("");
    setFilterVal("");
    setPage(1);
  }

  function handleSort(field?: string) {
    if (!field) return;
    if (sort === field) {
      setOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSort(field);
      setOrder("asc");
    }
    setPage(1);
  }

  // --- Handler buka modal Create / Edit & submit ke backend ---
  function openCreateModal() {
    setEditingRow(null);
    setModalInitialValues(emptyFormValues);
    setModalError(null);
    setModalOpen(true);
  }

  function openEditModal(row: TRow) {
    setEditingRow(row);
    setModalInitialValues(mapRowToForm(row));
    setModalError(null);
    setModalOpen(true);
  }

  async function handleModalSubmit(values: TForm, files: Record<string, File>) {
    setSubmitting(true);
    setModalError(null);
    setSuccessMsg(null);
    try {
      if (editingRow) {
        await updateItem(editingRow.id, values, files);
        setSuccessMsg("Data berhasil diperbarui.");
      } else {
        await createItem(values, files);
        setSuccessMsg("Data baru berhasil ditambahkan.");
      }
      setModalOpen(false);
      setEditingRow(null);
      await loadData();
    } catch (err) {
      setModalError(extractApiErrorMessage(err, "Gagal menyimpan data."));
    } finally {
      setSubmitting(false);
    }
  }

  // --- Handler hapus baris terpilih ---
  async function handleDeleteSelected() {
    if (selectedIds.length === 0) return;

    const confirmed = window.confirm(
      selectedIds.length === 1
        ? "Yakin ingin menghapus data terpilih?"
        : `Yakin ingin menghapus ${selectedIds.length} data terpilih?`
    );
    if (!confirmed) return;

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      for (const id of selectedIds) {
        await deleteItem(id);
      }
      setSuccessMsg(
        selectedIds.length === 1
          ? "Data berhasil dihapus."
          : `${selectedIds.length} data berhasil dihapus.`
      );
      setSelectedIds([]);
      await loadData();
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, "Gagal menghapus data terpilih."));
    } finally {
      setSubmitting(false);
    }
  }

  // --- Konversi aksi modul ke format aksi toolbar ---
  const toolbarMoreActions: ToolbarActionItem[] = useMemo(
    () =>
      safeMoreActions.map((act) => ({
        key: act.key,
        label: act.label,
        icon: act.icon,
        danger: act.danger,
        disabled:
          typeof act.disabled === "function"
            ? act.disabled(selectedRows)
            : Boolean(act.disabled),
        onClick: () => {
          void (async () => {
            await act.onClick(selectedRows, selectedIds);
            setSelectedIds([]);
            await loadData();
          })();
        },
      })),
    [safeMoreActions, selectedRows, selectedIds, loadData]
  );

  const renderToolbar = (resolvedFilters: MasterFilterOption[]) => (
    <div className="otv-standard-toolbar">
      <Toolbar
        keywordInput={keywordInput}
        searchPlaceholder={searchPlaceholder}
        hideSearch={hideSearch}
        filters={resolvedFilters}
        filterType={filterType}
        filterVal={filterVal}
        loading={loading}
        createButtonLabel={createButtonLabel}
        moreActionLabel={moreActionLabel}
        moreActionDisabled={!selectable || selectedIds.length === 0 || submitting}
        selectedCount={selectedIds.length}
        moreActions={toolbarMoreActions}
        onDeleteSelected={() => void handleDeleteSelected()}
        deleteSelectedLabel={deleteActionLabel}
        onKeywordInputChange={setKeywordInput}
        onSearchSubmit={handleSearchSubmit}
        onFilterTypeChange={(val: string) => {
          if (val === "") {
            handleResetFilter();
            return;
          }
          setFilterType(val);
          setFilterVal("");
        }}
        onFilterValChange={(val: string) => {
          setFilterVal(val);
        }}
        onCreateClick={openCreateModal}
      />
    </div>
  );

  const renderModal = (resolvedFormFields: MasterFieldConfig<TForm>[]) => (
    <MasterFormInputModal
      show={modalOpen}
      title={editingRow ? `Edit ${title}` : `Tambah ${title}`}
      submitLabel={editingRow ? "Update" : "Simpan"}
      fields={resolvedFormFields}
      initialValues={modalInitialValues}
      submitting={submitting}
      errorMessage={modalError}
      onClose={() => {
        if (!submitting) {
          setModalOpen(false);
          setEditingRow(null);
        }
      }}
      onSubmit={handleModalSubmit}
    />
  );

  return (
    <div className="otv-standard-view w-100">
      {/* HEADER */}
      <div className="otv-standard-header">
        <div className="otv-standard-header-info">
          <div className="otv-standard-title">{title}</div>
          {description && (
            <div className="otv-standard-description">{description}</div>
          )}
        </div>
      </div>

      {/* ALERT */}
      {successMsg && (
        <div className="otv-alert otv-alert-success" role="alert">
          <span className="otv-alert-icon">
            <i className="bi bi-check-circle-fill" />
          </span>
          <span className="otv-alert-text">{successMsg}</span>
          <button
            type="button"
            className="btn-close btn-sm"
            onClick={() => setSuccessMsg(null)}
            aria-label="Tutup"
          />
        </div>
      )}

      {errorMsg && (
        <div className="otv-alert otv-alert-danger" role="alert">
          <span className="otv-alert-icon">
            <i className="bi bi-exclamation-triangle-fill" />
          </span>
          <span className="otv-alert-text">{errorMsg}</span>
          <button
            type="button"
            className="btn-close btn-sm"
            onClick={() => setErrorMsg(null)}
            aria-label="Tutup"
          />
        </div>
      )}

      {/* TOOLBAR */}
      {useDynamicFilters ? (
        <DynamicFiltersProvider
          hook={useDynamicFilters}
          filterType={filterType}
          fallback={safeFilters}
        >
          {renderToolbar}
        </DynamicFiltersProvider>
      ) : (
        renderToolbar(safeFilters)
      )}

      {/* WORKSPACE */}
      <div className="otv-standard-workspace">
        <DataTable
          columns={safeColumns}
          rows={rows}
          sort={sort}
          order={order}
          loading={loading}
          selectable={selectable}
          selectedIds={selectedIds}
          extraRowActions={extraRowActions}
          onToggleSelectRow={handleToggleSelectRow}
          onToggleSelectAll={handleToggleSelectAll}
          onSort={handleSort}
          onEdit={openEditModal}
        />
      </div>

      {/* FOOTER */}
      <div className="otv-standard-footer">
        <PaginationBar
          page={page}
          limit={limit}
          totalRows={totalRows}
          loading={loading}
          onPageChange={setPage}
        />
      </div>

      {/* MODAL CREATE / EDIT */}
      {useDynamicFormFields ? (
        <DynamicFormFieldsProvider
          hook={useDynamicFormFields}
          fallback={
            safeFormFields.length > 0
              ? safeFormFields
              : (EMPTY_FORM_FIELDS as MasterFieldConfig<TForm>[])
          }
        >
          {renderModal}
        </DynamicFormFieldsProvider>
      ) : (
        renderModal(safeFormFields)
      )}
    </div>
  );
}

export default MasterFormListStandard;