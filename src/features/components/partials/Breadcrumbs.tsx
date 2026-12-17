// ============================================================
// Module  : Partials Widget
// File    : src/features/components/partials/Breadcrumbs.tsx
//
// Purpose :
// Widget breadcrumb untuk menampilkan jalur navigasi
// hirarkis halaman.
// ============================================================

import { Link } from "react-router-dom";
import type { BreadcrumbItem } from "../../../types/master";

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  if (!items || items.length === 0) return null;

  return (
    <nav aria-label="breadcrumb" className="ovs-breadcrumb mb-2">
      <ol className="breadcrumb small mb-0 ovs-breadcrumb__list">
        {items.map((item, idx) => {
          const isLast = item.active || idx === items.length - 1;

          return (
            <li
              key={`${item.label}-${idx}`}
              className={`breadcrumb-item ovs-breadcrumb__item ${
                isLast ? "active text-dark fw-medium" : "text-muted"
              }`}
              aria-current={isLast ? "page" : undefined}
            >
              {item.to && !isLast ? (
                <Link to={item.to} className="text-decoration-none text-muted ovs-breadcrumb__link">
                  {item.label}
                </Link>
              ) : (
                <span>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default Breadcrumbs;