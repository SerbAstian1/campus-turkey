"use client";

import { useState, type CSSProperties } from "react";
import { Icon } from "@/ds";
import { useHref } from "@/app/router";
import { useT } from "@/i18n/context";
import { signOut } from "@/features/auth/client";

/** Ends the authenticated session before sending the reader back to sign in. */
export function PortalSignOut({ appearance = "link" }: { appearance?: "link" | "outline" | "light" }) {
  const t = useT();
  const href = useHref();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const outlined = appearance === "outline";
  const light = appearance === "light";

  async function handleSignOut() {
    if (pending) return;
    setPending(true);
    setError(false);

    try {
      const result = await signOut();
      if (result.error) throw new Error("Sign out failed");
      window.location.assign(href("portal"));
    } catch {
      setPending(false);
      setError(true);
    }
  }

  const style: CSSProperties = outlined
    ? {
        display: "flex", alignItems: "center", justifyContent: "center", gap: "var(--space-2)",
        minHeight: 44, padding: "0 var(--space-4)", borderRadius: "var(--radius-sm)",
        border: "1px solid rgba(255,255,255,.55)", background: "transparent",
        color: "var(--white)", fontFamily: "var(--font-ui)", fontSize: "var(--fs-body-sm)",
        cursor: pending ? "wait" : "pointer", opacity: pending ? 0.7 : 1,
      }
    : {
        display: "flex", alignItems: "center", gap: "var(--space-2)", minHeight: 44,
        padding: "0 var(--space-2)", border: "none", background: "transparent",
        color: light ? "var(--green-700)" : "rgba(255,255,255,.78)", fontSize: "var(--fs-body-sm)",
        fontFamily: "var(--font-ui)", textAlign: "left", cursor: pending ? "wait" : "pointer",
        opacity: pending ? 0.7 : 1,
      };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
      <button type="button" onClick={handleSignOut} disabled={pending} aria-busy={pending} style={style}>
        <Icon name="log-out" size={16} />
        {pending ? t("Signing out…") : t("Sign out")}
      </button>
      {error ? (
        <span role="alert" style={{ color: light ? "var(--status-danger)" : "var(--white)", fontSize: "var(--fs-caption)" }}>
          {t("We couldn't sign you out. Please try again.")}
        </span>
      ) : null}
    </div>
  );
}
