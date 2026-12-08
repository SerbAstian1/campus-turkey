"use client";

import { Card, Icon, SectionHeading, ScrollReveal } from "@/ds";
import { useT } from "@/i18n/context";
import { WHATSAPP_HREF } from "@/content/company";
import { accessibilityStatement } from "@/content/accessibility";
import { PageBody, PageHero } from "./shared";

const bodyStyle = {
  color: "var(--text-body)",
  lineHeight: "var(--lh-body)",
  margin: 0,
} as const;

export default function Accessibility() {
  const t = useT();

  return (
    <div style={{ background: "var(--surface-subtle)" }}>
      <PageHero eyebrow={t("Accessibility")} title={t(accessibilityStatement.title)} lead={t(accessibilityStatement.lead)} />
      <PageBody>
        {accessibilityStatement.sections.map((section) => (
          <ScrollReveal
            key={section.heading}
            style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}
          >
            <SectionHeading size="h3" title={t(section.heading)} />
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} style={bodyStyle}>{t(paragraph)}</p>
            ))}
            {section.list ? (
              <ul style={{ ...bodyStyle, paddingLeft: "var(--space-6)", display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                {section.list.map((item) => <li key={item}>{t(item)}</li>)}
              </ul>
            ) : null}
          </ScrollReveal>
        ))}

        <ScrollReveal>
          <Card surface="tinted" padding="var(--space-6)">
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              <SectionHeading size="h3" title={t("Need help or want to report a barrier?")} />
              <p style={bodyStyle}>{t("Contact our team and we will do our best to help.")}</p>
              <a
                href={WHATSAPP_HREF}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-2)", fontFamily: "var(--font-ui)", fontSize: "var(--fs-body-sm)", fontWeight: "var(--fw-medium)", color: "var(--green-700)" }}
              >
                <Icon name="message-circle" size={16} />
                {t("Contact Campus Turkey")}
              </a>
            </div>
          </Card>
        </ScrollReveal>
      </PageBody>
    </div>
  );
}
