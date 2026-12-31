import React, { useCallback, useEffect, useState } from "react";
import { getWorkerWorkRequests, getWorkRequestResponses, markWorkRequestRead, respondToWorkRequest } from "../../api/workRequests";
import { Notice } from "../../components/Ui";
import { professionLabel } from "../../data/categories";
import { useLanguage } from "../../i18n/LanguageContext";
import { describeError } from "../../lib/errors";
import { formatDate, formatPrice } from "../../lib/format";
import { usePolling } from "../../lib/usePolling";
import WorkRequestChat from "./WorkRequestChat";

const STATUS_TONE = { open: "pending", hired: "accepted", closed: "cancelled" };

export default function WorkerWorkRequests({ worker, user }) {
  const { language, t } = useLanguage();
  const [requests, setRequests] = useState([]);
  const [responses, setResponses] = useState({});
  const [activeChat, setActiveChat] = useState("");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    try {
      const rows = await getWorkerWorkRequests(worker.id);
      const pairs = await Promise.all(rows.map(async (row) => [row.id, await getWorkRequestResponses(row.id)]));
      setRequests(rows);
      setResponses(Object.fromEntries(pairs));
      setError("");
    } catch (loadError) {
      setError(describeError(loadError, t, language, "requestsLoadError"));
    } finally {
      setLoaded(true);
    }
    // The text of an error is not worth reloading for.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [worker.id]);

  useEffect(() => { load(); }, [load]);
  usePolling(load, 15000);

  // Called on pointer enter and on keyboard focus, so it also works on phones.
  async function markRead(row) {
    if (row.read_at) return;
    try {
      await markWorkRequestRead(row.notification_id);
      setRequests((items) => items.map((item) => (item.id === row.id ? { ...item, read_at: new Date().toISOString() } : item)));
    } catch (readError) {
      setError(describeError(readError, t, language, "notificationError"));
    }
  }

  async function interest(row) {
    if (busyId) return;
    setBusyId(row.id);
    setError("");
    try {
      await respondToWorkRequest(row, worker, t("interestedMessage"));
      await load();
      setActiveChat(row.id);
    } catch (respondError) {
      setError(describeError(respondError, t, language, "respondError"));
    } finally {
      setBusyId("");
    }
  }

  const unread = requests.filter((request) => !request.read_at).length;

  return (
    <section id="work-requests" className="dash-section" aria-labelledby="worker-requests-title">
      <div className="section-title-row">
        <div>
          <p className="eyebrow">{t("localOpportunities")}</p>
          <h2 id="worker-requests-title">{t("customerWorkRequests")}</h2>
        </div>
        <span className="count-pill">{t("newAndTotal", { unread, count: requests.length })}</span>
      </div>
      <p className="section-copy">{t("workerRequestsIntro")}</p>
      {error && <Notice kind="error">{error}</Notice>}
      {!loaded ? (
        <div className="skeleton skeleton-block" role="status" aria-label={t("loading")} />
      ) : requests.length ? (
        <div className="stack">
          {requests.map((row) => {
            const ownResponse = (responses[row.id] || []).find((reply) => reply.worker_user_id === user.id);
            const chatOpen = activeChat === row.id;
            return (
              <article
                className={`card request-card${row.read_at ? "" : " is-unread"}`}
                key={row.id}
                tabIndex={row.read_at ? undefined : 0}
                aria-label={row.read_at ? undefined : t("unreadRequest", { title: row.title })}
                onPointerEnter={() => markRead(row)}
                onFocus={() => markRead(row)}
              >
                <div className="card-top">
                  <div>
                    <p className="eyebrow">{professionLabel(row.service, language)} · {row.area}</p>
                    <h3>{row.title}</h3>
                    <p>{t("customerLine", { name: row.customer_name })}</p>
                  </div>
                  <span className={`status-pill status-${STATUS_TONE[row.status] || "cancelled"}`}>{t(`requestStatus_${row.status}`)}</span>
                </div>
                <p className="user-text">{row.description}</p>
                <p className="meta-line">
                  {row.budget !== null && row.budget !== undefined ? t("budgetOfferLine", { amount: formatPrice(row.budget, language) }) : t("budgetNotSpecified")}
                  {row.desired_date ? ` · ${t("preferredDateLine", { date: formatDate(row.desired_date, language) })}` : ""}
                </p>
                {row.status === "open" && !ownResponse && (
                  <button type="button" className={`button button-primary${busyId === row.id ? " is-busy" : ""}`} disabled={Boolean(busyId)} onClick={() => interest(row)}>
                    {busyId === row.id ? t("sending") : t("imAvailable")}
                  </button>
                )}
                {ownResponse && (
                  <>
                    <p className="interest-note">{t("youResponded", { date: formatDate(ownResponse.created_at, language) })}</p>
                    <button type="button" className="button button-secondary" aria-expanded={chatOpen} onClick={() => setActiveChat(chatOpen ? "" : row.id)}>
                      {chatOpen ? t("closeChat") : t("openPrivateChat")}
                    </button>
                    {chatOpen && <WorkRequestChat requestId={row.id} currentUserId={user.id} otherUserId={row.customer_id} otherName={row.customer_name} />}
                  </>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="card empty-card">
          <h3>{t("noMatchingPosts")}</h3>
          <p>{t("noMatchingPostsCopy", {
            profession: professionLabel(worker.profession, language),
            areas: Array.isArray(worker.service_areas) && worker.service_areas.length ? worker.service_areas.join(", ") : t("yourArea"),
          })}</p>
        </div>
      )}
    </section>
  );
}
