"use client";

import { useEffect, useState } from "react";
import type { OAuthAuthorizationDetails } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import styles from "./consent.module.css";

type State =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "signIn" }
  | { kind: "ask"; details: OAuthAuthorizationDetails; email: string }
  | { kind: "leaving" }
  | { kind: "error"; message: string };

/** The page Etonia's sign-in sends an AI assistant's connection request to:
 * sign in with the Etonia account, then allow or deny. Only that account's
 * shared pages are ever opened through it. */
export function Consent() {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [busy, setBusy] = useState(false);

  const id =
    typeof window === "undefined"
      ? null
      : new URLSearchParams(window.location.search).get("authorization_id");

  useEffect(() => {
    if (!id) {
      setState({ kind: "missing" });
      return;
    }
    const auth = supabase().auth;
    let done = false;
    const load = async () => {
      const { data: session } = await auth.getSession();
      if (done) return;
      if (!session.session || session.session.user.is_anonymous) {
        setState({ kind: "signIn" });
        return;
      }
      const { data, error } = await auth.oauth.getAuthorizationDetails(id);
      if (done) return;
      if (error || !data) {
        setState({
          kind: "error",
          message: "This connection request has expired. Start connecting again from your AI assistant.",
        });
      } else if ("authorization_id" in data) {
        setState({ kind: "ask", details: data, email: session.session.user.email ?? "" });
      } else {
        setState({ kind: "leaving" });
        window.location.href = data.redirect_url;
      }
    };
    void load();
    // Signing in comes back to this page; the session arrives a moment later.
    const { data: sub } = auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") void load();
    });
    return () => {
      done = true;
      sub.subscription.unsubscribe();
    };
  }, [id]);

  const signIn = async () => {
    setBusy(true);
    const { error } = await supabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.href },
    });
    if (error) {
      setBusy(false);
      setState({ kind: "error", message: "Couldn't start Google sign-in. Try again." });
    }
  };

  const decide = async (allow: boolean) => {
    if (!id) return;
    setBusy(true);
    const oauth = supabase().auth.oauth;
    const { data, error } = allow
      ? await oauth.approveAuthorization(id, { skipBrowserRedirect: true })
      : await oauth.denyAuthorization(id, { skipBrowserRedirect: true });
    if (error || !data) {
      setBusy(false);
      setState({ kind: "error", message: "Couldn't finish connecting. Start again from your AI assistant." });
      return;
    }
    setState({ kind: "leaving" });
    window.location.href = data.redirect_url;
  };

  const switchAccount = async () => {
    setBusy(true);
    await supabase().auth.signOut();
    setBusy(false);
    setState({ kind: "signIn" });
  };

  return (
    <div className={`wrap ${styles.page}`}>
      <section className={styles.card} aria-live="polite">
        <h1 className={styles.title}>Connect to Etonia</h1>
        {state.kind === "loading" && <p className={styles.text}>One moment…</p>}
        {state.kind === "missing" && (
          <p className={styles.text}>
            Open this page from your AI assistant: add the Etonia connector there and it brings you here.
          </p>
        )}
        {state.kind === "signIn" && (
          <>
            <p className={styles.text}>
              Sign in with the Google account you use in Etonia. Your assistant will only see pages you
              share from that account.
            </p>
            <button className={styles.primary} onClick={signIn} disabled={busy}>
              Sign in with Google
            </button>
          </>
        )}
        {state.kind === "ask" && (
          <>
            <p className={styles.text}>
              <strong>{state.details.client.name || "An AI assistant"}</strong> wants to open the Etonia
              pages you share and stage drawings for you to approve.
            </p>
            <ul className={styles.list}>
              <li>Only pages you share from Etonia, one at a time, for 10 minutes each.</li>
              <li>Nothing changes in your notes until you tap Apply ink in Etonia.</li>
              <li>Drawing it asks for uses your Etonia AI.</li>
            </ul>
            <p className={styles.account}>Signed in as {state.email || "your Etonia account"}</p>
            <div className={styles.actions}>
              <button className={styles.primary} onClick={() => decide(true)} disabled={busy}>
                Allow
              </button>
              <button className={styles.secondary} onClick={() => decide(false)} disabled={busy}>
                Deny
              </button>
            </div>
            <button className={styles.link} onClick={switchAccount} disabled={busy}>
              Use another account
            </button>
          </>
        )}
        {state.kind === "leaving" && <p className={styles.text}>Taking you back to your assistant…</p>}
        {state.kind === "error" && <p className={styles.text}>{state.message}</p>}
      </section>
    </div>
  );
}
