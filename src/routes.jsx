import React from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollManager from "./components/ScrollManager";
import { useLanguage } from "./i18n/LanguageContext";

const Home = React.lazy(() => import("./pages/Home"));
const Directory = React.lazy(() => import("./pages/Directory"));
const WorkerRegistration = React.lazy(() => import("./pages/WorkerRegistration"));
const WorkerProfile = React.lazy(() => import("./pages/WorkerProfile"));
const About = React.lazy(() => import("./pages/About"));
const InfoPage = React.lazy(() => import("./pages/InfoPage"));
const Admin = React.lazy(() => import("./pages/Admin"));
const WorkerAccount = React.lazy(() => import("./pages/account/WorkerAccount"));
const CustomerAccount = React.lazy(() => import("./pages/account/CustomerAccount"));
const BookingRequest = React.lazy(() => import("./pages/BookingRequest"));
const NotFound = React.lazy(() => import("./pages/NotFound"));

function PageLoading() {
  const { t } = useLanguage();
  return (
    <div className="page-shell" role="status">
      <span className="sr-only">{t("loadingPage")}</span>
      <div className="skeleton skeleton-heading" aria-hidden="true" />
      <div className="skeleton skeleton-line" aria-hidden="true" />
    </div>
  );
}

export default function AllRoutes() {
  const location = useLocation();
  const { t } = useLanguage();
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">{t("skipToContent")}</a>
      <ScrollManager />
      <Navbar />
      <main id="main" className="app-main" tabIndex={-1}>
        <React.Suspense fallback={<PageLoading />}>
          <div className="page-enter" key={location.pathname}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/workers" element={<Directory />} />
              <Route path="/workers/:id" element={<WorkerProfile />} />
              <Route path="/register" element={<WorkerRegistration />} />
              <Route path="/my-profile" element={<WorkerAccount />} />
              <Route path="/my-account" element={<CustomerAccount />} />
              <Route path="/book/:workerId" element={<BookingRequest />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<InfoPage page="contact" />} />
              <Route path="/privacy" element={<InfoPage page="privacy" />} />
              <Route path="/terms" element={<InfoPage page="terms" />} />
              <Route path="/allservices" element={<Navigate to="/workers" replace />} />
              <Route path="/services" element={<Navigate to="/register" replace />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </React.Suspense>
      </main>
      <Footer />
    </div>
  );
}
