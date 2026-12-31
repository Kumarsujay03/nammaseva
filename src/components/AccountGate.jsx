import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSession } from "../api/useSession";
import { useLanguage } from "../i18n/LanguageContext";
import { safeRedirect } from "../lib/redirect";
import AuthForm from "./AuthForm";
import { Notice, PageSkeleton } from "./Ui";

// Shared by the two account pages. Shows a skeleton until the session is
// known (so the sign-in form never flashes), then the sign-in form or the
// page itself. A safe ?redirect= is followed once the visitor is signed in.
export default function AccountGate({ kind, children }) {
  const { t } = useLanguage();
  const session = useSession();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = safeRedirect(searchParams.get("redirect"));
  const signedIn = Boolean(session.user);

  useEffect(() => {
    if (signedIn && redirectTo) navigate(redirectTo, { replace: true });
  }, [signedIn, redirectTo, navigate]);

  if (!session.configured) {
    return (
      <div className="page-shell narrow-shell">
        <Notice kind="info">{t("accountsNeedSetup")}</Notice>
      </div>
    );
  }
  if (session.loading || (signedIn && redirectTo)) return <PageSkeleton label={t("loading")} />;
  if (!signedIn) {
    return (
      <div className="page-shell narrow-shell">
        <AuthForm kind={kind} />
      </div>
    );
  }
  return children(session.user);
}
