import React, { useCallback, useEffect, useState } from "react";
import { getWorkerBookings, updateBookingStatus } from "../../api/bookings";
import { Notice } from "../../components/Ui";
import { professionLabel } from "../../data/categories";
import { useLanguage } from "../../i18n/LanguageContext";
import { describeError } from "../../lib/errors";
import { formatDate } from "../../lib/format";

const nextStep = {
  pending: ["accepted", "acceptBooking"],
  accepted: ["in_progress", "startWork"],
  in_progress: ["completed", "markComplete"],
};

export default function WorkerBookings({ workerId }) {
  const { language, t } = useLanguage();
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    try {
      setBookings(await getWorkerBookings(workerId));
      setError("");
    } catch (loadError) {
      setError(describeError(loadError, t, language, "bookingsLoadError"));
    } finally {
      setLoaded(true);
    }
    // The text of an error is not worth reloading for.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workerId]);

  useEffect(() => { load(); }, [load]);

  async function advance(booking, status) {
    if (busyId) return;
    if (status === "cancelled" && !window.confirm(t("confirmCancelRequest"))) return;
    setBusyId(booking.id);
    setError("");
    try {
      await updateBookingStatus(booking.id, status);
      await load();
    } catch (updateError) {
      setError(describeError(updateError, t, language, "bookingUpdateError"));
    } finally {
      setBusyId("");
    }
  }

  return (
    <section id="bookings" className="dash-section" aria-labelledby="worker-bookings-title">
      <div className="section-title-row">
        <div>
          <p className="eyebrow">{t("bookingRequestsEyebrow")}</p>
          <h2 id="worker-bookings-title">{t("customerBookings")}</h2>
        </div>
        <span className="count-pill">{t("totalCount", { count: bookings.length })}</span>
      </div>
      {error && <Notice kind="error">{error}</Notice>}
      {!loaded ? (
        <div className="skeleton skeleton-block" role="status" aria-label={t("loading")} />
      ) : !bookings.length ? (
        <p className="muted">{t("newBookingsHere")}</p>
      ) : (
        <div className="stack">
          {bookings.map((booking) => {
            const step = nextStep[booking.status];
            const busy = busyId === booking.id;
            return (
              <article className="card booking-card" key={booking.id}>
                <div className="card-top">
                  <div>
                    <p className="eyebrow">{professionLabel(booking.service, language)}</p>
                    <h3>{booking.customer_name}</h3>
                    <p><a href={`tel:+91${booking.customer_phone}`}>{booking.customer_phone}</a></p>
                  </div>
                  <span className={`status-pill status-${booking.status}`}>{t(`workerStatus_${booking.status}`)}</span>
                </div>
                {booking.preferred_date && <p className="meta-line">{t("preferredDateLine", { date: formatDate(booking.preferred_date, language) })}</p>}
                {booking.customer_note && <p className="user-text">{booking.customer_note}</p>}
                {step && (
                  <div className="button-row">
                    <button type="button" className={`button button-primary${busy ? " is-busy" : ""}`} disabled={Boolean(busyId)} onClick={() => advance(booking, step[0])}>
                      {busy ? t("updating") : t(step[1])}
                    </button>
                    {booking.status !== "in_progress" && (
                      <button type="button" className="button button-danger" disabled={Boolean(busyId)} onClick={() => advance(booking, "cancelled")}>
                        {t("cancelRequest")}
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
