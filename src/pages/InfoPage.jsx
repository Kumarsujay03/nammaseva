import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";

const pages = {
  contact: { title: "contactTitle", paragraphs: ["contactP1", "contactP2", "contactP3"], action: "navFindWorkers", to: "/workers" },
  privacy: { title: "privacyTitle", paragraphs: ["privacyP1", "privacyP2", "privacyP3", "privacyP4"], action: "navRegister", to: "/register" },
  terms: { title: "termsTitle", paragraphs: ["termsP1", "termsP2", "termsP3", "termsP4"], action: "navFindWorkers", to: "/workers" },
};

export default function InfoPage({ page }) {
  const { t } = useLanguage();
  const content = pages[page];

  return (
    <div className="page-shell narrow-shell">
      <p className="eyebrow">{t("locationLine")}</p>
      <h1>{t(content.title)}</h1>
      {content.paragraphs.map((key) => <p key={key} className="info-paragraph">{t(key)}</p>)}
      <Link className="button button-primary" to={content.to}>{t(content.action)}</Link>
    </div>
  );
}
