"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "./supabase";

type SlotStatus = "loading" | "available" | "claiming" | "booked" | "taken" | "unavailable";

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

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    let readId = 0;
    async function readSlot() {
      const requestId = ++readId;
      const { data, error } = await client!.from("appointment_slots")
        .select("claimed")
        .eq("id", 1)
        .single();
      if (!active || requestId !== readId) return;
      setStatus((current) => {
        if (current === "claiming" || (current === "booked" && (error || data?.claimed))) return current;
        if (error || !data) return "unavailable";
        return data.claimed ? "taken" : "available";
      });
    }
    const channel = client.channel("last-seat-availability")
      .on("postgres_changes", {
        event: "UPDATE", schema: "public", table: "appointment_slots", filter: "id=eq.1",
      }, () => { void readSlot(); })
      .subscribe((state) => {
        if (state === "SUBSCRIBED") void readSlot();
      });
    void readSlot();
    const refresh = window.setInterval(() => { void readSlot(); }, 3000);
    window.addEventListener("focus", readSlot);
    return () => {
      active = false;
      window.clearInterval(refresh);
      window.removeEventListener("focus", readSlot);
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
    <main>
      <header>Last Seat <Link href="/operator">Operator</Link></header>
      <section aria-labelledby="slot-title">
        <h1 id="slot-title">{status === "taken" ? "This spot is taken." : "A spot just opened."}</h1>
        <article>
          <p className="service">Haircut · Studio Verde</p>
          <p className="time"><time dateTime="17:30">5:30 PM</time></p>
          <p className="details">Today · 30 minutes</p>
          {status === "unavailable" ? (
            <button type="button" onClick={() => {
              setStatus("loading");
              setRetry(retry + 1);
            }}>Try again</button>
          ) : (
            <button type="button" disabled={!supabase || status !== "available"} onClick={claimSlot}>
              {status === "booked" || status === "taken" ? "Slot claimed" : "Claim this spot"}
            </button>
          )}
          <p className="status" role="status">
            {supabase ? messages[status] : "Booking is being set up."}
          </p>
        </article>
      </section>
    </main>
  );
}
