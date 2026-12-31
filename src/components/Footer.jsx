import React from "react";
import { Link } from "react-router-dom";
import { MdHomeRepairService } from "react-icons/md";
import { useLanguage } from "../i18n/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand-block">
          <Link className="footer-brand" to="/">
            <span className="brand-mark" aria-hidden="true"><MdHomeRepairService /></span>
            <span>Namma Seva <span lang="kn">ನಮ್ಮ ಸೇವೆ</span></span>
          </Link>
          <p>{t("footerTagline")}</p>
          <p className="footer-place">{t("locationLine")}</p>
        </div>
        <nav className="footer-nav" aria-label={t("footerNavigation")}>
          <Link to="/workers">{t("navFindWorkers")}</Link>
          <Link to="/register">{t("navRegister")}</Link>
          <Link to="/about">{t("navAbout")}</Link>
          <Link to="/contact">{t("footerContact")}</Link>
          <Link to="/privacy">{t("footerPrivacy")}</Link>
          <Link to="/terms">{t("footerTerms")}</Link>
        </nav>
        <p className="footer-copy">{t("footerCopyright", { year })}</p>
      </div>
    </footer>
  );
}
