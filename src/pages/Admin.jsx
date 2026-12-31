import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FiCheckCircle, FiEyeOff, FiLogOut, FiUpload } from "react-icons/fi";
import { getAdminWorkers, setWorkerStatus, setWorkerVerified } from "../api/workers";
import { getSupabase } from "../api/supabase";
import { useSession } from "../api/useSession";
import { Notice, PageSkeleton } from "../components/Ui";
import { professionLabel } from "../data/categories";
import { useLanguage } from "../i18n/LanguageContext";
import { describeError } from "../lib/errors";
import { formatDate } from "../lib/format";

const TABS = [
  ["all", "adminTabAll", () => true],
  ["live", "adminTabLive", (worker) => worker.status === "approved"],
  ["suspended", "adminTabSuspended", (worker) => worker.status === "suspended"],
  ["pending", "adminTabPending", (worker) => worker.status === "pending"],
];

function SignInForm({ configured }) {
  const { language, t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signIn(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const { error: authError } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password });
      if (authError) throw authError;
      setPassword("");
    } catch (authError) {
      setError(describeError(authError, t, language, "adminLoginError"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card form-stack admin-login" onSubmit={signIn}>
      <h2>{t("adminLoginTitle")}</h2>
      {!configured && <Notice kind="info">{t("accountsNeedSetup")}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}
      <label className="field">
        <span className="field-label">{t("adminEmail")}</span>
        <input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
      </label>
      <label className="field">
        <span className="field-label">{t("password")}</span>
        <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
      </label>
      <button type="submit" className={`button button-primary${busy ? " is-busy" : ""}`} disabled={busy || !configured}>
        {busy ? t("pleaseWait") : t("signIn")}
      </button>
    </form>
  );
}

function Queue({ signOut }) {
  const { language, t } = useLanguage();
  const [workers, setWorkers] = useState([]);
  const [state, setState] = useState("loading");
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyKey, setBusyKey] = useState("");
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setState("loading");
    setLoadError("");
    try {
      setWorkers(await getAdminWorkers());
      setState("ready");
    } catch (error) {
      if (error?.code === "not_admin") {
        setState("not-owner");
      } else {
        setLoadError(describeError(error, t, language, "adminLoadError"));
        setState("error");
      }
    }
    // The text of an error is not worth reloading for.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { load(); }, [load]);

  const counts = useMemo(() => Object.fromEntries(TABS.map(([id, , test]) => [id, workers.filter(test).length])), [workers]);
  const visible = useMemo(() => {
    const test = TABS.find(([id]) => id === tab)[2];
    const query = search.trim().toLocaleLowerCase();
    return workers.filter((worker) => test(worker) && (!query || String(worker.name || "").toLocaleLowerCase().includes(query)));
  }, [workers, tab, search]);

  // A failed action shows a message and leaves the list as it was.
  async function act(worker, kind, run, patch) {
    if (busyKey) return;
    setBusyKey(`${worker.id}:${kind}`);
    setActionError("");
    try {
      await run();
      setWorkers((current) => current.map((item) => (item.id === worker.id ? { ...item, ...patch } : item)));
    } catch (error) {
      setActionError(describeError(error, t, language, "adminActionFailed"));
    } finally {
      setBusyKey("");
    }
  }

  if (state === "loading") return <PageSkeleton label={t("loading")} />;

  if (state === "not-owner") {
    return (
      <div className="card empty-card">
        <h2>{t("adminNotOwnerTitle")}</h2>
        <p>{t("adminNotOwner")}</p>
        <button type="button" className="button button-secondary" onClick={signOut}>
          <FiLogOut />
          <span>{t("signOut")}</span>
        </button>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div className="empty-state">
        <Notice kind="error">{loadError}</Notice>
        <div className="button-row">
          <button type="button" className="button button-primary" onClick={load}>{t("tryAgain")}</button>
          <button type="button" className="button button-quiet" onClick={signOut}>{t("signOut")}</button>
        </div>
      </div>
    );
  }

  return (
    <section className="admin-queue" aria-labelledby="admin-list-title">
      <div className="section-title-row">
        <h2 id="admin-list-title">{t("adminWorkers")}</h2>
        <button type="button" className="button button-quiet" onClick={signOut}>
          <FiLogOut />
          <span>{t("signOut")}</span>
        </button>
      </div>
      <div className="tabs" role="tablist" aria-label={t("adminWorkers")}>
        {TABS.map(([id, labelKey]) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`admin-tab-${id}`}
            aria-selected={tab === id}
            aria-controls="admin-panel"
            className={`tab${tab === id ? " is-active" : ""}`}
            onClick={() => setTab(id)}
          >
            {t(labelKey)} <span className="count">{counts[id]}</span>
          </button>
        ))}
      </div>
      <label className="field">
        <span className="field-label">{t("adminSearch")}</span>
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("adminSearchPlaceholder")} />
      </label>
      {actionError && <Notice kind="error">{actionError}</Notice>}
      <div id="admin-panel" role="tabpanel" aria-labelledby={`admin-tab-${tab}`} className="admin-worker-list">
        {visible.length ? visible.map((worker) => {
          const suspended = worker.status === "approved";
          const verified = worker.verified === true;
          return (
            <article className="card admin-worker-card" key={worker.id}>
              <div className="admin-worker-photo">
                {worker.photo ? <img src={worker.photo} alt="" width="96" height="96" loading="lazy" decoding="async" /> : <span aria-hidden="true">{String(worker.name || "").charAt(0).toLocaleUpperCase()}</span>}
              </div>
              <div className="admin-worker-info">
                <p className="eyebrow">{professionLabel(worker.profession, language)} · {worker.experience} {t("years")}</p>
                <h3>{worker.name}</h3>
                <div className="badge-row">
                  <span className={`status-pill status-${worker.status}`}>{t(`profileStatus_${worker.status}`)}</span>
                  {verified && <span className="verified-badge"><FiCheckCircle />{t("verified")}</span>}
                </div>
                <p><strong>{t("mobile")}:</strong> {worker.phone}</p>
                <p><strong>{t("serviceAreas")}:</strong> {worker.serviceAreas.join(", ")}</p>
                <p><strong>{t("skills")}:</strong> {worker.skills.join(", ") || "—"}</p>
                <p><strong>{t("languages")}:</strong> {worker.languages.join(", ")}</p>
                <p><strong>{t("adminJoined")}:</strong> {formatDate(worker.createdAt, language)}</p>
                <p className="user-text">{worker.description}</p>
                {worker.photo && <a href={worker.photo} target="_blank" rel="noreferrer">{t("viewPhoto")}</a>}
                <div className="button-row">
                  {suspended ? (
                    <button
                      type="button"
                      className="button button-danger"
                      disabled={Boolean(busyKey)}
                      onClick={() => act(worker, "status", () => setWorkerStatus(worker.id, "suspended"), { status: "suspended" })}
                    >
                      <FiEyeOff />
                      <span>{t("adminSuspend")}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="button button-primary"
                      disabled={Boolean(busyKey)}
                      onClick={() => act(worker, "status", () => setWorkerStatus(worker.id, "approved"), { status: "approved" })}
                    >
                      <FiUpload />
                      <span>{t("adminPublish")}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="button button-secondary"
                    disabled={Boolean(busyKey)}
                    onClick={() => act(worker, "verified", () => setWorkerVerified(worker.id, !verified), { verified: !verified })}
                  >
                    <FiCheckCircle />
                    <span>{verified ? t("adminRemoveVerified") : t("adminMarkVerified")}</span>
                  </button>
                </div>
              </div>
            </article>
          );
        }) : <div className="empty-state"><h3>{t("adminNoWorkers")}</h3></div>}
      </div>
    </section>
  );
}

export default function Admin() {
  const { language, t } = useLanguage();
  const session = useSession();
  const [signOutError, setSignOutError] = useState("");

  async function signOut() {
    setSignOutError("");
    try {
      const { error } = await getSupabase().auth.signOut();
      if (error) throw error;
    } catch (error) {
      setSignOutError(describeError(error, t, language, "adminSignOutError"));
    }
  }

  return (
    <div className="page-shell admin-shell">
      <section className="page-heading">
        <p className="eyebrow">{t("locationLine")}</p>
        <h1>{t("adminTitle")}</h1>
        <p>{t("adminCopy")}</p>
      </section>
      {signOutError && <Notice kind="error">{signOutError}</Notice>}
      {session.loading ? <PageSkeleton label={t("loading")} /> : !session.user ? <SignInForm configured={session.configured} /> : <Queue signOut={signOut} />}
    </div>
  );
}
