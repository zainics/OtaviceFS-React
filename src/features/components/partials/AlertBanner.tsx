// ============================================================
// Module  : Partials Widget
// File    : src/features/components/partials/AlertBanner.tsx
//
// Purpose :
// Widget pesan status/notifikasi/error seragam untuk halaman
// master dan transaksi.
// ============================================================

export type AlertVariant = "success" | "danger" | "warning" | "info";

interface AlertBannerProps {
  variant?: AlertVariant;
  message: string | null | undefined;
  onDismiss?: () => void;
}

const VARIANT_ICON: Record<AlertVariant, string> = {
  success: "bi-check-circle-fill",
  danger: "bi-exclamation-triangle-fill",
  warning: "bi-exclamation-circle-fill",
  info: "bi-info-circle-fill",
};

export function AlertBanner({
  variant = "info",
  message,
  onDismiss,
}: AlertBannerProps) {
  if (!message) return null;

  return (
    <div
      className={`ovs-alert ovs-alert--${variant} alert alert-${variant} alert-dismissible d-flex align-items-center py-2 small mb-3`}
      role="alert"
    >
      <i className={`bi ${VARIANT_ICON[variant]} me-2 ovs-alert__icon`} />
      <div className="ovs-alert__text flex-grow-1">{message}</div>
      {onDismiss && (
        <button
          type="button"
          className="btn-close btn-sm ovs-alert__close"
          onClick={onDismiss}
          aria-label="Tutup"
        />
      )}
    </div>
  );
}

export default AlertBanner;