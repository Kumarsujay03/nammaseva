import React, { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiCalendar, FiCheckCircle, FiMessageCircle, FiPhone, FiRefreshCw, FiStar } from "react-icons/fi";
import { averageRating, getReviews, getWorker, isValidIndianMobile, normalizeMobile } from "../api/workers";
import { useLanguage } from "../i18n/LanguageContext";
import { getDemoWorker } from "../data/demoWorkers";
import { professionLabel } from "../data/categories";
import { getWorkerCompletedBookingCount } from "../api/bookings";
import { Avatar, AvailabilityBadge } from "../components/WorkerCard";
import { Notice, PageSkeleton } from "../components/Ui";
import { formatDate, formatPrice } from "../lib/format";

function displayList(value) {
  return Array.isArray(value) ? value.join(", ") : value || "";
}

export default function WorkerProfile() {
  const { id } = useParams();
  const { language, t } = useLanguage();
  const [worker, setWorker] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [problem, setProblem] = useState("");
  const [completedBookings, setCompletedBookings] = useState(0);

  const load = useCallback(() => {
    let mounted = true;
    const demoWorker = getDemoWorker(id);
    setWorker(null);
    setReviews([]);
    setProblem("");
    setCompletedBookings(0);
    if (demoWorker) {
      setWorker(demoWorker);
      return () => { mounted = false; };
    }

    Promise.all([getWorker(id), getReviews(), getWorkerCompletedBookingCount(id).catch(() => 0)])
      .then(([record, allReviews, completedCount]) => {
        if (!mounted) return;
        if (record.status !== "approved") {
          setProblem("notfound");
          return;
        }
        setWorker(record);
        setReviews(allReviews);
        setCompletedBookings(completedCount);
      })
      .catch((error) => {
        if (mounted) setProblem(error?.key === "workerNotFound" ? "notfound" : "error");
      });
    return () => { mounted = false; };
  }, [id]);

  useEffect(() => load(), [load]);

  if (problem) {
    return (
      <div className="page-shell narrow-shell">
        <div className="empty-state">
          <h1>{problem === "notfound" ? t("notFound") : t("loadError")}</h1>
          <div className="button-row">
            {problem === "error" && (
              <button type="button" className="button button-primary" onClick={load}>
                <FiRefreshCw />
                <span>{t("tryAgain")}</span>
              </button>
            )}
            <Link className="button button-secondary" to="/workers">{t("navFindWorkers")}</Link>
          </div>
        </div>
      </div>
    );
  }
  if (!worker) return <PageSkeleton label={t("loading")} />;

  const rating = averageRating(reviews, worker.id);
  const workerReviews = reviews.filter((review) => (
    String(review.workerId) === String(worker.id) && review.status === "approved" &&
    Number(review.rating) >= 1 && Number(review.rating) <= 5
  ));
  const publicPhone = worker.publishedContact && isValidIndianMobile(worker.phone) ? normalizeMobile(worker.phone) : "";
  const whatsappUrl = publicPhone
    ? `https://wa.me/91${publicPhone}?${new URLSearchParams({ text: t("whatsappText") }).toString()}`
    : "";
  const name = worker.name || worker.fullName;

  return (
    <div className={`page-shell profile-shell${publicPhone ? " has-contact-bar" : ""}`}>
      <Link to="/workers" className="text-link back-link">
        <FiArrowLeft />
        <span>{t("navFindWorkers")}</span>
      </Link>
      <article className="profile-card">
        <div className="profile-top">
          <Avatar worker={worker} className="profile-avatar" />
          <div className="profile-heading">
            <p className="eyebrow">{t("profileTitle")}</p>
            <h1>{name}</h1>
            <p className="worker-profession">{professionLabel(worker.profession, language)}</p>
            <div className="badge-row">
              {worker.isDemo && <span className="demo-badge">{t("demoBadge")}</span>}
              {!worker.isDemo && <AvailabilityBadge status={worker.availabilityStatus} />}
              {worker.verified === true && <span className="verified-badge"><FiCheckCircle />{t("verified")}</span>}
            </div>
          </div>
        </div>
        {worker.isDemo && <Notice kind="info">{t("demoProfileNotice")}</Notice>}
        <div className="profile-details">
          <section>
            <h2>{t("experienceLabel")}</h2>
            <p>{worker.experience} {Number(worker.experience) === 1 ? t("year") : t("years")}</p>
          </section>
          <section>
            <h2>{t("completedJobs")}</h2>
            <p>{worker.isDemo ? t("sampleProfile") : completedBookings}</p>
          </section>
          {displayList(worker.skills) && <section><h2>{t("skills")}</h2><p>{displayList(worker.skills)}</p></section>}
          {displayList(worker.serviceAreas) && <section><h2>{t("serviceAreas")}</h2><p>{displayList(worker.serviceAreas)}</p></section>}
          {displayList(worker.languages) && <section><h2>{t("languages")}</h2><p>{displayList(worker.languages)}</p></section>}
          {worker.description && <section className="profile-wide"><h2>{t("aboutWorker")}</h2><p>{worker.description}</p></section>}
          {worker.workingHours && <section><h2>{t("workingHours")}</h2><p>{worker.workingHours}</p></section>}
          {worker.consultationFee != null && (
            <section>
              <h2>{t("visitFee")}</h2>
              <p>{formatPrice(worker.consultationFee, language)}</p>
              <p className="field-help">{t("finalQuoteNote")}</p>
            </section>
          )}
          <section className="profile-wide">
            <h2>{t("reviews")}</h2>
            {rating ? (
              <p className="worker-rating"><FiStar className="star" /><span>{rating.average.toLocaleString(language === "kn" ? "kn-IN" : "en-IN")} · {rating.count} {t("reviews")}</span></p>
            ) : <p>{t("noReviews")}</p>}
            {workerReviews.map((review) => (
              <article className="review-item" key={review.id}>
                <strong>{review.customerName || t("customer")}</strong>
                <p className="worker-rating"><FiStar className="star" /><span>{Number(review.rating)}</span></p>
                {review.text && <p>{review.text}</p>}
                {review.createdAt && <time dateTime={review.createdAt}>{formatDate(review.createdAt, language)}</time>}
              </article>
            ))}
            <p className="field-help">{t("aboutNote")}</p>
          </section>
        </div>
        {publicPhone && (
          <section className="contact-bar" aria-label={t("contactWorker")}>
            <a className="button button-primary" href={`tel:+91${publicPhone}`}>
              <FiPhone />
              <span>{t("callWorker")}</span>
            </a>
            <a className="button button-secondary" href={whatsappUrl} target="_blank" rel="noreferrer">
              <FiMessageCircle />
              <span>{t("whatsapp")}</span>
            </a>
            {!worker.isDemo && (
              <Link className="button button-secondary" to={`/book/${worker.id}`}>
                <FiCalendar />
                <span>{t("bookWorker")}</span>
              </Link>
            )}
          </section>
        )}
      </article>
    </div>
  );
}
