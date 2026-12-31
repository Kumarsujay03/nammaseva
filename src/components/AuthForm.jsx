import React, { useState } from "react";
import { getSupabase } from "../api/supabase";
import { useLanguage } from "../i18n/LanguageContext";
import { describeError } from "../lib/errors";
import { Notice } from "./Ui";

// Sign in / create account. `kind` is "customer" or "worker" and only changes the words.
export default function AuthForm({ kind }) {
  const { language, t } = useLanguage();
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const supabase = getSupabase();
      if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({ email: email.trim(), password });
        if (authError) throw authError;
        // With email confirmation on there is no session yet.
        if (!data.session) setMessage(t("checkYourEmail"));
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (authError) throw authError;
      }
    } catch (authError) {
      setError(describeError(authError, t, language, "signInFailed"));
    } finally {
      setBusy(false);
    }
  }

  function switchMode() {
    setMode(mode === "signin" ? "signup" : "signin");
    setError("");
    setMessage("");
  }

  const heading = mode === "signin"
    ? t(kind === "worker" ? "workerSignInTitle" : "customerSignInTitle")
    : t(kind === "worker" ? "workerSignUpTitle" : "customerSignUpTitle");

  return (
    <section className="card auth-card">
      <h2>{heading}</h2>
      <p>{t(kind === "worker" ? "workerAuthCopy" : "customerAuthCopy")}</p>
      {error && <Notice kind="error">{error}</Notice>}
      {message && <Notice kind="success">{message}</Notice>}
      <form className="form-stack" onSubmit={submit}>
        <label className="field">
          <span className="field-label">{t("email")}</span>
          <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">{t("password")}</span>
          <input
            type="password"
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            minLength="8"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <button type="submit" className={`button button-primary${busy ? " is-busy" : ""}`} disabled={busy}>
          {busy ? t("pleaseWait") : mode === "signin" ? t("signIn") : t("createAccount")}
        </button>
      </form>
      <button type="button" className="button button-quiet" onClick={switchMode}>
        {mode === "signin" ? t("switchToSignUp") : t("switchToSignIn")}
      </button>
    </section>
  );
}
