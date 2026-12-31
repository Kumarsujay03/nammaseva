import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiLogOut } from "react-icons/fi";
import { getSupabase } from "../../api/supabase";
import { getBookingReviews, getCustomerBookings, getCustomerProfile, saveCustomerProfile, submitBookingReview } from "../../api/bookings";
import AccountGate from "../../components/AccountGate";
import { Notice } from "../../components/Ui";
import { professionLabel } from "../../data/categories";
import { useLanguage } from "../../i18n/LanguageContext";
import { describeError } from "../../lib/errors";
import { formatDate } from "../../lib/format";
import { isValidIndianMobile } from "../../api/workers";
import CustomerWorkRequests from "./CustomerWorkRequests";

const RATINGS = ["5", "4", "3", "2", "1"];

function Dashboard({ user }) {
  const { language, t } = useLanguage();
  const [profile, setProfile] = useState({ full_name: "", phone: "" });
  const [bookings, setBookings] = useState([]);
  const [reviewed, setReviewed] = useState(new Set());
  const [reviewDrafts, setReviewDrafts] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  const load = useCallback(async () => {
    try {
      const [customerProfile, rows] = await Promise.all([getCustomerProfile(user.id), getCustomerBookings(user.id)]);
      const reviewRows = await getBookingReviews(rows.map((booking) => booking.id), user.id);
      setProfile({ full_name: customerProfile?.full_name || "", phone: customerProfile?.phone || "" });
      setBookings(rows);
      setReviewed(new Set(reviewRows.map((review) => review.booking_id)));
      setError("");
    } catch (loadError) {
      setError(describeError(loadError, t, language, "accountLoadError"));
    } finally {
      setLoaded(true);
    }
    // The text of an error is not worth reloading for.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  useEffect(() => { load(); }, [load]);

  async function saveProfile(event) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setMessage("");
    setPhoneError("");
    if (!isValidIndianMobile(profile.phone)) {
      setPhoneError(t("invalidPhone"));
      document.getElementById("customer-phone")?.focus();
      return;
    }
    setBusy("profile");
    try {
      const saved = await saveCustomerProfile(user.id, profile);
      setProfile({ full_name: saved.full_name, phone: saved.phone });
      setMessage(t("customerProfileSaved"));
    } catch (saveError) {
      setError(describeError(saveError, t, language, "profileSaveError"));
    } finally {
      setBusy("");
    }
  }

  async function leaveReview(event, booking) {
    event.preventDefault();
    if (busy) return;
    setBusy(booking.id);
    setError("");
    setMessage("");
    const draft = reviewDrafts[booking.id] || { rating: "5", text: "" };
    try {
      await submitBookingReview(booking.id, draft.rating, draft.text);
      setMessage(t("feedbackThanks"));
      await load();
    } catch (reviewError) {
      setError(describeError(reviewError, t, language, "feedbackError"));
    } finally {
      setBusy("");
    }
  }

  function setDraft(bookingId, patch) {
    setReviewDrafts((current) => ({ ...current, [bookingId]: { rating: "5", text: "", ...current[bookingId], ...patch } }));
  }

  async function signOut() {
    try {
      await getSupabase().auth.signOut();
    } catch (signOutError) {
      setError(describeError(signOutError, t, language, "signOutError"));
    }
  }

  return (
    <div className="page-shell dashboard-shell">
      <section className="page-heading">
        <p className="eyebrow">{t("customerAccount")}</p>
        <h1>{t("customerTitle")}</h1>
        <p>{t("customerCopy")}</p>
      </section>
      <div className="dash-topline">
        <span className="user-text">{t("signedInAs", { email: user.email })}</span>
        <button type="button" className="button button-quiet" onClick={signOut}>
          <FiLogOut />
          <span>{t("signOut")}</span>
        </button>
      </div>
      <nav className="anchor-chips" aria-label={t("onThisPage")}>
        <Link className="chip" to="#bookings">{t("myBookings")}</Link>
        <Link className="chip" to="#work-requests">{t("navPostJob")}</Link>
        <Link className="chip" to="#details">{t("customerDetails")}</Link>
      </nav>
      {message && <Notice kind="success">{message}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}

      <section id="bookings" className="dash-section" aria-labelledby="bookings-title">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">{t("serviceHistory")}</p>
            <h2 id="bookings-title">{t("myBookings")}</h2>
          </div>
          <Link className="button button-secondary" to="/workers">{t("findAWorker")}</Link>
        </div>
        {!loaded ? (
          <div className="skeleton skeleton-block" role="status" aria-label={t("loading")} />
        ) : !bookings.length ? (
          <div className="card empty-card">
            <h3>{t("noBookingsYet")}</h3>
            <p>{t("noBookingsCopy")}</p>
            <Link className="button button-primary" to="/workers">{t("browseWorkers")}</Link>
          </div>
        ) : (
          <div className="stack">
            {bookings.map((booking) => {
              const draft = reviewDrafts[booking.id] || { rating: "5", text: "" };
              return (
                <article className="card booking-card" key={booking.id}>
                  <div className="card-top">
                    <div>
                      <p className="eyebrow">{professionLabel(booking.service, language)}</p>
                      <h3>{booking.worker_name}</h3>
                      <p>{professionLabel(booking.worker_profession, language)}</p>
                    </div>
                    <span className={`status-pill status-${booking.status}`}>{t(`status_${booking.status}`)}</span>
                  </div>
                  <p className="meta-line">
                    {t("bookedOn", { date: formatDate(booking.created_at, language) })}
                    {booking.preferred_date ? ` · ${t("requestedDate", { date: formatDate(booking.preferred_date, language) })}` : ""}
                  </p>
                  {booking.customer_note && <p className="user-text">{booking.customer_note}</p>}
                  {booking.status === "completed" && !reviewed.has(booking.id) && (
                    <form className="form-stack review-form" onSubmit={(event) => leaveReview(event, booking)}>
                      <h4>{t("leaveFeedbackTitle")}</h4>
                      <label className="field">
                        <span className="field-label">{t("rating")}</span>
                        <select value={draft.rating} onChange={(event) => setDraft(booking.id, { rating: event.target.value })}>
                          {RATINGS.map((value) => <option key={value} value={value}>{t(`rating${value}`)}</option>)}
                        </select>
                      </label>
                      <label className="field">
                        <span className="field-label">{t("yourFeedback")}</span>
                        <textarea rows="3" maxLength="1000" placeholder={t("feedbackPlaceholder")} value={draft.text} onChange={(event) => setDraft(booking.id, { text: event.target.value })} />
                      </label>
                      <button className={`button button-primary${busy === booking.id ? " is-busy" : ""}`} disabled={Boolean(busy)}>
                        {busy === booking.id ? t("saving") : t("submitFeedback")}
                      </button>
                    </form>
                  )}
                  {reviewed.has(booking.id) && <p className="review-submitted" role="status">{t("feedbackSubmitted")}</p>}
                  {booking.worker_id && <Link className="text-link" to={`/workers/${booking.worker_id}`}>{t("viewWorkerProfile")}</Link>}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <CustomerWorkRequests user={user} profile={profile} />

      <section id="details" className="dash-section" aria-labelledby="details-title">
        <h2 id="details-title">{t("customerDetails")}</h2>
        <form className="card form-stack" onSubmit={saveProfile} noValidate>
          <label className="field">
            <span className="field-label">{t("fullName")}</span>
            <input required maxLength="100" autoComplete="name" value={profile.full_name} onChange={(event) => setProfile({ ...profile, full_name: event.target.value })} />
          </label>
          <div className="field">
            <label className="field-label" htmlFor="customer-phone">{t("mobile")}</label>
            <input
              id="customer-phone"
              required
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              aria-invalid={phoneError ? "true" : undefined}
              aria-describedby={phoneError ? "customer-phone-error" : undefined}
              value={profile.phone}
              onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
            />
            {phoneError && <span className="field-error" id="customer-phone-error">{phoneError}</span>}
          </div>
          <button className={`button button-primary${busy === "profile" ? " is-busy" : ""}`} disabled={Boolean(busy)}>
            {busy === "profile" ? t("saving") : t("saveCustomerProfile")}
          </button>
        </form>
      </section>
    </div>
  );
}

export default function CustomerAccount() {
  return <AccountGate kind="customer">{(user) => <Dashboard user={user} />}</AccountGate>;
}
