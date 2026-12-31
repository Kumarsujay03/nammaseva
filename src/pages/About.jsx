import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";

export default function About() {
  const { t } = useLanguage();
  return (
    <div className="page-shell narrow-shell">
      <p className="eyebrow">{t("locationLine")}</p>
      <h1>{t("aboutTitle")}</h1>
      <p className="lead">{t("aboutCopy")}</p>
      <p>{t("aboutHow")}</p>
      <p className="notice notice-info"><strong>{t("aboutNote")}</strong></p>
      <div className="button-row">
        <Link className="button button-primary" to="/workers">{t("navFindWorkers")}</Link>
        <Link className="button button-secondary" to="/register">{t("navRegister")}</Link>
      </div>
    </div>
  );
}
