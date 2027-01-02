import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FiCheckCircle, FiUserCheck } from "react-icons/fi";
import TurnstileField from "../components/TurnstileField";
import { Notice } from "../components/Ui";
import { createWorker, getOwnWorker, isValidIndianMobile, normalizeMobile, parseExperience, parseVisitFee, photoProblem } from "../api/workers";
import { useSession } from "../api/useSession";
import { isShowcaseMode, turnstileSiteKey } from "../config/turnstile";
import { categories, categoryLabel } from "../data/categories";
import { useLanguage } from "../i18n/LanguageContext";
import { describeError } from "../lib/errors";

const initialForm = {
  name: "",
  phone: "",
  profession: "",
  skills: "",
  experience: "",
  serviceAreas: "",
  description: "",
  languages: "",
  workingHours: "",
  consultationFee: "",
  publishedContact: false,
};

// The order in which invalid fields are looked for when focus moves to the first one.
const FIELD_ORDER = ["name", "phone", "profession", "experience", "serviceAreas", "languages", "consultationFee", "description", "photo", "publishedContact", "turnstile"];

function splitValues(value) {
  return value.split(",").map((part) => part.trim()).filter(Boolean);
}

export default function WorkerRegistration() {
  const { language, t } = useLanguage();
  const session = useSession();
  const turnstileBypassed = isShowcaseMode();
  const turnstileRequired = import.meta.env.PROD && !turnstileBypassed;
  const registrationUnavailable = turnstileRequired && !turnstileSiteKey;
  const showcaseTurnstileBypass = import.meta.env.PROD && turnstileBypassed;
  const [form, setForm] = useState(initialForm);
  const [photo, setPhoto] = useState(null);
  const [photoInputKey, setPhotoInputKey] = useState(0);
  const [photoPreview, setPhotoPreview] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [existingProfile, setExistingProfile] = useState(false);
  const fieldRefs = useRef({});
  const pendingFocus = useRef("");

  const userId = session.user?.id;
  useEffect(() => {
    if (!userId) {
      setExistingProfile(false);
      return undefined;
    }
    let active = true;
    getOwnWorker(userId)
      .then((worker) => { if (active) setExistingProfile(Boolean(worker)); })
      .catch(() => {});
    return () => { active = false; };
  }, [userId]);

  useEffect(() => {
    if (!photo) {
      setPhotoPreview("");
      return undefined;
    }
    const preview = URL.createObjectURL(photo);
    setPhotoPreview(preview);
    return () => URL.revokeObjectURL(preview);
  }, [photo]);

  // Move focus to the first invalid field once the error text is on the page.
  useEffect(() => {
    if (!pendingFocus.current) return;
    const target = fieldRefs.current[pendingFocus.current];
    pendingFocus.current = "";
    if (target && typeof target.focus === "function") target.focus();
  }, [errors]);

  function clearMessages() {
    setSuccess(false);
    setRequestError("");
  }

  function update(event) {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    clearMessages();
  }

  function updatePhoto(event) {
    setPhoto(event.target.files?.[0] || null);
    setErrors((current) => ({ ...current, photo: "" }));
    clearMessages();
  }

  function validate() {
    const next = {};
    ["name", "phone", "profession", "experience", "serviceAreas", "description", "languages"].forEach((field) => {
      if (!String(form[field]).trim()) next[field] = t("required");
    });
    if (form.phone.trim() && !isValidIndianMobile(form.phone)) next.phone = t("invalidPhone");
    if (form.experience.trim() && Number.isNaN(parseExperience(form.experience))) next.experience = t("invalidExperience");
    if (Number.isNaN(parseVisitFee(form.consultationFee))) next.consultationFee = t("invalidVisitFee");
    const problem = photoProblem(photo);
    if (problem) next.photo = t(problem);
    if (!form.publishedContact) next.publishedContact = t("consentRequired");
    if (turnstileRequired && !turnstileToken) next.turnstile = t("turnstileRequired");
    const first = FIELD_ORDER.find((field) => next[field]);
    pendingFocus.current = first || "";
    setErrors(next);
    return !first;
  }

  async function submit(event) {
    event.preventDefault();
    if (submitting) return;
    clearMessages();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await createWorker({
        name: form.name.trim(),
        phone: normalizeMobile(form.phone),
        // Always the English name, so job alerts match whatever the page language is.
        profession: form.profession,
        skills: splitValues(form.skills),
        experience: parseExperience(form.experience),
        serviceAreas: splitValues(form.serviceAreas),
        description: form.description.trim(),
        languages: splitValues(form.languages),
        workingHours: form.workingHours.trim(),
        consultationFee: parseVisitFee(form.consultationFee),
        publishedContact: true,
      }, photo, turnstileRequired ? turnstileToken : "");
      setForm(initialForm);
      setPhoto(null);
      setPhotoInputKey((key) => key + 1);
      setSuccess(true);
    } catch (error) {
      setRequestError(describeError(error, t, language, "registrationError"));
    } finally {
      // A Turnstile token works once, so every attempt needs a fresh one.
      setTurnstileToken("");
      setTurnstileResetKey((key) => key + 1);
      setSubmitting(false);
    }
  }

  function field(name) {
    const hasError = Boolean(errors[name]);
    return {
      id: `reg-${name}`,
      name,
      ref: (node) => { fieldRefs.current[name] = node; },
      "aria-invalid": hasError ? "true" : undefined,
      "aria-describedby": hasError ? `reg-${name}-error` : undefined,
    };
  }

  function fieldError(name) {
    return errors[name]
      ? <span className="field-error" id={`reg-${name}-error`}>{errors[name]}</span>
      : null;
  }

  const heading = (
    <section className="page-heading">
      <p className="eyebrow">{t("locationLine")}</p>
      <h1>{t("registerTitle")}</h1>
      <p>{t("registerCopy")}</p>
    </section>
  );

  if (existingProfile) {
    return (
      <div className="page-shell form-shell">
        {heading}
        <div className="card empty-card">
          <FiUserCheck className="empty-icon" />
          <h2>{t("alreadyHaveProfile")}</h2>
          <p>{t("alreadyHaveProfileCopy")}</p>
          <Link className="button button-primary" to="/my-profile">{t("openDashboard")}</Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="page-shell form-shell">
        {heading}
        <div className="card empty-card" role="status">
          <FiCheckCircle className="empty-icon ok" />
          <h2>{t("registrationSuccessTitle")}</h2>
          <p>{t("registrationSuccess")}</p>
          <div className="button-row">
            <Link className="button button-primary" to="/my-profile">{t("viewYourProfile")}</Link>
            <Link className="button button-secondary" to="/workers">{t("navFindWorkers")}</Link>
          </div>
        </div>
      </div>
    );
  }

  const signedOut = session.configured && !session.loading && !session.user;

  return (
    <div className="page-shell form-shell">
      {heading}
      {!session.configured && <Notice kind="info">{t("accountsNeedSetup")}</Notice>}
      {signedOut && (
        <Notice kind="warning" className="signin-callout">
          <p><strong>{t("registerSignInTitle")}</strong> {t("registerSignInCopy")}</p>
          <Link className="button button-primary" to="/my-profile?redirect=/register">{t("registerSignInButton")}</Link>
        </Notice>
      )}
      {showcaseTurnstileBypass && <Notice kind="warning">{t("showcaseTurnstileDisabled")}</Notice>}
      <form className="card form-card" onSubmit={submit} noValidate>
        <div className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="reg-name">{t("fullName")} *</label>
            <input {...field("name")} value={form.name} onChange={update} autoComplete="name" required />
            {fieldError("name")}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="reg-phone">{t("mobile")} *</label>
            <input {...field("phone")} value={form.phone} onChange={update} type="tel" inputMode="tel" autoComplete="tel" required />
            {fieldError("phone")}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="reg-profession">{t("profession")} *</label>
            <select {...field("profession")} value={form.profession} onChange={update} required>
              <option value="">{t("chooseProfession")}</option>
              {categories.map((category) => (
                <option key={category.id} value={category.en}>{categoryLabel(category, language)}</option>
              ))}
            </select>
            {fieldError("profession")}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="reg-experience">{t("experienceYears")} *</label>
            <input {...field("experience")} type="number" inputMode="numeric" min="0" max="80" step="1" value={form.experience} onChange={update} required />
            {fieldError("experience")}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="reg-skills">{t("additionalSkills")}</label>
            <input {...field("skills")} value={form.skills} onChange={update} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="reg-serviceAreas">{t("serviceAreasInput")} *</label>
            <input {...field("serviceAreas")} value={form.serviceAreas} onChange={update} placeholder={t("localityPlaceholder")} required />
            {fieldError("serviceAreas")}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="reg-languages">{t("spokenLanguages")} *</label>
            <input {...field("languages")} value={form.languages} onChange={update} placeholder={t("spokenLanguagesPlaceholder")} required />
            {fieldError("languages")}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="reg-workingHours">{t("workingHoursInput")}</label>
            <input {...field("workingHours")} value={form.workingHours} onChange={update} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="reg-consultationFee">{t("visitFeeInput")}</label>
            <input {...field("consultationFee")} type="number" inputMode="decimal" min="0" max="500000" step="0.01" value={form.consultationFee} onChange={update} />
            <small className="field-help">{t("visitFeeHelp")}</small>
            {fieldError("consultationFee")}
          </div>
          <div className="field form-span">
            <label className="field-label" htmlFor="reg-description">{t("description")} *</label>
            <textarea {...field("description")} rows="4" maxLength="500" value={form.description} onChange={update} required />
            {fieldError("description")}
          </div>
          <div className="field form-span">
            <label className="field-label" htmlFor="reg-photo">{t("photo")}</label>
            <input {...field("photo")} key={photoInputKey} type="file" accept="image/jpeg,image/png,image/webp" onChange={updatePhoto} />
            {photoPreview && <img className="registration-photo-preview" src={photoPreview} alt={t("photoPreview")} width="110" height="110" />}
            {fieldError("photo")}
          </div>
        </div>
        <div className="field">
          <label className="check-field consent-label" htmlFor="reg-publishedContact">
            <input
              {...field("publishedContact")}
              type="checkbox"
              checked={form.publishedContact}
              onChange={update}
            />
            <span>{t("publishConsent")}</span>
          </label>
          {fieldError("publishedContact")}
        </div>
        {turnstileRequired && (
          <div className="registration-antispam">
            <TurnstileField resetKey={turnstileResetKey} onVerify={setTurnstileToken} label={t("registrationSetupRequired")} />
            <div tabIndex={-1} ref={(node) => { fieldRefs.current.turnstile = node; }}>{fieldError("turnstile")}</div>
          </div>
        )}
        {requestError && <Notice kind="error">{requestError}</Notice>}
        <button
          className={`button button-primary registration-submit${submitting ? " is-busy" : ""}`}
          type="submit"
          disabled={submitting || registrationUnavailable}
          aria-describedby={registrationUnavailable ? "registration-setup-warning" : undefined}
        >
          {submitting ? t("submitting") : t("submitRegistration")}
        </button>
      </form>
      <p className="field-help">{t("aboutNote")}</p>
    </div>
  );
}
