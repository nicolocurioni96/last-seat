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
    <main>
      <header>Last Seat <Link href="/">Customer view</Link></header>
      <section>
        <h1>Operator</h1>
        <article>
          <p className="service">Haircut · Studio Verde</p>
          <p className="time"><time dateTime="17:30">5:30 PM</time></p>
          {signedIn ? (
            <>
              <button type="button" disabled={busy} onClick={reopen}>Open this spot</button>
              <button type="button" disabled={busy} onClick={async () => {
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
        </article>
      </section>
    </main>
  );
}
