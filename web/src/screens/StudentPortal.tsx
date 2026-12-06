"use client";

/**
 * The student portal — brief §36, §55.
 *
 * **§55 sets the whole brief for this screen:** the student must immediately know where
 * they are, what happened, and what they need to do next. Most application trackers answer
 * the first two and leave the third implied, which is why applicants phone to ask whether
 * they need to do anything. Every status here carries an explicit next action, including
 * the ones where the honest answer is "nothing, wait" — because "nothing" is an answer,
 * and its absence is what generates the call.
 *
 * The composition puts the next action above the timeline. A timeline is a record and a
 * next action is an instruction; a reader scanning for what to do should not have to read
 * history first. When the applicant is the blocker, the card says so at the top of the
 * page in the status colour, and when they are not, it says that too.
 *
 * Shell geometry is the portal's, unchanged, so a student and a partner are recognisably
 * in the same product.
 */

import { useMemo, useState, type FormEvent } from "react";
import { BrandDivider, Button, Card, Icon, Input, LanguageSwitcher, Logo, ASSETS } from "@/ds";
import { toast } from "@/app/toast";
import { AlertDialog, ConfirmDialog } from "@/components/Dialogs";
import { ItemOverflowMenu } from "@/components/ItemOverflowMenu";
import { useT } from "@/i18n/context";
import { useLocaleSwitch } from "@/i18n/switch";
import {
  NEEDS_STUDENT, STATUS_COPY, claimRecord, startApplication, updateStudentProfile, useStudentDashboard, when,
  type StudentApplication, type StudentProfile, type StudentProfileUpdate,
} from "@/features/student/data";

type View = "dashboard" | "application" | "profile";

export default function StudentPortal() {
  const t = useT();
  const [lang, setLanguage] = useLocaleSwitch();
  const [view, setView] = useState<View>("dashboard");
  const dashboard = useStudentDashboard();

  /*
   * Written out as literal `t()` calls rather than held in a module constant. The
   * extractor collects string literals, so `t(label)` over a hoisted array would render
   * correctly in every locale and never reach the catalogue to be translated at all.
   */
  const nav: { key: View; label: string; icon: string }[] = [
    { key: "dashboard", label: t("Dashboard"), icon: "layout-dashboard" },
    { key: "application", label: t("My Application"), icon: "file-text" },
    { key: "profile", label: t("Profile"), icon: "user" },
  ];

  // Somebody who has not claimed a record has nothing to navigate. Showing a sidebar of
  // empty sections would suggest the account is broken rather than incomplete.
  if (dashboard.status === "unclaimed") {
    return <ClaimScreen message={dashboard.message} />;
  }

  return (
    <div
      className="ct-portal"
      style={{
        display: "grid", gridTemplateColumns: "minmax(240px,264px) 1fr",
        background: "var(--surface-subtle)", minHeight: "100dvh",
      }}
    >
      <aside
        className="ct-portal-aside"
        style={{
          position: "sticky", top: 0, alignSelf: "start", height: "100dvh",
          display: "flex", flexDirection: "column", gap: "var(--space-8)",
          padding: "var(--space-8) var(--space-6)",
          background: "var(--gradient-brand-deep)", boxSizing: "border-box",
        }}
      >
        <Logo variant="lockup" theme="reversed" height={40} assetBase={ASSETS} />

        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          <span style={{ fontFamily: "var(--font-ui)", fontSize: "var(--fs-micro)", letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(255,255,255,.62)" }}>
            {t("Student")}
          </span>
          <span style={{ color: "var(--white)", fontSize: "var(--fs-body-sm)", fontWeight: "var(--fw-medium)" }}>
            {dashboard.status === "ready" && dashboard.profile
              ? `${dashboard.profile.firstName} ${dashboard.profile.lastName}`
              : t("Your account")}
          </span>
        </div>

        <BrandDivider theme="dark" />

        <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {nav.map((item) => {
            const active = item.key === view;
            return (
              <button key={item.key} type="button" onClick={() => setView(item.key)}
                aria-current={active ? "page" : undefined}
                style={{
                  display: "flex", alignItems: "center", gap: "var(--space-3)",
                  minHeight: 44, padding: "0 var(--space-4)", borderRadius: "var(--radius-sm)",
                  border: "none", cursor: "pointer", textAlign: "left",
                  fontFamily: "var(--font-ui)", fontSize: "var(--fs-body-sm)",
                  fontWeight: active ? "var(--fw-semibold)" : "var(--fw-regular)",
                  background: active ? "rgba(255,255,255,.12)" : "transparent",
                  color: active ? "var(--white)" : "rgba(255,255,255,.78)",
                }}>
                <Icon name={item.icon} size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <BrandDivider theme="dark" />
          <div data-ct-no-translate style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            <span style={{ fontSize: "var(--fs-micro)", letterSpacing: ".08em", textTransform: "uppercase", color: "rgba(255,255,255,.62)" }}>{t("Language")}</span>
            <LanguageSwitcher value={lang} onChange={setLanguage} theme="onDark" />
          </div>
          <a href="/portal" style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", color: "rgba(255,255,255,.7)", fontSize: "var(--fs-body-sm)", fontFamily: "var(--font-ui)" }}>
            <Icon name="log-out" size={16} />
            {t("Sign out")}
          </a>
        </div>
      </aside>

      <main style={{ padding: "var(--space-10) var(--space-8)", minWidth: 0 }}>
        {dashboard.status === "loading" ? <p style={{ color: "var(--text-muted)" }}>{t("Loading your application…")}</p> : null}

        {dashboard.status === "failed" ? (
          <Card padding="var(--space-8)" radius="var(--radius-lg)">
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", alignItems: "flex-start" }}>
              <span role="alert" style={{ display: "flex", gap: "var(--space-2)", alignItems: "center", color: "var(--status-danger)" }}>
                <Icon name="alert-circle" size={18} />{dashboard.message}
              </span>
              <Button variant="secondary" onClick={dashboard.reload}>{t("Try again")}</Button>
            </div>
          </Card>
        ) : null}

        {dashboard.status === "ready" ? (
          <>
            {view === "dashboard" ? <Dashboard applications={dashboard.applications} name={dashboard.profile?.firstName ?? null} onChanged={dashboard.reload} /> : null}
            {view === "application" ? <Applications applications={dashboard.applications} onChanged={dashboard.reload} /> : null}
            {view === "profile" ? <Profile profile={dashboard.profile} onChanged={dashboard.reload} /> : null}
          </>
        ) : null}
      </main>
    </div>
  );
}

function Heading({ title, lead }: { title: string; lead: string }) {
  return (
    <header style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginBottom: "var(--space-8)" }}>
      <h1 style={{ fontSize: "var(--fs-h2)", lineHeight: "var(--lh-heading)", letterSpacing: "var(--ls-heading)", color: "var(--text-heading)", margin: 0 }}>{title}</h1>
      <p style={{ margin: 0, color: "var(--text-body)", fontSize: "var(--fs-body-sm)", maxWidth: "62ch" }}>{lead}</p>
    </header>
  );
}

function Dashboard({ applications, name, onChanged }: { applications: StudentApplication[]; name: string | null; onChanged: () => void }) {
  const t = useT();
  const [starting, setStarting] = useState(false);
  // The one the applicant is most likely asking about: the most recently touched.
  const current = applications[0];

  const actionable = useMemo(
    () => applications.filter((a) => NEEDS_STUDENT.includes(a.status)),
    [applications],
  );

  if (!current) {
    const start = async () => {
      if (starting) return;
      setStarting(true);
      const result = await startApplication();
      if (result.ok) {
        onChanged();
        return;
      }
      toast(result.message);
      setStarting(false);
    };

    return (
      <>
        <Heading title={name ? t("Welcome, {name}", { name }) : t("Welcome")} lead={t("Your application will appear here once it is started.")} />
        <Card padding="var(--space-8)" radius="var(--radius-lg)">
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", alignItems: "flex-start", maxWidth: "48ch" }}>
            <h3 style={{ margin: 0, fontSize: "var(--fs-h3)", color: "var(--text-heading)" }}>{t("No application yet.")}</h3>
            <p style={{ margin: 0, color: "var(--text-body)" }}>
              {t("Start your application to begin your journey to Türkiye.")}
            </p>
            <Button variant="primary" disabled={starting} onClick={() => void start()}>
              {t("Start your application")}
            </Button>
          </div>
        </Card>
      </>
    );
  }

  const copy = STATUS_COPY[current.status];
  const waitingOnYou = NEEDS_STUDENT.includes(current.status);

  return (
    <>
      <Heading
        title={name ? t("Welcome, {name}", { name }) : t("Welcome")}
        lead={t("Where your application has reached, and what happens next.")}
      />

      {/* Where am I, and what does it mean. The status is stated in words the applicant
          uses, with the system's own vocabulary nowhere on screen. */}
      <Card padding="var(--space-8)" radius="var(--radius-lg)" elevation="sm">
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <span style={{ fontFamily: "var(--font-ui)", fontSize: "var(--fs-micro)", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-muted)" }}>
            {t("Application {number}", { number: current.applicationNumber })}
          </span>
          <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "var(--fs-h2)", lineHeight: "var(--lh-tight)", color: "var(--text-heading)" }}>
            {copy.label}
          </h2>
          <p style={{ margin: 0, color: "var(--text-body)", maxWidth: "60ch" }}>{copy.meaning}</p>
          {current.university ? (
            <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "var(--fs-body-sm)" }}>
              {current.program ? `${current.program.name} · ` : ""}{current.university.name}, {current.university.city}
            </p>
          ) : null}
        </div>
      </Card>

      {/* What do I need to do next. Above the timeline on purpose: a timeline is a record,
          a next action is an instruction, and somebody scanning for what to do should not
          have to read history first. */}
      <Card
        padding="var(--space-8)"
        radius="var(--radius-lg)"
        elevation="sm"
        style={{
          marginTop: "var(--space-5)",
          // Emphasis only when the applicant is genuinely the blocker. Highlighting every
          // state teaches people to ignore the highlight.
          borderLeft: waitingOnYou ? "3px solid var(--status-warning)" : "3px solid var(--green-300)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", fontFamily: "var(--font-ui)", fontSize: "var(--fs-body-sm)", fontWeight: "var(--fw-semibold)", color: "var(--text-heading)" }}>
            <Icon name={waitingOnYou ? "alert-circle" : "check"} size={16} color={waitingOnYou ? "var(--status-warning)" : "var(--green-600)"} />
            {waitingOnYou ? t("Waiting on you") : t("Nothing needed from you")}
          </span>
          <p style={{ margin: 0, color: "var(--text-body)", maxWidth: "60ch" }}>{copy.next}</p>
        </div>
      </Card>

      {actionable.length > 1 ? (
        <p style={{ marginTop: "var(--space-5)", color: "var(--text-body)", fontSize: "var(--fs-body-sm)" }}>
          {t("{count} of your applications are waiting on you. See My Application.", { count: actionable.length })}
        </p>
      ) : null}

      {applications.length > 1 ? (
        <div style={{ marginTop: "var(--space-8)" }}>
          <h3 style={{ fontSize: "var(--fs-h3)", color: "var(--text-heading)", marginBottom: "var(--space-4)" }}>
            {t("Your other applications")}
          </h3>
          <ApplicationList applications={applications.slice(1)} onChanged={onChanged} />
        </div>
      ) : null}
    </>
  );
}

function Applications({ applications, onChanged }: { applications: StudentApplication[]; onChanged: () => void }) {
  const t = useT();

  return (
    <>
      <Heading title={t("My Application")} lead={t("Every application you have with Campus Turkey.")} />
      {applications.length === 0 ? (
        <Card padding="var(--space-8)" radius="var(--radius-lg)">
          <p style={{ margin: 0, color: "var(--text-body)" }}>{t("No application yet.")}</p>
        </Card>
      ) : (
        <ApplicationList applications={applications} onChanged={onChanged} />
      )}
    </>
  );
}

function ApplicationList({ applications, onChanged }: { applications: StudentApplication[]; onChanged: () => void }) {
  const t = useT();
  const [pendingDelete, setPendingDelete] = useState<StudentApplication | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteFailure, setDeleteFailure] = useState<string | null>(null);

  const deleteDraft = async () => {
    if (!pendingDelete) return;
    setDeleteBusy(true);
    try {
      const response = await fetch(`/api/student/applications/${pendingDelete.id}`, { method: "DELETE" });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: { message?: string } };
        setDeleteFailure(body.error?.message ?? t("We could not delete that application."));
        return;
      }
      toast(t("Draft application deleted."));
      onChanged();
    } catch {
      setDeleteFailure(t("We could not reach the server."));
    } finally {
      setDeleteBusy(false);
      setPendingDelete(null);
    }
  };

  return (
    <>
    <ConfirmDialog
      open={Boolean(pendingDelete)}
      title={t("Delete draft application?")}
      description={t("Delete this draft application? This cannot be undone.")}
      confirmLabel={t("Delete draft")}
      cancelLabel={t("Cancel")}
      busyLabel={t("Working…")}
      closeLabel={t("Close")}
      destructive
      busy={deleteBusy}
      onCancel={() => setPendingDelete(null)}
      onConfirm={() => void deleteDraft()}
    />
    <AlertDialog
      open={Boolean(deleteFailure)}
      title={t("Could not delete application")}
      description={deleteFailure ?? ""}
      actionLabel={t("Close")}
      tone="danger"
      closeLabel={t("Close")}
      onClose={() => setDeleteFailure(null)}
    />
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      {applications.map((a) => {
        const copy = STATUS_COPY[a.status];
        const waitingOnYou = NEEDS_STUDENT.includes(a.status);
        return (
          <Card key={a.id} padding="var(--space-6)" radius="var(--radius-lg)" elevation="sm">
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-5)", alignItems: "flex-start" }}>
              <div style={{ flex: "1 1 280px", minWidth: 0 }}>
                <div style={{ color: "var(--text-heading)", fontSize: "var(--fs-body)", fontWeight: "var(--fw-medium)" }}>
                  {copy.label}
                </div>
                <div style={{ color: "var(--text-body)", fontSize: "var(--fs-body-sm)" }}>
                  {a.university ? `${a.university.name}, ${a.university.city}` : t("University not chosen yet")}
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: "var(--fs-caption)", marginTop: 2 }}>
                  {t("{number} · updated {when}", { number: a.applicationNumber, when: when(a.updatedAt) })}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-2)" }}>
                {waitingOnYou ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "var(--font-ui)", fontSize: "var(--fs-caption)", color: "var(--text-heading)", background: "var(--green-050)", border: "1px solid var(--green-100)", borderRadius: "var(--radius-pill)", padding: "4px 10px" }}>
                    <Icon name="alert-circle" size={13} color="var(--status-warning)" />
                    {t("Waiting on you")}
                  </span>
                ) : null}
                <ItemOverflowMenu
                  label={t("Actions for application {number}", { number: a.applicationNumber })}
                  actions={[
                    {
                      label: t("View status details"), icon: "eye",
                      onSelect: () => toast(`${copy.meaning} ${copy.next}`),
                    },
                    {
                      label: t("Copy application number"), icon: "copy",
                      onSelect: () => {
                        void navigator.clipboard.writeText(a.applicationNumber);
                        toast(t("Application number copied."));
                      },
                    },
                    ...(a.status === "DRAFT" ? [{
                      label: t("Delete draft"), icon: "trash", danger: true,
                      onSelect: () => { setDeleteFailure(null); setPendingDelete(a); },
                    }] : []),
                  ]}
                />
              </div>
            </div>
            <p style={{ margin: "var(--space-4) 0 0", color: "var(--text-body)", fontSize: "var(--fs-body-sm)", maxWidth: "60ch" }}>
              {copy.next}
            </p>
          </Card>
        );
      })}
    </div>
    </>
  );
}

type ProfileField = "name" | "nationality" | "countryOfResidence" | "phone" | "address" | "dateOfBirth";

function Profile({ profile, onChanged }: { profile: StudentProfile | null; onChanged: () => void }) {
  const t = useT();
  const [editing, setEditing] = useState<ProfileField | null>(null);
  const [pendingClear, setPendingClear] = useState<ProfileField | null>(null);
  const [clearFailure, setClearFailure] = useState<string | null>(null);
  const [clearBusy, setClearBusy] = useState(false);
  const [value, setValue] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!profile) return <p style={{ color: "var(--text-muted)" }}>{t("No profile yet.")}</p>;

  const rows: Array<{ key: ProfileField; label: string; value: string; raw: string | null; clearable?: boolean }> = [
    { key: "name", label: t("Name"), value: `${profile.firstName} ${profile.lastName}`.trim(), raw: `${profile.firstName} ${profile.lastName}`.trim() },
    { key: "nationality", label: t("Nationality"), value: profile.nationality, raw: profile.nationality },
    { key: "countryOfResidence", label: t("Country of residence"), value: profile.countryOfResidence, raw: profile.countryOfResidence },
    { key: "phone", label: t("Phone"), value: profile.phone ?? t("Not given"), raw: profile.phone, clearable: true },
    { key: "address", label: t("Address"), value: profile.address ?? t("Not given"), raw: profile.address, clearable: true },
    {
      key: "dateOfBirth", label: t("Date of birth"), raw: profile.dateOfBirth,
      value: profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : t("Not given"),
      clearable: true,
    },
  ];

  const beginEdit = (field: ProfileField) => {
    setEditing(field);
    setError(null);
    if (field === "name") {
      setFirstName(profile.firstName);
      setLastName(profile.lastName);
      setValue("");
      return;
    }
    const current: Record<Exclude<ProfileField, "name">, string | null> = {
      nationality: profile.nationality,
      countryOfResidence: profile.countryOfResidence,
      phone: profile.phone,
      address: profile.address,
      dateOfBirth: profile.dateOfBirth?.slice(0, 10) ?? null,
    };
    setValue(current[field] ?? "");
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError(null);

    const input: StudentProfileUpdate = editing === "name"
      ? { firstName: firstName.trim(), lastName: lastName.trim() }
      : editingRow?.clearable && !value.trim()
        ? { [editing]: null }
        : { [editing]: value.trim() };
    const result = await updateStudentProfile(input);
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }

    toast(t("Profile updated."));
    setEditing(null);
    onChanged();
  };

  const clear = async (row: (typeof rows)[number]) => {
    if (!row.clearable || !row.raw) return;

    setClearBusy(true);
    const input = { [row.key]: null } as StudentProfileUpdate;
    const result = await updateStudentProfile(input);
    setClearBusy(false);
    if (!result.ok) {
      setClearFailure(result.message);
      setPendingClear(null);
      return;
    }
    toast(t("Profile updated."));
    setPendingClear(null);
    if (editing === row.key) setEditing(null);
    onChanged();
  };

  const editingRow = rows.find((row) => row.key === editing);
  const clearingRow = rows.find((row) => row.key === pendingClear);

  return (
    <>
      <ConfirmDialog
        open={Boolean(clearingRow)}
        title={t("Remove profile detail?")}
        description={clearingRow ? t("Delete {field} from your profile?", { field: clearingRow.label.toLowerCase() }) : ""}
        confirmLabel={t("Remove")}
        cancelLabel={t("Cancel")}
        busyLabel={t("Working…")}
        closeLabel={t("Close")}
        destructive
        busy={clearBusy}
        onCancel={() => setPendingClear(null)}
        onConfirm={() => { if (clearingRow) void clear(clearingRow); }}
      />
      <AlertDialog
        open={Boolean(clearFailure)}
        title={t("Could not update profile")}
        description={clearFailure ?? ""}
        actionLabel={t("Close")}
        tone="danger"
        closeLabel={t("Close")}
        onClose={() => setClearFailure(null)}
      />
      <Heading title={t("Profile")} lead={t("Your details as Campus Turkey holds them.")} />
      <Card padding="var(--space-8)" radius="var(--radius-lg)" elevation="sm">
        <dl style={{ display: "flex", flexDirection: "column", gap: 0, margin: 0 }}>
          {rows.map((row, index) => (
            <div key={row.key} style={{ display: "grid", gridTemplateColumns: "minmax(150px,auto) minmax(0,1fr) 40px", gap: "var(--space-6)", alignItems: "center", minHeight: 52, borderTop: index ? "1px solid var(--border-subtle)" : "none" }}>
              <dt style={{ color: "var(--text-muted)", fontFamily: "var(--font-ui)", fontSize: "var(--fs-body-sm)" }}>{row.label}</dt>
              <dd style={{ margin: 0, color: "var(--text-heading)", fontSize: "var(--fs-body-sm)", overflowWrap: "anywhere" }}>{row.value}</dd>
              <ItemOverflowMenu
                label={t("Actions for {field}", { field: row.label })}
                actions={[
                  { label: t("Edit"), icon: "pencil", onSelect: () => beginEdit(row.key) },
                  ...(row.clearable && row.raw ? [{
                    label: t("Delete value"), icon: "trash", danger: true,
                    onSelect: () => { setClearFailure(null); setPendingClear(row.key); },
                  }] : []),
                ]}
              />
            </div>
          ))}
        </dl>

        {editing && editingRow ? (
          <form onSubmit={save} style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", marginTop: "var(--space-6)", paddingTop: "var(--space-6)", borderTop: "1px solid var(--border-subtle)" }}>
            <h3 style={{ margin: 0, fontSize: "var(--fs-h3)" }}>{t("Edit {field}", { field: editingRow.label.toLowerCase() })}</h3>
            {editing === "name" ? (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
                <Input id="profile-first-name" label={t("First name")} required value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                <Input id="profile-last-name" label={t("Last name")} value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>
            ) : (
              <Input
                id={`profile-${editing}`}
                label={editingRow.label}
                type={editing === "dateOfBirth" ? "date" : editing === "phone" ? "tel" : "text"}
                required={!editingRow.clearable}
                value={value}
                onChange={(e) => { setValue(e.target.value); setError(null); }}
              />
            )}
            {error ? <span role="alert" style={{ color: "var(--status-danger)", fontSize: "var(--fs-body-sm)" }}>{error}</span> : null}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
              <Button variant="primary" type="submit" disabled={busy}>{t("Save changes")}</Button>
              <Button variant="ghost" type="button" disabled={busy} onClick={() => { setEditing(null); setError(null); }}>{t("Cancel")}</Button>
            </div>
          </form>
        ) : null}
      </Card>
    </>
  );
}

/**
 * The screen for a signed-in student who has not claimed a record.
 *
 * A normal state, not an error. They have an account because they created one; the record
 * belongs to whoever referred them, and the code is how the two are joined.
 */
function ClaimScreen({ message }: { message: string }) {
  const t = useT();
  const [lang, setLanguage] = useLocaleSwitch();
  const [form, setForm] = useState({
    claimCode: "", firstName: "", lastName: "", nationality: "", countryOfResidence: "", phone: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const result = await claimRecord({
      claimCode: form.claimCode.trim().toUpperCase(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      nationality: form.nationality.trim(),
      countryOfResidence: form.countryOfResidence.trim(),
      ...(form.phone.trim() ? { phone: form.phone.trim() } : {}),
    });

    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }

    // A full reload rather than a state flip: the dashboard, the sidebar and the
    // navigation all change at once, and re-fetching everything is simpler to reason
    // about than orchestrating that.
    window.location.reload();
  };

  return (
    <div style={{ minHeight: "100dvh", background: "var(--surface-page)", display: "flex", alignItems: "center", justifyContent: "center", padding: "var(--section-y) var(--gutter)" }}>
      <div style={{ width: "100%", maxWidth: 460, display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-4)" }}>
          <Logo variant="lockup" theme="onLight" height={40} assetBase={ASSETS} />
          <div data-ct-no-translate><LanguageSwitcher value={lang} onChange={setLanguage} theme="onLight" compact /></div>
        </div>
        <h1 style={{ fontSize: "var(--fs-h2)", margin: 0 }}>{t("Connect your application")}</h1>
        <p style={{ margin: 0, color: "var(--text-body)" }}>{message}</p>
        <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "var(--fs-body-sm)" }}>
          {t("Your agency or representative has a short code for you. Entering it links your application to this account.")}
        </p>

        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
          <Input id="c-code" label={t("Your code")} icon="key" required
            hint={t("Eight characters, from your agency.")}
            placeholder={t("A7KP2MRQ")}
            value={form.claimCode} onChange={set("claimCode")} />
          <Input id="c-first" label={t("First name")} required value={form.firstName} onChange={set("firstName")} />
          <Input id="c-last" label={t("Last name")} required value={form.lastName} onChange={set("lastName")} />
          <Input id="c-nat" label={t("Nationality")} required placeholder={t("Nigerian")} value={form.nationality} onChange={set("nationality")} />
          <Input id="c-res" label={t("Country you live in")} required placeholder={t("Nigeria")} value={form.countryOfResidence} onChange={set("countryOfResidence")} />
          <Input id="c-phone" label={t("WhatsApp number")} hint={t("Optional. Include your country code.")} value={form.phone} onChange={set("phone")} />

          {error ? (
            <span role="alert" style={{ display: "flex", gap: "var(--space-2)", alignItems: "center", fontSize: "var(--fs-body-sm)", color: "var(--status-danger)" }}>
              <Icon name="alert-circle" size={16} />{error}
            </span>
          ) : null}

          <Button variant="primary" size="lg" fullWidth type="submit" disabled={busy}>
            {busy ? t("Connecting…") : t("Connect my application")}
          </Button>
        </form>
      </div>
    </div>
  );
}
