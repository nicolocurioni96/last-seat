"use client";

import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import Topbar from "./topbar";
import Footer from "./footer";

type SlotStatus = "loading" | "available" | "claiming" | "booked" | "taken" | "unavailable";
type AvailabilityUpdate = { source: "realtime" | "refresh"; time: Date };

const updateTimeFormat = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

const messages: Record<SlotStatus, string> = {
  loading: "Checking availability…",
  available: "One spot available",
  claiming: "Claiming your spot…",
  booked: "You're booked.",
  taken: "Already taken",
  unavailable: "Availability is temporarily unavailable.",
};

export default function Home() {
  const [status, setStatus] = useState<SlotStatus>("loading");
  const [retry, setRetry] = useState(0);
  const [lastUpdate, setLastUpdate] = useState<AvailabilityUpdate | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    let readId = 0;
    let lastClaimed: boolean | undefined;
    async function readSlot(source: AvailabilityUpdate["source"] = "refresh") {
      const requestId = ++readId;
      const { data, error } = await client!.from("appointment_slots")
        .select("claimed")
        .eq("id", 1)
        .single();
      if (!active || requestId !== readId) return;
      if (!error && data) {
        if (lastClaimed !== undefined && lastClaimed !== data.claimed) {
          setLastUpdate({ source, time: new Date() });
        }
        lastClaimed = data.claimed;
      }
      setStatus((current) => {
        if (current === "claiming" || (current === "booked" && (error || data?.claimed))) return current;
        if (error || !data) return "unavailable";
        return data.claimed ? "taken" : "available";
      });
    }
    const channel = client.channel("last-seat-availability")
      .on("postgres_changes", {
        event: "UPDATE", schema: "public", table: "appointment_slots", filter: "id=eq.1",
      }, () => { void readSlot("realtime"); })
      .subscribe((state) => {
        if (state === "SUBSCRIBED") void readSlot();
      });
    void readSlot();
    const refresh = window.setInterval(() => { void readSlot(); }, 3000);
    const refreshOnFocus = () => { void readSlot(); };
    window.addEventListener("focus", refreshOnFocus);
    return () => {
      active = false;
      window.clearInterval(refresh);
      window.removeEventListener("focus", refreshOnFocus);
      void client.removeChannel(channel);
    };
  }, [retry]);

  async function claimSlot() {
    if (!supabase || status !== "available") return;
    setStatus("claiming");
    const { data, error } = await supabase.rpc("claim_demo_slot");
    setStatus(error ? "unavailable" : data === true ? "booked" : "taken");
  }

  return (
    <main className="shell">
      <Topbar />
      <section className="booking-layout" aria-labelledby="slot-title">
        <div className="intro">
          <p className="context">Last-minute appointments</p>
          <h1 id="slot-title"><span key={status === "booked" || status === "taken" ? status : "open"} className="state-text">{status === "booked" ? "You're booked." : status === "taken" ? "This spot is taken." : "A spot just opened."}</span></h1>
          <p className="intro-copy">
            {status === "booked"
              ? "Your haircut at Studio Verde is confirmed."
              : status === "taken"
                ? "Someone else claimed this appointment."
                : "Studio Verde has a last-minute opening for a haircut today."}
          </p>
        </div>
        <article className="appointment" aria-label="Studio Verde haircut">
          <div className="appointment-main">
            <div className="appointment-heading">
              <p className="studio">Studio Verde</p>
              {supabase && status !== "unavailable" && status !== "loading" && (
                <span className="sync-chip">Auto-updating</span>
              )}
            </div>
            <p className="service">Haircut</p>
            <p className="time"><time dateTime="17:30">5:30 <span>PM</span></time></p>
            <p className="details">Today <span aria-hidden="true">·</span> 30 minutes</p>
          </div>
          <div className="appointment-action">
          <p className="status" data-state={status} role="status">
            <span key={status} className="state-text">{supabase ? messages[status] : "Booking is being set up."}</span>
          </p>
          {status === "unavailable" ? (
            <button type="button" onClick={() => {
              setStatus("loading");
              setRetry(retry + 1);
            }}>Try again</button>
          ) : (
            <button type="button" disabled={!supabase || status !== "available"} onClick={claimSlot}>
              {status === "booked" ? "Appointment confirmed" : status === "taken" ? "No longer available" : status === "claiming" ? "Claiming…" : "Claim this spot"}
            </button>
          )}
          {lastUpdate && status !== "unavailable" && status !== "loading" && (
            <p className="sync-detail">
              {lastUpdate.source === "realtime" ? "Supabase Realtime" : "Auto-refresh"}
              {" · "}
              <time dateTime={lastUpdate.time.toISOString()}>{updateTimeFormat.format(lastUpdate.time)}</time>
            </p>
          )}
          </div>
        </article>
      </section>
      <Footer />
    </main>
  );
}
