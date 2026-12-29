"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ApiResponse } from "@/shared/contracts";
import { notificationLabels, type BookingNotification } from "@/shared/notifications";
import { formatSessionTime } from "@/shared/time";
import { usePageRefresh } from "./live-refresh";

export function useUnreadNotifications() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let reading = false;
    async function refresh() {
      if (reading || document.visibilityState !== "visible") return;
      reading = true;
      try {
        const r = await fetch("/api/v1/me/notifications?limit=1", {
          cache: "no-store",
          signal: controller.signal,
        });
        const result: ApiResponse<{ unreadCount: number }> = await r.json();
        if (!controller.signal.aborted && "data" in result) setCount(result.data.unreadCount);
        else if ([401, 403].includes(r.status)) setCount(0);
      } catch {
      } finally {
        reading = false;
      }
    }
    void refresh();
    const timer = setInterval(() => void refresh(), 15000);
    window.addEventListener("focus", refresh);
    window.addEventListener("skillswap-notifications-changed", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("skillswap-notifications-changed", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return count;
}

export function NotificationInbox({
  items,
  unreadCount,
  nextCursor,
  timezone,
}: {
  items: BookingNotification[];
  unreadCount: number;
  nextCursor: string | null;
  timezone: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  usePageRefresh(!busy);

  async function markRead(ids: string[]) {
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/v1/me/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const result: ApiResponse<{ read: boolean }> = await r.json();
      if ("error" in result) setMessage(result.error.message);
      else {
        window.dispatchEvent(new Event("skillswap-notifications-changed"));
        router.refresh();
      }
    } catch {
      setMessage("Could not mark notifications as read. Retry when connected.");
    } finally {
      setBusy(false);
    }
  }

  const unread = items.filter((item) => !item.read_at);

  return (
    <section className="mx-auto max-w-2xl">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-accent">
        Inbox
      </p>
      <h1 className="mt-1 text-3xl font-bold sm:text-4xl">Notifications</h1>
      <p className="mt-2 font-semibold text-muted">
        {unreadCount} unread. This page updates while you are here.
      </p>
      {unread.length > 0 && (
        <button
          className="secondary-button mt-4"
          disabled={busy}
          onClick={() => void markRead(unread.map((item) => item.id))}
        >
          Mark this page as read
        </button>
      )}
      <ul className="mt-6 space-y-4">
        {items.map((item) => (
          <li
            key={item.id}
            className={`ui-card !p-5 ${
              item.read_at ? "" : "!border-accent !bg-tint"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">{notificationLabels[item.kind]}</p>
              {!item.read_at && (
                <span className="rounded-full border-2 border-accent bg-surface px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-accent-deep">
                  New
                </span>
              )}
            </div>
            <p className="mt-2 break-words font-semibold text-ink">{item.skill_name}</p>
            <p className="mt-1 font-mono text-xs font-bold text-subtle">
              {formatSessionTime(item.created_at, timezone)}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link className="secondary-button" href={`/bookings/${item.booking_id}`}>
                View booking
              </Link>
              {!item.read_at && (
                <button
                  className="secondary-button"
                  disabled={busy}
                  onClick={() => void markRead([item.id])}
                >
                  Mark as read
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {!items.length && (
        <p className="ui-card mt-6 font-semibold text-muted">
          Your booking updates will appear here.
        </p>
      )}
      {nextCursor && (
        <Link
          className="secondary-button mt-5"
          href={`/notifications?cursor=${encodeURIComponent(nextCursor)}`}
        >
          Older notifications
        </Link>
      )}
      {message && (
        <p role="status" className="mt-4 rounded-2xl border-2 border-line bg-soft p-4 font-semibold">
          {message}
        </p>
      )}
    </section>
  );
}
