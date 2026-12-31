import React from "react";
import { Link } from "react-router-dom";
import { FiHome, FiSearch } from "react-icons/fi";
import { useLanguage } from "../i18n/LanguageContext";

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <div className="page-shell narrow-shell">
      <section className="page-heading">
        <p className="eyebrow">404</p>
        <h1>{t("notFoundTitle")}</h1>
        <p>{t("notFoundCopy")}</p>
      </section>
      <div className="button-row">
        <Link className="button button-primary" to="/">
          <FiHome aria-hidden="true" />
          <span>{t("navHome")}</span>
        </Link>
        <Link className="button button-secondary" to="/workers">
          <FiSearch aria-hidden="true" />
          <span>{t("navFindWorkers")}</span>
        </Link>
      </div>
    </div>
  );
}
