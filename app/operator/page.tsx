"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../supabase";

export default function OperatorPage() {
  const [signedIn, setSignedIn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const listener = supabase?.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
    });
    return () => listener?.data.subscription.unsubscribe();
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({
      email: String(fields.get("email")),
      password: String(fields.get("password")),
    });
    setMessage(error ? "Sign-in failed. Check your email and password." : "");
    setBusy(false);
  }

  async function reopen() {
    if (!supabase) return;
    setBusy(true);
    const { data, error } = await supabase.rpc("reopen_demo_slot");
    setMessage(error
      ? error.code === "42501" ? "This account does not have operator access." : "Could not open the spot. Try again."
      : data ? "The 5:30 PM spot is open." : "The 5:30 PM spot is already open.");
    setBusy(false);
  }

  return (
    <main className="shell">
      <header className="topbar"><Link className="wordmark" href="/">Last Seat</Link><Link href="/">Customer view</Link></header>
      <section className="booking-layout">
        <div className="intro">
          <p className="context">Studio Verde</p>
          <h1>Manage your opening.</h1>
          <p className="intro-copy">{signedIn ? "Reopen the appointment to run the demo again." : "Sign in to reopen a claimed appointment."}</p>
        </div>
        <article className="appointment">
          <div className="appointment-main">
            <p className="studio">Operator access</p>
            <p className="service">Haircut</p>
            <p className="time"><time dateTime="17:30">5:30 <span>PM</span></time></p>
          </div>
          <div className="appointment-action">
          {signedIn ? (
            <>
              <button type="button" disabled={busy} onClick={reopen}>Open this spot</button>
              <button className="secondary-button" type="button" disabled={busy} onClick={async () => {
                const { error } = await supabase!.auth.signOut();
                setMessage(error ? "Could not sign out. Try again." : "");
              }}>Sign out</button>
            </>
          ) : (
            <form onSubmit={signIn}>
              <label>Email <input type="email" name="email" autoComplete="username" required /></label>
              <label>Password <input type="password" name="password" autoComplete="current-password" required /></label>
              <button disabled={busy || !supabase}>Sign in</button>
            </form>
          )}
          <p className="status" role="status">{supabase ? message : "Booking is being set up."}</p>
          </div>
        </article>
      </section>
    </main>
  );
}
