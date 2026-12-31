import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiChevronDown, FiGlobe, FiMenu, FiUser, FiUserPlus } from "react-icons/fi";
import { MdHomeRepairService } from "react-icons/md";
import { useLanguage } from "../i18n/LanguageContext";
import Overlay from "./Overlay";

const POST_JOB = { pathname: "/my-account", hash: "#work-requests" };

function isCurrent(location, link) {
  if (link.hash) return location.pathname === link.pathname && location.hash === link.hash;
  if (link.pathname === "/") return location.pathname === "/";
  if (link.exact) return location.pathname === link.pathname && location.hash !== POST_JOB.hash;
  return location.pathname === link.pathname || location.pathname.startsWith(`${link.pathname}/`);
}

function NavItem({ link, location, className = "nav-link", onClick }) {
  const current = isCurrent(location, link);
  return (
    <Link
      className={className}
      to={{ pathname: link.pathname, hash: link.hash || "" }}
      aria-current={current ? "page" : undefined}
      onClick={onClick}
    >
      {link.icon}
      <span>{link.label}</span>
    </Link>
  );
}

export default function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const accountRef = useRef(null);
  const accountButtonRef = useRef(null);

  const primaryLinks = [
    { pathname: "/", label: t("navHome") },
    { pathname: "/workers", label: t("navFindWorkers") },
    { ...POST_JOB, label: t("navPostJob") },
    { pathname: "/about", label: t("navAbout") },
  ];
  const accountLinks = [
    { pathname: "/my-account", exact: true, label: t("navMyBookings") },
    { pathname: "/my-profile", label: t("navWorkerDashboard") },
  ];
  const accountActive = accountLinks.some((link) => isCurrent(location, link));

  // Both menus close when the address changes.
  useEffect(() => {
    setDrawerOpen(false);
    setAccountOpen(false);
  }, [location.pathname, location.search, location.hash]);

  // The account menu closes on Escape and on a click outside it.
  useEffect(() => {
    if (!accountOpen) return undefined;
    function onPointerDown(event) {
      if (accountRef.current && !accountRef.current.contains(event.target)) setAccountOpen(false);
    }
    function onKeyDown(event) {
      if (event.key === "Escape") {
        setAccountOpen(false);
        accountButtonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [accountOpen]);

  const nextLanguage = language === "en" ? "kn" : "en";
  const languageButton = (
    <button
      type="button"
      className="button button-quiet language-button"
      lang={nextLanguage}
      onClick={() => setLanguage(nextLanguage)}
      aria-label={`${t("switchLanguage")}: ${t("otherLanguage")}`}
    >
      <FiGlobe aria-hidden="true" />
      <span>{t("otherLanguage")}</span>
    </button>
  );

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="brand" to="/" aria-label={t("brandHome")}>
          <span className="brand-mark" aria-hidden="true"><MdHomeRepairService /></span>
          <span className="brand-text">
            <strong>Namma Seva</strong>
            <small lang="kn">ನಮ್ಮ ಸೇವೆ</small>
          </span>
        </Link>

        <nav className="nav-primary" aria-label={t("mainNavigation")}>
          {primaryLinks.map((link) => (
            <NavItem key={`${link.pathname}${link.hash || ""}`} link={link} location={location} />
          ))}
        </nav>

        <div className="nav-actions">
          {languageButton}

          <div className="account-menu" ref={accountRef}>
            <button
              ref={accountButtonRef}
              type="button"
              className={`button button-quiet account-menu-button${accountActive ? " is-current" : ""}`}
              aria-expanded={accountOpen}
              aria-controls="account-menu-list"
              onClick={() => setAccountOpen((open) => !open)}
            >
              <FiUser aria-hidden="true" />
              <span>{t("navAccount")}</span>
              <FiChevronDown aria-hidden="true" className="account-menu-chevron" />
            </button>
            <div id="account-menu-list" className="account-menu-list" hidden={!accountOpen}>
              {accountLinks.map((link) => (
                <NavItem
                  key={link.pathname}
                  link={link}
                  location={location}
                  className="account-menu-link"
                  onClick={() => setAccountOpen(false)}
                />
              ))}
            </div>
          </div>

          <Link className="button button-primary nav-register" to="/register">
            <FiUserPlus aria-hidden="true" />
            <span>{t("navRegister")}</span>
          </Link>

          <button
            ref={menuButtonRef}
            type="button"
            className="button button-quiet menu-button"
            aria-expanded={drawerOpen}
            aria-controls="site-drawer"
            onClick={() => setDrawerOpen(true)}
          >
            <FiMenu aria-hidden="true" />
            <span>{t("navMenu")}</span>
          </button>
        </div>
      </div>

      <Overlay
        id="site-drawer"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={t("navMenu")}
        closeLabel={t("closeMenu")}
        returnFocusRef={menuButtonRef}
        side="end"
      >
        <nav className="drawer-nav" aria-label={t("mainNavigation")}>
          {primaryLinks.map((link) => (
            <NavItem key={`${link.pathname}${link.hash || ""}`} link={link} location={location} className="drawer-link" />
          ))}
        </nav>
        <p className="drawer-label">{t("navAccount")}</p>
        <nav className="drawer-nav" aria-label={t("navAccount")}>
          {accountLinks.map((link) => (
            <NavItem key={link.pathname} link={link} location={location} className="drawer-link" />
          ))}
        </nav>
        <Link className="button button-primary drawer-register" to="/register">
          <FiUserPlus aria-hidden="true" />
          <span>{t("navRegister")}</span>
        </Link>
      </Overlay>
    </header>
  );
}
