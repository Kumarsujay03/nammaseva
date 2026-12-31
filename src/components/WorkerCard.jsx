import React from "react";
import { Link } from "react-router-dom";
import { FiCheckCircle, FiChevronRight, FiClock, FiMapPin, FiStar } from "react-icons/fi";
import { useLanguage } from "../i18n/LanguageContext";
import { professionLabel } from "../data/categories";
import { formatPrice } from "../lib/format";

const AVAILABILITY_KEYS = {
  available: "availableNow",
  busy: "currentlyBusy",
  unavailable: "unavailable",
};

export function Avatar({ worker, className = "" }) {
  const name = worker.name || worker.fullName || "";
  return (
    <div className={`worker-avatar ${className}`} aria-hidden="true">
      {worker.photo
        ? <img src={worker.photo} alt="" width="64" height="64" loading="lazy" decoding="async" />
        : name.trim().charAt(0).toLocaleUpperCase()}
    </div>
  );
}

export function AvailabilityBadge({ status }) {
  const { t } = useLanguage();
  const value = AVAILABILITY_KEYS[status] ? status : "available";
  return (
    <span className={`availability-badge availability-${value}`}>
      <span className="availability-dot" aria-hidden="true" />
      {t(AVAILABILITY_KEYS[value])}
    </span>
  );
}

export function Rating({ rating }) {
  const { t, language } = useLanguage();
  if (!rating) return <p className="worker-meta">{t("noReviews")}</p>;
  return (
    <p className="worker-rating" aria-label={t("ratingLabel", { average: rating.average, count: rating.count })}>
      <FiStar aria-hidden="true" className="star" />
      <span>{rating.average.toLocaleString(language === "kn" ? "kn-IN" : "en-IN")} · {rating.count} {t("reviews")}</span>
    </p>
  );
}

// The whole card is clickable through one real link: its ::after covers the card.
export default function WorkerCard({ worker, rating }) {
  const { t, language } = useLanguage();
  const areas = Array.isArray(worker.serviceAreas) ? worker.serviceAreas : [];
  const name = worker.name || worker.fullName || "";
  const years = Number(worker.experience) || 0;

  return (
    <article className="worker-card">
      <Avatar worker={worker} />
      <div className="worker-card-content">
        <h3 className="worker-card-name">{name}</h3>
        <p className="worker-profession">{professionLabel(worker.profession, language)}</p>
        <div className="badge-row">
          {worker.isDemo && <span className="demo-badge">{t("demoBadge")}</span>}
          {!worker.isDemo && <AvailabilityBadge status={worker.availabilityStatus} />}
          {worker.verified === true && (
            <span className="verified-badge"><FiCheckCircle aria-hidden="true" />{t("verified")}</span>
          )}
        </div>
        {worker.consultationFee != null && (
          <p className="worker-meta worker-visit-fee">{t("firstVisitShort")}: {formatPrice(worker.consultationFee, language)}</p>
        )}
        <p className="worker-meta"><FiClock aria-hidden="true" />{years} {years === 1 ? t("year") : t("years")}</p>
        {areas.length > 0 && <p className="worker-meta"><FiMapPin aria-hidden="true" />{areas.join(", ")}</p>}
        <Rating rating={rating} />
        <Link className="card-link" to={`/workers/${worker.id}`}>
          <span>{t("viewProfile")}</span>
          <FiChevronRight aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
