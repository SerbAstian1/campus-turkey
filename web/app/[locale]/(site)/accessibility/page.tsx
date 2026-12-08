/**
 * /accessibility
 *
 * Locale-aware accessibility statement, rendered as plain server HTML until the
 * design-system bundle hydrates.
 */

import type { Metadata } from "next";
import { pageMetadata } from "@/server/lib/seo";
import { LOCALES, type Locale } from "@/i18n/locales";
import { getTranslator } from "@/i18n/messages";
import { accessibilityStatement } from "@/content/accessibility";
import Accessibility from "@/screens/Accessibility";
import { Hydrated } from "@/app/Hydrated";
import { AccessibilitySeo } from "@/components/seo/routes";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslator(locale as Locale);
  return pageMetadata({
    title: t(accessibilityStatement.title),
    description: t(accessibilityStatement.lead),
    path: "/accessibility",
    locale: locale as Locale,
  });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <Hydrated server={<AccessibilitySeo locale={locale as Locale} />}>
      <Accessibility />
    </Hydrated>
  );
}
