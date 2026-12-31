import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createBooking, getCustomerProfile, saveCustomerProfile } from "../api/bookings";
import { getWorker, isValidIndianMobile } from "../api/workers";
import { useSession } from "../api/useSession";
import { getDemoWorker } from "../data/demoWorkers";
import { professionLabel } from "../data/categories";
import { useLanguage } from "../i18n/LanguageContext";
import { describeError } from "../lib/errors";
import { localDateString } from "../lib/format";
import { Notice, PageSkeleton } from "../components/Ui";

export default function BookingRequest() {
  const { workerId } = useParams();
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const session = useSession();
  const user = session.user;
  const [worker, setWorker] = useState(null);
  const [profile, setProfile] = useState({ full_name: "", phone: "" });
  const [preferredDate, setPreferredDate] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    const demoWorker = getDemoWorker(workerId);
    if (demoWorker) {
      setWorker(demoWorker);
      return () => { active = false; };
    }
    setWorker(null);
    getWorker(workerId)
      .then((record) => { if (active) setWorker(record); })
      .catch(() => { if (active) setWorker(false); });
    return () => { active = false; };
  }, [workerId]);

  const userId = user?.id;
  useEffect(() => {
    if (!userId) return undefined;
    let active = true;
    getCustomerProfile(userId)
      .then((saved) => {
        if (active && saved) setProfile({ full_name: saved.full_name || "", phone: saved.phone || "" });
      })
      .catch((profileError) => { if (active) setError(describeError(profileError, t, language, "accountLoadError")); });
    return () => { active = false; };
    // The profile is loaded once per sign-in; the language only affects the error text.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setPhoneError("");
    if (!isValidIndianMobile(profile.phone)) {
      setPhoneError(t("invalidPhone"));
      document.getElementById("booking-phone")?.focus();
      return;
    }
    setBusy(true);
    try {
      const savedProfile = await saveCustomerProfile(user.id, profile);
      await createBooking({
        worker_id: worker.id,
        worker_name: worker.name,
        worker_profession: worker.profession,
        customer_name: savedProfile.full_name,
        customer_phone: savedProfile.phone,
        service: worker.profession,
        customer_note: note.trim(),
        preferred_date: preferredDate || null,
      });
      setSuccess(true);
    } catch (bookingError) {
      setError(describeError(bookingError, t, language, "bookingError"));
    } finally {
      setBusy(false);
    }
  }

  const heading = (
    <section className="page-heading">
      <p className="eyebrow">{t("serviceRequest")}</p>
      <h1>{t("bookingTitle")}</h1>
      <p>{t("bookingCopy")}</p>
    </section>
  );

  let body;
  if (success) {
    body = (
      <section className="card empty-card" role="status">
        <p className="eyebrow">{t("requestSent")}</p>
        <h2>{t("bookingWaiting")}</h2>
        <p>{t("bookingWaitingCopy")}</p>
        <button type="button" className="button button-primary" onClick={() => navigate("/my-account")}>{t("viewMyBookings")}</button>
      </section>
    );
  } else if (worker === null) {
    return <PageSkeleton label={t("loading")} />;
  } else if (worker === false) {
    body = (
      <section className="empty-state">
        <h2>{t("workerNotFoundTitle")}</h2>
        <Link className="button button-secondary" to="/workers">{t("findAnotherWorker")}</Link>
      </section>
    );
  } else if (worker.isDemo) {
    body = (
      <section className="card empty-card">
        <h2>{t("sampleProfile")}</h2>
        <p>{t("demoNoBooking")}</p>
        <Link className="button button-secondary" to="/workers">{t("findRegisteredWorkers")}</Link>
      </section>
    );
  } else {
    body = (
      <div className="booking-grid">
        <section className="card">
          <p className="eyebrow">{t("yourWorker")}</p>
          <h2>{worker.name}</h2>
          <p>{professionLabel(worker.profession, language)}</p>
          <p>{(worker.serviceAreas || []).join(", ")}</p>
          <Link className="text-link" to={`/workers/${worker.id}`}>{t("viewProfile")}</Link>
        </section>
        <section className="card">
          {session.loading ? (
            <div className="skeleton skeleton-block" aria-hidden="true" />
          ) : !session.configured ? (
            <Notice kind="info">{t("accountsNeedSetup")}</Notice>
          ) : !user ? (
            <div className="empty-card">
              <h2>{t("signInToBook")}</h2>
              <p>{t("signInToBookCopy")}</p>
              <Link className="button button-primary" to={`/my-account?redirect=${encodeURIComponent(`/book/${worker.id}`)}`}>{t("signInOrCreate")}</Link>
            </div>
          ) : (
            <form className="form-stack" onSubmit={submit} noValidate>
              <h2>{t("bookingDetails")}</h2>
              <label className="field">
                <span className="field-label">{t("yourName")}</span>
                <input required maxLength="100" autoComplete="name" value={profile.full_name} onChange={(event) => setProfile({ ...profile, full_name: event.target.value })} />
              </label>
              <div className="field">
                <label className="field-label" htmlFor="booking-phone">{t("mobile")}</label>
                <input
                  id="booking-phone"
                  required
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  aria-invalid={phoneError ? "true" : undefined}
                  aria-describedby={phoneError ? "booking-phone-error" : undefined}
                  value={profile.phone}
                  onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
                />
                {phoneError && <span className="field-error" id="booking-phone-error">{phoneError}</span>}
              </div>
              <label className="field">
                <span className="field-label">{t("preferredDate")}</span>
                <input type="date" min={localDateString()} value={preferredDate} onChange={(event) => setPreferredDate(event.target.value)} />
              </label>
              <label className="field">
                <span className="field-label">{t("whatWork")}</span>
                <textarea rows="4" maxLength="1000" placeholder={t("whatWorkPlaceholder")} value={note} onChange={(event) => setNote(event.target.value)} />
              </label>
              {error && <Notice kind="error">{error}</Notice>}
              <button className={`button button-primary${busy ? " is-busy" : ""}`} disabled={busy}>
                {busy ? t("sendingRequest") : t("confirmBooking")}
              </button>
              <p className="field-help">{t("bookingPrivacyNote")}</p>
            </form>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="page-shell booking-shell">
      {heading}
      {success ? null : error && !user ? <Notice kind="error">{error}</Notice> : null}
      {body}
    </div>
  );
}
