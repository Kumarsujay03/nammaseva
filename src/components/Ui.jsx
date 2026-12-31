import React from "react";
import { FiAlertCircle, FiCheckCircle, FiInfo } from "react-icons/fi";

const ICONS = { info: FiInfo, error: FiAlertCircle, success: FiCheckCircle, warning: FiAlertCircle };

// kind: info | error | success | warning. Errors use role="alert", the rest "status".
export function Notice({ kind = "info", children, className = "", id }) {
  const Icon = ICONS[kind] || FiInfo;
  return (
    <div id={id} className={`notice notice-${kind} ${className}`.trim()} role={kind === "error" ? "alert" : "status"}>
      <Icon />
      <div className="notice-body">{children}</div>
    </div>
  );
}

// Grey placeholders that have the size of the final cards, so nothing jumps.
export function WorkerCardSkeletons({ count = 6, label }) {
  return (
    <div className="worker-grid" role="status" aria-label={label}>
      {Array.from({ length: count }, (_, index) => (
        <div className="worker-card skeleton-card" key={index} aria-hidden="true">
          <div className="skeleton skeleton-avatar" />
          <div className="worker-card-content">
            <div className="skeleton skeleton-line skeleton-line-wide" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line skeleton-line-short" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton({ label }) {
  return (
    <div className="page-shell" role="status" aria-label={label}>
      <div className="skeleton skeleton-heading" aria-hidden="true" />
      <div className="skeleton skeleton-block" aria-hidden="true" />
    </div>
  );
}
