"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button, Icon } from "@/ds";

type Tone = "info" | "success" | "warning" | "danger";

interface DialogFrameProps {
  open: boolean;
  title: string;
  description: ReactNode;
  tone: Tone;
  busy?: boolean;
  closeLabel?: string;
  onClose: () => void;
  children: ReactNode;
}

const TONE_STYLES: Record<Tone, { icon: string; color: string; background: string }> = {
  info: { icon: "info", color: "var(--green-700)", background: "var(--green-050)" },
  success: { icon: "circle-check", color: "var(--status-success)", background: "var(--green-050)" },
  warning: { icon: "triangle-alert", color: "var(--status-warning)", background: "rgba(201,138,17,.12)" },
  danger: { icon: "alert-circle", color: "var(--status-danger)", background: "rgba(179,53,47,.10)" },
};

function DialogFrame({ open, title, description, tone, busy = false, closeLabel = "Close dialog", onClose, children }: DialogFrameProps) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const busyRef = useRef(busy);
  const colors = TONE_STYLES[tone];

  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => { busyRef.current = busy; }, [busy]);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusables = () => [...(panel.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
    ) ?? [])].filter((element) => element.offsetParent !== null);

    focusables()[0]?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (!busyRef.current) closeRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && (document.activeElement === first || !panel.current?.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panel.current?.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      opener?.focus?.();
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div role="alertdialog" aria-modal="true" aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`}
      style={{ position: "fixed", inset: 0, zIndex: 500, display: "grid", placeItems: "center", padding: "var(--space-5)" }}>
      <button type="button" aria-label={closeLabel} disabled={busy} onClick={() => closeRef.current()}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0, padding: 0, cursor: busy ? "default" : "pointer", background: "rgba(10,44,30,.48)", backdropFilter: "blur(4px)" }} />
      <div ref={panel} style={{
        position: "relative", width: "min(460px,100%)", maxHeight: "calc(100dvh - 40px)", overflowY: "auto",
        boxSizing: "border-box", padding: "var(--space-8)", border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-lg)", background: "var(--surface-page)", boxShadow: "var(--shadow-float)",
      }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-4)" }}>
            <span aria-hidden="true" style={{ flex: "none", display: "grid", placeItems: "center", width: 44, height: 44, borderRadius: "var(--radius-md)", color: colors.color, background: colors.background }}>
              <Icon name={colors.icon} size={22} />
            </span>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", minWidth: 0 }}>
              <h2 id={`${id}-title`} style={{ margin: 0, color: "var(--text-heading)", fontSize: "var(--fs-h3)", lineHeight: "var(--lh-heading)" }}>{title}</h2>
              <div id={`${id}-description`} style={{ color: "var(--text-body)", fontSize: "var(--fs-body-sm)", lineHeight: "var(--lh-body)" }}>{description}</div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)", flexWrap: "wrap" }}>{children}</div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({
  open, title, description, confirmLabel, cancelLabel, onConfirm, onCancel,
  destructive = false, busy = false, busyLabel = "Working…", closeLabel = "Close dialog",
}: {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
  busy?: boolean;
  busyLabel?: string;
  closeLabel?: string;
}) {
  return (
    <DialogFrame open={open} title={title} description={description} tone={destructive ? "danger" : "info"} busy={busy} closeLabel={closeLabel} onClose={onCancel}>
      <Button type="button" variant="ghost" disabled={busy} onClick={onCancel}>{cancelLabel}</Button>
      <Button type="button" variant={destructive ? "danger" : "primary"} disabled={busy} onClick={onConfirm}>
        {busy ? busyLabel : confirmLabel}
      </Button>
    </DialogFrame>
  );
}

export function AlertDialog({
  open, title, description, actionLabel, onClose, tone = "info", closeLabel = "Close dialog",
}: {
  open: boolean;
  title: string;
  description: ReactNode;
  actionLabel: string;
  onClose: () => void;
  tone?: Tone;
  closeLabel?: string;
}) {
  return (
    <DialogFrame open={open} title={title} description={description} tone={tone} closeLabel={closeLabel} onClose={onClose}>
      <Button type="button" variant="primary" onClick={onClose}>{actionLabel}</Button>
    </DialogFrame>
  );
}
