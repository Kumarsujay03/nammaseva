import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiLogOut } from "react-icons/fi";
import { getSupabase } from "../../api/supabase";
import { buildWorkerUpdates, deleteOwnWorker, getOwnWorker, getOwnWorkerReviews, photoProblem, saveOwnWorker, setOwnAvailability } from "../../api/workers";
import AccountGate from "../../components/AccountGate";
import { Notice } from "../../components/Ui";
import { Rating } from "../../components/WorkerCard";
import { categories, categoryLabel, professionLabel } from "../../data/categories";
import { useLanguage } from "../../i18n/LanguageContext";
import { describeError } from "../../lib/errors";
import { formatDate } from "../../lib/format";
import WorkerBookings from "./WorkerBookings";
import WorkerWorkRequests from "./WorkerWorkRequests";

const AVAILABILITY = ["available", "busy", "unavailable"];
// [field, label key, input kind]
const FIELDS = [
  ["name", "fullName", "text"],
  ["phone", "mobile", "tel"],
  ["profession", "profession", "profession"],
  ["experience", "experienceYears", "number"],
  ["service_areas", "serviceAreasInput", "text"],
  ["skills", "skillsInput", "text"],
  ["languages", "languagesInput", "text"],
  ["working_hours", "workingHoursInput", "text"],
  ["consultation_fee", "visitFeeInput", "fee"],
  ["description", "aboutYourWork", "textarea"],
];
const FIELD_ORDER = FIELDS.map(([field]) => field);

function toForm(worker) {
  const category = categories.find((item) => item.kn === worker.profession);
  return {
    name: worker.name || "",
    phone: worker.phone || "",
    profession: category ? category.en : worker.profession || "",
    experience: worker.experience ?? "",
    service_areas: (worker.service_areas || []).join(", "),
    skills: (worker.skills || []).join(", "),
    languages: (worker.languages || []).join(", "),
    working_hours: worker.working_hours || "",
    consultation_fee: worker.consultation_fee ?? "",
    description: worker.description || "",
  };
}

function Dashboard({ user }) {
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [worker, setWorker] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [photo, setPhoto] = useState(null);
  const [photoInputKey, setPhotoInputKey] = useState(0);
  const [photoError, setPhotoError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const fieldRefs = useRef({});
  const pendingFocus = useRef("");

  const load = useCallback(async () => {
    try {
      const own = await getOwnWorker(user.id);
      setWorker(own);
      if (own) {
        setForm(toForm(own));
        setReviews(await getOwnWorkerReviews(own.id));
      }
      setError("");
    } catch (loadError) {
      setError(describeError(loadError, t, language, "profileLoadError"));
    } finally {
      setLoaded(true);
    }
    // The text of an error is not worth reloading for.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!pendingFocus.current) return;
    const target = fieldRefs.current[pendingFocus.current];
    pendingFocus.current = "";
    if (target) target.focus();
  }, [fieldErrors, photoError]);

  function setField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: "" }));
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setMessage("");
    const { errors, updates } = buildWorkerUpdates(form);
    const problem = photoProblem(photo);
    const first = FIELD_ORDER.find((field) => errors[field]) || (problem ? "photo" : "");
    setFieldErrors(Object.fromEntries(Object.entries(errors).map(([field, key]) => [field, t(key)])));
    setPhotoError(problem ? t(problem) : "");
    if (first) {
      pendingFocus.current = first;
      return;
    }
    setBusy("save");
    try {
      await saveOwnWorker(worker, updates, photo);
      setPhoto(null);
      setPhotoInputKey((key) => key + 1);
      setMessage(t("profileUpdated"));
      await load();
    } catch (saveError) {
      setError(describeError(saveError, t, language, "profileSaveError"));
    } finally {
      setBusy("");
    }
  }

  async function deleteProfile() {
    if (busy || !window.confirm(t("confirmDeleteProfile"))) return;
    setBusy("delete");
    setError("");
    setMessage("");
    try {
      await deleteOwnWorker(worker);
      await getSupabase().auth.signOut();
      navigate("/");
    } catch (deleteError) {
      setError(describeError(deleteError, t, language, "profileDeleteError"));
      setBusy("");
    }
  }

  async function changeAvailability(status) {
    if (busy) return;
    setBusy("availability");
    setError("");
    setMessage("");
    try {
      const saved = await setOwnAvailability(worker.id, status);
      setWorker((current) => ({ ...current, availability_status: saved }));
      setMessage(t("availabilityUpdated"));
    } catch (availabilityError) {
      setError(describeError(availabilityError, t, language, "availabilityError"));
    } finally {
      setBusy("");
    }
  }

  async function signOut() {
    try {
      await getSupabase().auth.signOut();
    } catch (signOutError) {
      setError(describeError(signOutError, t, language, "signOutError"));
    }
  }

  function renderField([field, labelKey, kind]) {
    const id = `worker-${field}`;
    const errorText = fieldErrors[field];
    const common = {
      id,
      ref: (node) => { fieldRefs.current[field] = node; },
      "aria-invalid": errorText ? "true" : undefined,
      "aria-describedby": errorText ? `${id}-error` : undefined,
      value: form[field] ?? "",
      onChange: (event) => setField(field, event.target.value),
    };
    let control;
    if (kind === "textarea") {
      control = <textarea {...common} rows="4" maxLength="500" />;
    } else if (kind === "profession") {
      const known = categories.some((category) => category.en === form.profession);
      control = (
        <select {...common}>
          <option value="">{t("chooseProfession")}</option>
          {!known && form.profession && <option value={form.profession}>{form.profession}</option>}
          {categories.map((category) => (
            <option key={category.id} value={category.en}>{categoryLabel(category, language)}</option>
          ))}
        </select>
      );
    } else if (kind === "number") {
      control = <input {...common} type="number" inputMode="numeric" min="0" max="80" step="1" />;
    } else if (kind === "fee") {
      control = <input {...common} type="number" inputMode="decimal" min="0" max="500000" step="0.01" />;
    } else {
      control = <input {...common} type={kind} inputMode={kind === "tel" ? "tel" : undefined} />;
    }
    return (
      <div key={field} className={`field${field === "description" ? " form-span" : ""}`}>
        <label className="field-label" htmlFor={id}>{t(labelKey)}</label>
        {control}
        {field === "consultation_fee" && <small className="field-help">{t("visitFeeDashboardHelp")}</small>}
        {errorText && <span className="field-error" id={`${id}-error`}>{errorText}</span>}
      </div>
    );
  }

  const heading = (
    <section className="page-heading">
      <p className="eyebrow">{t("workerDashboard")}</p>
      <h1>{t("workerTitle")}</h1>
      <p>{t("workerCopy")}</p>
    </section>
  );
  const topline = (
    <div className="dash-topline">
      <span className="user-text">{t("signedInAs", { email: user.email })}</span>
      <button type="button" className="button button-quiet" onClick={signOut}>
        <FiLogOut />
        <span>{t("signOut")}</span>
      </button>
    </div>
  );

  if (!loaded) {
    return (
      <div className="page-shell dashboard-shell">
        {heading}
        <div className="skeleton skeleton-block" role="status" aria-label={t("loading")} />
      </div>
    );
  }

  if (!worker) {
    return (
      <div className="page-shell dashboard-shell">
        {heading}
        {topline}
        {error && <Notice kind="error">{error}</Notice>}
        <div className="card empty-card">
          <h2>{t("profileNotSetUp")}</h2>
          <p>{t("profileNotSetUpCopy")}</p>
          <Link className="button button-primary" to="/register">{t("registerYourProfile")}</Link>
        </div>
      </div>
    );
  }

  const averageValue = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0;
  const rating = reviews.length ? { average: Math.round(averageValue * 10) / 10, count: reviews.length } : null;

  return (
    <div className="page-shell dashboard-shell">
      {heading}
      {topline}
      <div className="card profile-summary">
        {worker.photoUrl
          ? <img className="account-photo" src={worker.photoUrl} alt="" width="82" height="82" decoding="async" />
          : <div className="account-avatar" aria-hidden="true">{worker.name?.slice(0, 1)}</div>}
        <div>
          <h2>{worker.name}</h2>
          <p>
            {professionLabel(worker.profession, language)} · <span className={`worker-status status-${worker.status}`}>{t(`profileStatus_${worker.status}`)}</span>
          </p>
        </div>
      </div>
      <nav className="anchor-chips" aria-label={t("onThisPage")}>
        <Link className="chip" to="#availability">{t("yourAvailability")}</Link>
        <Link className="chip" to="#bookings">{t("customerBookings")}</Link>
        <Link className="chip" to="#work-requests">{t("customerWorkRequests")}</Link>
        <Link className="chip" to="#profile">{t("yourProfile")}</Link>
        <Link className="chip" to="#feedback">{t("customerFeedback")}</Link>
      </nav>
      {message && <Notice kind="success">{message}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}

      <section id="availability" className="dash-section card availability-control" aria-labelledby="availability-heading">
        <div>
          <h2 id="availability-heading">{t("yourAvailability")}</h2>
          <p>{t("availabilityCopy")}</p>
        </div>
        <div className="availability-actions" role="group" aria-label={t("yourAvailability")}>
          {AVAILABILITY.map((status) => (
            <button
              key={status}
              type="button"
              className={`availability-option${worker.availability_status === status ? " is-selected" : ""}`}
              aria-pressed={worker.availability_status === status}
              disabled={Boolean(busy)}
              onClick={() => changeAvailability(status)}
            >
              {t(`availability_${status}`)}
            </button>
          ))}
        </div>
      </section>

      <WorkerBookings workerId={worker.id} />
      <WorkerWorkRequests worker={worker} user={user} />

      <section id="profile" className="dash-section" aria-labelledby="profile-title">
        <h2 id="profile-title">{t("yourProfile")}</h2>
        <form className="card form-card" onSubmit={saveProfile} noValidate>
          <div className="form-grid">
            {FIELDS.map(renderField)}
            <div className="field form-span">
              <label className="field-label" htmlFor="worker-photo">{t("changePhoto")}</label>
              <input
                id="worker-photo"
                key={photoInputKey}
                ref={(node) => { fieldRefs.current.photo = node; }}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-invalid={photoError ? "true" : undefined}
                aria-describedby={photoError ? "worker-photo-error" : "worker-photo-help"}
                onChange={(event) => { setPhoto(event.target.files?.[0] || null); setPhotoError(""); }}
              />
              <small className="field-help" id="worker-photo-help">{t("photoHelp")}</small>
              {photoError && <span className="field-error" id="worker-photo-error">{photoError}</span>}
            </div>
          </div>
          <div className="button-row">
            <button className={`button button-primary${busy === "save" ? " is-busy" : ""}`} disabled={Boolean(busy)}>
              {busy === "save" ? t("saving") : t("saveChanges")}
            </button>
            <button type="button" className="button button-danger" disabled={Boolean(busy)} onClick={deleteProfile}>
              {t("deleteMyProfile")}
            </button>
          </div>
        </form>
      </section>

      <section id="feedback" className="dash-section" aria-labelledby="feedback-title">
        <h2 id="feedback-title">{t("customerFeedback")}</h2>
        {rating && <Rating rating={rating} />}
        {reviews.length ? (
          <div className="stack">
            {reviews.map((review) => (
              <article className="card" key={review.id}>
                <p className="worker-rating">
                  <strong>{t("ratingOutOf", { rating: review.rating })}</strong>
                  <time dateTime={review.created_at}>{formatDate(review.created_at, language)}</time>
                </p>
                <p className="user-text">{review.text || t("ratingOnly")}</p>
              </article>
            ))}
          </div>
        ) : <p className="muted">{t("noFeedbackYet")}</p>}
      </section>
    </div>
  );
}

export default function WorkerAccount() {
  return <AccountGate kind="worker">{(user) => <Dashboard user={user} />}</AccountGate>;
}
