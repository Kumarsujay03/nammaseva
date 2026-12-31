import React, { useCallback, useEffect, useRef, useState } from "react";
import { getCustomerWorkRequests, getWorkRequestResponses, postWorkRequest, updateWorkRequestStatus } from "../../api/workRequests";
import { categories, categoryLabel, professionLabel } from "../../data/categories";
import { useLanguage } from "../../i18n/LanguageContext";
import { describeError } from "../../lib/errors";
import { formatDate, formatPrice, localDateString } from "../../lib/format";
import { usePolling } from "../../lib/usePolling";
import { Notice } from "../../components/Ui";
import WorkRequestChat from "./WorkRequestChat";

const blank = { customer_name: "", service: "", title: "", area: "", description: "", budget: "", desired_date: "" };
const STATUS_TONE = { open: "pending", hired: "accepted", closed: "cancelled" };

export default function CustomerWorkRequests({ user, profile }) {
  const { language, t } = useLanguage();
  const [form, setForm] = useState({ ...blank, customer_name: profile?.full_name || "" });
  const [requests, setRequests] = useState([]);
  const [responses, setResponses] = useState({});
  const [activeChat, setActiveChat] = useState(null);
  const [posting, setPosting] = useState(false);
  const [busyRequest, setBusyRequest] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    try {
      const rows = await getCustomerWorkRequests(user.id);
      const replyGroups = await Promise.all(rows.map(async (row) => [row.id, await getWorkRequestResponses(row.id)]));
      setRequests(rows);
      setResponses(Object.fromEntries(replyGroups));
      setError("");
    } catch (loadError) {
      setError(describeError(loadError, t, language, "requestsLoadError"));
    } finally {
      setLoaded(true);
    }
    // The text of an error is not worth reloading for.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  useEffect(() => { load(); }, [load]);
  usePolling(load, 15000);

  const savedName = profile?.full_name;
  useEffect(() => {
    if (savedName) setForm((current) => (current.customer_name ? current : { ...current, customer_name: savedName }));
  }, [savedName]);

  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    if (posting) return;
    setPosting(true);
    setError("");
    setMessage("");
    try {
      const posted = await postWorkRequest(form, user.id);
      setMessage(posted.notified_count
        ? t("requestPostedNotified", { count: posted.notified_count })
        : t("requestPostedNobody"));
      setForm({ ...blank, customer_name: profile?.full_name || form.customer_name });
      await load();
    } catch (postError) {
      setError(describeError(postError, t, language, "requestPostError"));
    } finally {
      setPosting(false);
    }
  }

  async function changeStatus(request, status) {
    if (status === "closed" && !window.confirm(t("confirmClosePost"))) return;
    if (busyRequest) return;
    setBusyRequest(request.id);
    setError("");
    try {
      await updateWorkRequestStatus(request.id, status);
      setMessage(status === "hired" ? t("requestMarkedHired") : t("requestClosed"));
      await load();
    } catch (statusError) {
      setError(describeError(statusError, t, language, "requestUpdateError"));
    } finally {
      setBusyRequest("");
    }
  }

  return (
    <section id="work-requests" className="dash-section" aria-labelledby="work-requests-title">
      <div className="section-title-row">
        <div>
          <p className="eyebrow">{t("localWorkRequests")}</p>
          <h2 id="work-requests-title">{t("postJobTitle")}</h2>
        </div>
        <span className="count-pill">{t("postedCount", { count: requests.length })}</span>
      </div>
      <p className="section-copy">{t("postJobIntro")}</p>
      {message && <Notice kind="success">{message}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}
      <form className="card form-stack" onSubmit={submit}>
        <h3>{t("whatWorkNeeded")}</h3>
        <label className="field">
          <span className="field-label">{t("yourName")}</span>
          <input required maxLength="100" autoComplete="name" value={form.customer_name} onChange={set("customer_name")} />
        </label>
        <label className="field">
          <span className="field-label">{t("serviceType")}</span>
          <select required value={form.service} onChange={set("service")}>
            <option value="">{t("chooseProfession")}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.en}>{categoryLabel(category, language)}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field-label">{t("shortTitle")}</span>
          <input required minLength="3" maxLength="120" placeholder={t("shortTitlePlaceholder")} value={form.title} onChange={set("title")} />
        </label>
        <label className="field">
          <span className="field-label">{t("areaLocality")}</span>
          <input required maxLength="160" placeholder={t("areaPlaceholder")} value={form.area} onChange={set("area")} />
        </label>
        <label className="field">
          <span className="field-label">{t("workDetails")}</span>
          <textarea required minLength="10" maxLength="2000" rows="4" placeholder={t("workDetailsPlaceholder")} value={form.description} onChange={set("description")} />
        </label>
        <label className="field">
          <span className="field-label">{t("budgetOffer")}</span>
          <input type="number" inputMode="numeric" min="0" max="5000000" step="1" placeholder={t("budgetPlaceholder")} value={form.budget} onChange={set("budget")} />
        </label>
        <label className="field">
          <span className="field-label">{t("preferredDate")}</span>
          <input type="date" min={localDateString()} value={form.desired_date} onChange={set("desired_date")} />
        </label>
        <p className="field-help">{t("workRequestPrivacy")}</p>
        <button className={`button button-primary${posting ? " is-busy" : ""}`} disabled={posting}>
          {posting ? t("posting") : t("postRequest")}
        </button>
      </form>

      <div className="stack">
        <h3>{t("yourPostsAndReplies")}</h3>
        {requests.length ? requests.map((request) => {
          const replies = responses[request.id] || [];
          return (
            <article className="card request-card" key={request.id}>
              <div className="card-top">
                <div>
                  <p className="eyebrow">{professionLabel(request.service, language)} · {request.area}</p>
                  <h3>{request.title}</h3>
                </div>
                <span className={`status-pill status-${STATUS_TONE[request.status] || "cancelled"}`}>{t(`requestStatus_${request.status}`)}</span>
              </div>
              <p className="user-text">{request.description}</p>
              <p className="meta-line">
                {request.budget !== null && request.budget !== undefined ? t("budgetLine", { amount: formatPrice(request.budget, language) }) : t("budgetNotSpecified")}
                {request.desired_date ? ` · ${t("dateLine", { date: formatDate(request.desired_date, language) })}` : ""}
                {` · ${t("postedOn", { date: formatDate(request.created_at, language) })}`}
              </p>
              <div className="reply-list">
                <strong>{t("workerResponses", { count: replies.length })}</strong>
                {replies.map((reply) => {
                  const chatOpen = activeChat?.responseId === reply.id;
                  return (
                    <div className="reply" key={reply.id}>
                      <div className="reply-head">
                        <div>
                          <b>{reply.worker_name}</b>
                          {reply.message && <p className="user-text">{reply.message}</p>}
                        </div>
                        <button
                          type="button"
                          className="button button-secondary"
                          aria-expanded={chatOpen}
                          onClick={() => setActiveChat(chatOpen ? null : { requestId: request.id, responseId: reply.id })}
                        >
                          {chatOpen ? t("closeChat") : t("messageWorker")}
                        </button>
                      </div>
                      {chatOpen && (
                        <WorkRequestChat requestId={request.id} currentUserId={user.id} otherUserId={reply.worker_user_id} otherName={reply.worker_name} />
                      )}
                    </div>
                  );
                })}
              </div>
              {request.status === "open" && (
                <div className="button-row">
                  <button type="button" className="button button-secondary" disabled={busyRequest === request.id} onClick={() => changeStatus(request, "hired")}>{t("markHired")}</button>
                  <button type="button" className="button button-danger" disabled={busyRequest === request.id} onClick={() => changeStatus(request, "closed")}>{t("closePost")}</button>
                </div>
              )}
            </article>
          );
        }) : (
          loaded && !error && <p className="muted">{t("noPostsYet")}</p>
        )}
      </div>
    </section>
  );
}
