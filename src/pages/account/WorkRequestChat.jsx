import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { getWorkRequestMessages, sendWorkRequestMessage } from "../../api/workRequests";
import { useLanguage } from "../../i18n/LanguageContext";
import { describeError } from "../../lib/errors";
import { formatDateTime } from "../../lib/format";
import { usePolling } from "../../lib/usePolling";
import { Notice } from "../../components/Ui";

const NEAR_BOTTOM_PX = 80;

export default function WorkRequestChat({ requestId, currentUserId, otherUserId, otherName }) {
  const { language, t } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);
  const stickToBottom = useRef(true);
  const inputId = `chat-${requestId}-${otherUserId}`;

  const load = useCallback(async () => {
    try {
      setMessages(await getWorkRequestMessages(requestId, otherUserId));
      setError("");
    } catch (loadError) {
      setError(describeError(loadError, t, language, "messagesLoadError"));
    }
    // The text of an error is not worth reloading for.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestId, otherUserId]);

  useEffect(() => { load(); }, [load]);
  usePolling(load, 6000);

  // Show the newest message on open and when one arrives, unless the reader
  // has scrolled up to read older ones.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (list && stickToBottom.current) list.scrollTop = list.scrollHeight;
  }, [messages]);

  function onScroll() {
    const list = listRef.current;
    if (list) stickToBottom.current = list.scrollHeight - list.scrollTop - list.clientHeight < NEAR_BOTTOM_PX;
  }

  async function submit(event) {
    event.preventDefault();
    if (!draft.trim() || sending) return;
    setSending(true);
    setError("");
    try {
      await sendWorkRequestMessage(requestId, currentUserId, otherUserId, draft);
      setDraft("");
      stickToBottom.current = true;
      await load();
    } catch (sendError) {
      setError(describeError(sendError, t, language, "messageSendError"));
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="work-chat" aria-label={t("chatWith", { name: otherName })}>
      <div className="work-chat-heading">
        <strong>{t("privateChatWith", { name: otherName })}</strong>
        <button type="button" className="button button-quiet" onClick={load}>{t("refresh")}</button>
      </div>
      {error && <Notice kind="error">{error}</Notice>}
      <div className="work-chat-messages" ref={listRef} onScroll={onScroll} role="log" aria-live="polite" tabIndex={0} aria-label={t("messages")}>
        {messages.length ? messages.map((message) => (
          <p key={message.id} className={message.sender_id === currentUserId ? "work-chat-mine" : "work-chat-theirs"}>
            <span className="user-text">{message.body}</span>
            <time dateTime={message.created_at}>{formatDateTime(message.created_at, language)}</time>
          </p>
        )) : <p className="work-chat-empty">{t("noMessagesYet")}</p>}
      </div>
      <form className="work-chat-form" onSubmit={submit}>
        <label className="sr-only" htmlFor={inputId}>{t("message")}</label>
        <input id={inputId} value={draft} maxLength="2000" onChange={(event) => setDraft(event.target.value)} placeholder={t("writeMessage")} />
        <button className={`button button-primary${sending ? " is-busy" : ""}`} disabled={sending || !draft.trim()}>
          {sending ? t("sending") : t("send")}
        </button>
      </form>
    </section>
  );
}
