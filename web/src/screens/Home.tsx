"use client";

/** Homepage. Ported from site/Home.jsx. */

import { useEffect, useRef, useState } from "react";
import {
  Accordion, Badge, BrandDivider, Button, CTABanner, Card, Icon, SectionHeading, ScrollReveal,
  StatBlock, StickyScrollSection, TestimonialCard, UniversityCard, ASSETS,
} from "@/ds";
import { generalFaq, journey, serviceCards, stats, testimonials, universities } from "@/content";
import { universityLogo } from "@/content/university-logos";
import { universityCardImage } from "@/content/university-photos";
import { servicePhoto } from "@/content/service-photos";
import { articlePhoto } from "@/content/article-photos";
import { BrandMark, ImagePlaceholder } from "@/components/Common";
import { PhotoCredit } from "@/components/PhotoCredit";
import { EditorialImage, EditorialIndex, EditorialSplit } from "@/components/Editorial";
import { go, useHref } from "@/app/router";
import { CardGrid } from "@/components/CardGrid";
import { useT } from "@/i18n/context";
import { translateContent } from "@/i18n/content";

/** Counts up when it scrolls into view. Reduced motion gets the final value at once. */
function Counter({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(value);

  useEffect(() => {
    const m = /^(\d+)(.*)$/.exec(String(value));
    if (!m || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = parseInt(m[1]!, 10);
    const suffix = m[2]!;
    const el = ref.current;
    if (!el) return;

    let done = false;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting || done) return;
        done = true;
        const t0 = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, (t - t0) / 1100);
          const e = 1 - Math.pow(1 - p, 3);
          setText(Math.round(target * e) + suffix);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });

    io.observe(el);
    return () => io.disconnect();
  }, [value]);

  return <span ref={ref}>{text}</span>;
}

function Hero({ onApply, onExplore }: { onApply: () => void; onExplore: () => void }) {
  const t = useT();

  /*
   * A looping background video is motion, and `base.css` already honours
   * `prefers-reduced-motion` for every animation on the site — an autoplaying reel that
   * ignores it would be the largest moving thing on the page and the only one that does.
   *
   * Resolved in an effect rather than during render because `matchMedia` does not exist
   * on the server: reading it during render would make the markup differ between the
   * server and the first client pass and produce a hydration mismatch. The video also
   * waits for an idle browser window so its large decorative download cannot delay the
   * first interactive paint.
  */
  const [reduceMotion, setReduceMotion] = useState(false);
  const [loadVideo, setLoadVideo] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(query.matches);

    // Followed rather than sampled once: the setting can be changed while the page is
    // open, and on macOS and Windows it commonly is.
    const onChange = (event: MediaQueryListEvent) => setReduceMotion(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (connection?.saveData || connection?.effectiveType === "slow-2g" || connection?.effectiveType === "2g") return;

    // The heading and actions paint first. The 6.7 MB decorative reel starts only when
    // the browser has an idle window, so it no longer competes with the interactive page
    // bundle on a cold mobile visit.
    const idle = window.requestIdleCallback?.(() => setLoadVideo(true), { timeout: 1800 });
    const timer = idle === undefined ? window.setTimeout(() => setLoadVideo(true), 1200) : undefined;
    return () => {
      if (idle !== undefined) window.cancelIdleCallback?.(idle);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  return (
    <section style={{ position: "relative", minHeight: "min(94vh,880px)", display: "flex", flexDirection: "column", overflow: "hidden", paddingTop: 160, marginBottom: "calc(var(--overlap) * -1)", background: "var(--gradient-brand-deep)" }}>
      {/*
        The hero reel. No map behind it and no poster: the video is the background, and
        layering a still under something that covers it is a second download to hide.
        While it loads, and under reduced motion, `--gradient-brand-deep` from the
        section shows — the brand ground the hero was designed on, not an empty box.

        A poster would be reasonable later, but it has to be a frame from *this* reel;
        reaching for other artwork is what put the map here in the first place. Supply
        `assets/hero-poster.jpg` and it is a one-line change.

        `muted` is what makes `autoPlay` legal — every browser blocks an unmuted
        autoplay, so without it the video simply never starts. `playsInline` is the iOS
        half of the same rule; without it Safari goes fullscreen on play.

        Decorative: `aria-hidden`, no controls, out of the tab order. The heading carries
        the message for anyone who cannot see this.
      */}
      {!reduceMotion && loadVideo && (
        <video
          src={`${ASSETS}/hero-video.mp4`}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          /*
           * Darkened at the source rather than veiled by an overlay.
           *
           * This used to be `opacity: .55` under a green wash — two layers doing one
           * job, and the wash tinted the footage so every frame read as brand green
           * rather than as a place. `brightness` lowers the exposure and leaves the
           * colour alone, so the reel still looks like Türkiye.
           *
           * The value is set by contrast, not taste: the white display heading sits on
           * top of this, and at full exposure it fails against the bright frames. 0.45
           * holds it comfortably past AA across the reel.
           */
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.45)" }}
        />
      )}
      {/*
        The green wash is gone at the client's request — the exposure above replaces it.
        This bottom gradient stays: it is not decoration but the thing that keeps the
        badge, heading and buttons legible where they actually sit, and removing it would
        put white text over whatever the reel happens to be showing at that moment.
      */}
      <span style={{ position: "absolute", inset: 0, background: "var(--gradient-protect-bottom)" }} />
      <div className="ct-container" style={{ position: "relative", zIndex: 2, marginTop: "auto", paddingBottom: "clamp(56px,8vw,110px)", display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
        <ScrollReveal style={{ display: "flex" }}><Badge tone="onDark" dot>{t("Applications open for the 2027 intake")}</Badge></ScrollReveal>
        <ScrollReveal delay={80}>
          <h1 style={{ color: "var(--white)", fontSize: "var(--fs-display-1)", lineHeight: "var(--lh-display)", letterSpacing: "var(--ls-display)", maxWidth: "15ch", margin: 0 }}>
            {t("Study in Türkiye")}
          </h1>
        </ScrollReveal>
        <ScrollReveal delay={160}>
          <p style={{ color: "rgba(255,255,255,.9)", fontSize: "var(--fs-lead)", lineHeight: "var(--lh-body)", maxWidth: 560 }}>
            {t("Campus Turkey is your exclusive gateway to Türkiye. We help students, patients, businesses, workers and partners reach education, healthcare, business and employment opportunities here.")}
          </p>
        </ScrollReveal>
        <ScrollReveal delay={240} style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)", marginTop: "var(--space-2)", alignItems: "center" }}>
          <Button variant="onDark" size="lg" onClick={onApply}>{t("Apply Now")}</Button>
          <Button variant="outlineOnDark" size="lg" icon="calendar-check" onClick={() => go("contact")}>{t("Book a Consultation")}</Button>
        </ScrollReveal>
        <button type="button" onClick={onExplore} style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: "var(--space-4)", background: "transparent", border: "none", color: "rgba(255,255,255,.8)", fontFamily: "var(--font-ui)", fontSize: "var(--fs-body-sm)", cursor: "pointer", width: "fit-content" }}>
          <Icon name="chevron-down" size={16} /> {t("See how it works")}
        </button>
      </div>
    </section>
  );
}

/* Affiliate wall. One continuous track, duplicated once so the -50% loop is seamless.
   Pauses on hover and holds still under reduced motion. Each plate is a wordmark
   stand-in until the real university logos arrive. */
function AffiliateMarquee() {
  const href = useHref();
  const t = useT();
  const items = universities.slice(0, 14);
  return (
    <section style={{ position: "relative", zIndex: 10, background: "var(--surface-subtle)", borderRadius: "var(--radius-xl) var(--radius-xl) 0 0", paddingTop: "var(--space-16)", paddingBottom: "var(--space-12)" }}>
      <div className="ct-container" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-3)", textAlign: "center" }}>
        <span className="ct-eyebrow">{t("Affiliated universities")}</span>
        <h2 style={{ fontSize: "var(--fs-h3)", margin: 0, maxWidth: "30ch" }}>{t("We hold agreements with more than 200 universities across Türkiye")}</h2>
      </div>
      <div className="ct-marquee" style={{ position: "relative", marginTop: "var(--space-10)", overflow: "hidden", paddingInline: "var(--space-5)" }}>
        <div className="ct-marquee-track" style={{ display: "flex", alignItems: "center", gap: "var(--space-12)", width: "max-content" }}>
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy ? "true" : undefined}
              style={{ display: "flex", alignItems: "center", gap: "var(--space-12)", flex: "none" }}>
              {items.map((u) => (
                <a key={`${copy}-${u.slug}`} href={href(`university/${u.slug}`)} tabIndex={copy ? -1 : 0} className="ct-affiliate"
                  style={{ flex: "none", display: "flex", alignItems: "center", gap: "var(--space-4)", textDecoration: "none", opacity: .75, transition: "opacity var(--dur-base) var(--ease-out)" }}>
                  {/*
                    `alt=""` on purpose. The link already carries the university's name
                    and city as text immediately to the right, so a described logo would
                    make a screen reader announce the same institution twice. The logo is
                    decoration here in the precise sense the attribute means.

                    Universities without a sourced logo pass no `src` and keep the
                    reserved frame, so the row stays even rather than gapped.
                  */}
                  <ImagePlaceholder slot={`logo-${u.slug}`} label="" round
                    src={universityLogo(u.slug)} alt=""
                    style={{ width: 44, height: 44, flex: "none", aspectRatio: "auto" }} />
                  <span style={{ display: "flex", flexDirection: "column", gap: 2, whiteSpace: "nowrap" }}>
                    <span style={{ fontFamily: "var(--font-display)", fontSize: "var(--fs-body-sm)", lineHeight: 1.25, color: "var(--green-800)" }}>{u.name}</span>
                    <span style={{ fontFamily: "var(--font-ui)", fontSize: "var(--fs-micro)", letterSpacing: ".08em", textTransform: "uppercase", color: "var(--neutral-500)" }}>{u.city}</span>
                  </span>
                </a>
              ))}
            </div>
          ))}
        </div>
        <span aria-hidden="true" style={{ position: "absolute", inset: "0 auto 0 0", width: 96, background: "linear-gradient(to right, var(--surface-subtle), transparent)", pointerEvents: "none" }} />
        <span aria-hidden="true" style={{ position: "absolute", inset: "0 0 0 auto", width: 96, background: "linear-gradient(to left, var(--surface-subtle), transparent)", pointerEvents: "none" }} />
      </div>
    </section>
  );
}

function AboutSection() {
  const t = useT();
  return (
    <section id="about" style={{ background: "var(--surface-subtle)", padding: "var(--section-y) 0" }}>
      <div className="ct-container" style={{ display: "flex", flexDirection: "column", gap: "var(--space-10)" }}>
        <ScrollReveal>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-6)", width: "100%", maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "var(--fs-h2)", lineHeight: 1.25, color: "var(--text-heading)", margin: 0 }}>
              {t("Campus Turkey helps students, patients, businesses, workers and partners worldwide reach opportunities in Türkiye.")}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "var(--space-3)" }}>
              <Button variant="primary" onClick={() => go("apply")}>{t("Apply Now")}</Button>
              <Button variant="secondary" onClick={() => go("partners#partner-form")}>{t("Become a Partner")}</Button>
              <Button variant="ghost" icon="message-circle" onClick={() => go("contact")}>{t("Contact us")}</Button>
            </div>
          </div>
        </ScrollReveal>
        <ScrollReveal delay={80}><BrandDivider /></ScrollReveal>
        <ScrollReveal delay={160} style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-12)", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-5)", minWidth: 240 }}>
            <BrandMark size={92} />
            <span className="ct-tagline" style={{ fontSize: "var(--fs-caption)", color: "var(--green-600)", maxWidth: 150 }}>{t("Your guide to study in Turkey")}</span>
          </div>
          <p style={{ flex: 1, minWidth: 260, fontSize: "var(--fs-lead)", lineHeight: "var(--lh-body)", color: "var(--text-body)", maxWidth: 720 }}>
            {t("Higher education is our core. We also support medical tourism, business visits and trade fairs, seasonal employment, educational tours, agency and university partnerships, and international representatives. Everything is designed to be clear, trustworthy and easy.")}
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}

function ServicesSection() {
  const t = useT();
  const href = useHref();
  const cards = translateContent(serviceCards, t, ["title", "badge", "description", "points", "ctaLabel"]);
  return (
    <section id="study" style={{ background: "var(--surface-page)", padding: "var(--section-y) 0" }}>
      <div className="ct-container" style={{ display: "flex", flexDirection: "column", gap: "var(--space-12)" }}>
        <ScrollReveal>
          <SectionHeading eyebrow={t("What we do")} title={t("Education first, and everything around it")} lead={t("Study in Türkiye is our main service. The rest are here when you need them.")} />
        </ScrollReveal>
        {/* Every card occupies one cell, including the featured one.
            It previously carried `gridColumn: span 2`, which is what made this section
            impossible to balance: six cards filling seven cells across three columns
            lay out as 2 + 3 + 1 no matter how the column count is chosen. The card
            keeps its emphasis — the badge, the accent treatment and the numbered index
            all come from `emphasis`, not from its width. */}
        <ScrollReveal>
          <EditorialSplit
            tone="tinted"
            media={
              <EditorialImage
                slot="home-study-story"
                src="/assets/editorial/campus-community.webp"
                alt="International students walking together across a Turkish university campus"
                ratio="4 / 3"
              />
            }
          >
            <EditorialIndex>01</EditorialIndex>
            <div>
              <span className="ct-eyebrow">{cards[0]?.badge}</span>
              <h3 style={{ margin: "var(--space-2) 0 0", fontSize: "var(--fs-h2)" }}>{cards[0]?.title}</h3>
            </div>
            <p style={{ margin: 0, color: "var(--text-body)", fontSize: "var(--fs-lead)", lineHeight: "var(--lh-body)" }}>
              {cards[0]?.description}
            </p>
            {cards[0]?.points?.length ? (
              <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: "var(--space-3)" }}>
                {cards[0].points.map((point) => (
                  <li key={point} style={{ display: "flex", gap: "var(--space-3)", color: "var(--text-body)" }}>
                    <Icon name="check" size={18} color="var(--green-600)" /> {point}
                  </li>
                ))}
              </ul>
            ) : null}
            <Button variant="primary" icon="arrow-right" onClick={() => go(cards[0]?.route ?? "study")}>
              {cards[0]?.ctaLabel}
            </Button>
          </EditorialSplit>
        </ScrollReveal>

        <div className="ct-visual-service-grid">
          {cards.slice(1, 5).map((s, i) => {
            const photo = servicePhoto(s.route.slice("service/".length));
            return (
              <ScrollReveal key={s.title} delay={i * 70}>
                <article className="ct-visual-service-card">
                  <img src={photo?.src} alt={photo?.alt ?? ""} loading="lazy" decoding="async" />
                  <div className="ct-visual-service-card__body">
                    <EditorialIndex>{String(i + 2).padStart(2, "0")}</EditorialIndex>
                    <h3 style={{ margin: 0, fontSize: "var(--fs-h2)" }}>{s.title}</h3>
                    <p style={{ margin: 0, lineHeight: "var(--lh-body)", maxWidth: "48ch" }}>{s.description}</p>
                    <a className="ct-visual-service-card__link" href={href(s.route)}>
                      {s.ctaLabel} <Icon name="arrow-right" size={15} />
                    </a>
                  </div>
                </article>
                <PhotoCredit photo={photo} />
              </ScrollReveal>
            );
          })}
        </div>

        <ScrollReveal>
          <EditorialSplit
            reverse
            media={
              <EditorialImage
                slot="home-partnership-story"
                src="/assets/editorial/partnership-meeting.webp"
                alt="University and agency representatives discussing international admissions in Türkiye"
                ratio="4 / 3"
              />
            }
          >
            <EditorialIndex>06</EditorialIndex>
            <h3 style={{ margin: 0, fontSize: "var(--fs-h2)" }}>{cards[5]?.title}</h3>
            <p style={{ margin: 0, color: "var(--text-body)", fontSize: "var(--fs-lead)", lineHeight: "var(--lh-body)" }}>
              {cards[5]?.description}
            </p>
            <Button variant="secondary" icon="arrow-right" onClick={() => go(cards[5]?.route ?? "partners")}>
              {cards[5]?.ctaLabel}
            </Button>
          </EditorialSplit>
        </ScrollReveal>
      </div>
    </section>
  );
}

function StatsBand() {
  const t = useT();
  const items = translateContent(stats, t, ["label", "description"]);
  return (
    <section style={{ background: "var(--surface-page)", padding: "var(--section-y) 0" }}>
      <div className="ct-container">
        <ScrollReveal>
          <div className="ct-destination-story">
            <div className="ct-destination-story__image">
              <img
                src="/assets/client-owned/student-community.webp"
                alt="International students sharing a meal together in TÃ¼rkiye"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="ct-destination-story__content">
              <div>
                <span className="ct-eyebrow" style={{ color: "var(--green-300)" }}>{t("Why Türkiye")}</span>
                <h2 style={{ color: "var(--white)", fontSize: "var(--fs-h2)", margin: "var(--space-3) 0" }}>
                  {t("See what your year actually looks like")}
                </h2>
                <p style={{ color: "rgba(255,255,255,.82)", margin: 0, lineHeight: "var(--lh-body)" }}>
                  {t("Campus, city and student life in one short reel.")}
                </p>
              </div>
              <div className="ct-destination-story__stats">
                {items.map((s) => (
                  <StatBlock key={s.label} label={s.label} description={s.description} value={<Counter value={s.value} />} />
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

/*
 * The reel itself: muted, looping, autostarted. What the frame reserved as an "animated
 * GIF" delivered as a video, which is what that label always meant — a GIF of the same
 * twelve seconds at this size would be many times the bytes and far worse looking.
 *
 * No green on it. The frame used to be a `--gradient-brand-deep` matte showing through a
 * `--space-3` pad, so brand green ran round every edge of the footage. `Hero` reached the
 * same conclusion when its green wash came off: the reel's job is to look like a real
 * place, and the green belongs in the UI around it, not on it.
 */
function CampusReel() {
  const t = useT();
  const ref = useRef<HTMLVideoElement>(null);

  /*
   * Resolved in an effect rather than during render, for the reason `Hero` gives:
   * `matchMedia` does not exist on the server, so reading it during render makes the
   * markup differ between the server and the first client pass. Starting at `false`
   * matches what the server rendered, and `controls` appears a frame later if needed.
   */
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(query.matches);
    sync();
    // Followed rather than sampled once: the setting gets changed while a page is open.
    const onChange = (event: MediaQueryListEvent) => setReduceMotion(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  /*
   * Playback is tied to visibility rather than to page load. This section sits a long way
   * down the homepage and the file is 4.6 MB, so autoplaying it on load spends that on
   * every visitor including the ones who never scroll this far. Pausing on the way back
   * out is the other half: a reel playing offscreen decodes frames nobody is looking at.
   */
  useEffect(() => {
    const el = ref.current;
    if (!el || reduceMotion) return;

    const io = new IntersectionObserver(([entry]) => {
      // `noUncheckedIndexedAccess` is on, and an observer callback with an empty batch is
      // typeable even if it does not happen; nothing to decide from, so nothing to do.
      if (!entry) return;
      if (!entry.isIntersecting) { el.pause(); return; }
      /*
       * Muted again here, not only in the markup: React does not reliably reflect the
       * `muted` prop onto the element — it is a property, not an attribute, and the
       * server-rendered markup carries no `muted` at all — and every browser refuses an
       * unmuted autoplay. `play()` rejects when it is refused anyway, caught because an
       * unhandled rejection in the console is not a useful way to find that out.
       */
      if (!el.src && el.dataset.src) {
        el.src = el.dataset.src;
        el.load();
      }
      el.muted = true;
      void el.play().catch(() => {});
    }, { rootMargin: "200px 0px", threshold: 0.2 });

    io.observe(el);
    return () => io.disconnect();
  }, [reduceMotion]);

  return (
    <div style={{ position: "relative", borderRadius: "var(--radius-xl)", overflow: "hidden" }}>
      <video
        ref={ref}
        data-slot="home-reel"
        /*
         * Absolute, not the relative `ASSETS` constant, for the reason the homepage
         * photograph is: relative resolves against the current directory, and every page
         * here is under a locale segment.
         */
        data-src="/assets/campus-reel.mp4"
        loop
        muted
        playsInline
        preload="none"
        /* Reduced motion gets the reel as something to start rather than something
           already running. It stays reachable — this is content the section promises,
           not decoration, so the answer there is controls, not removal. */
        controls={reduceMotion}
        /* Named with the line the section already uses for it, so the reel is not an
           unlabelled media element and no new string enters the phrase book to describe
           the same twelve seconds twice. */
        aria-label={t("Campus, city and student life in one short reel.")}
        style={{ display: "block", width: "100%", aspectRatio: "16 / 9", objectFit: "cover" }}
      />
    </div>
  );
}

function StoryReel() {
  const t = useT();
  return (
    <section style={{ background: "var(--surface-page)", padding: "var(--section-y) 0" }}>
      <div className="ct-container" style={{ display: "flex", flexDirection: "column", gap: "var(--space-8)" }}>
        <ScrollReveal>
          <SectionHeading eyebrow={t("A minute in Türkiye")} title={t("See what your year actually looks like")}
            lead={t("Campus, city and student life in one short reel.")} align="center" />
        </ScrollReveal>
        <ScrollReveal delay={80}>
          <CampusReel />
        </ScrollReveal>
      </div>
    </section>
  );
}

function FeaturedUniversities() {
  const t = useT();
  const href = useHref();
  return (
    <section id="universities" style={{ background: "var(--surface-subtle)", padding: "var(--section-y) 0" }}>
      <div className="ct-container" style={{ display: "flex", flexDirection: "column", gap: "var(--space-10)" }}>
        <ScrollReveal style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-6)", alignItems: "flex-end", justifyContent: "space-between" }}>
          {/*
            "More than 40", not "200+", because this heading is about the directory and a
            reader can count it — forty-four listings across twenty-eight cities. The
            larger number is not lost: the marquee above still says the agreements run to
            more than two hundred, which is a claim about the company rather than about
            what is browsable here. Stating both is stronger than stating one twice, and a
            number a visitor can disprove by scrolling costs more than it wins.
          */}
          <SectionHeading eyebrow={t("Featured universities")} title={t("More than 40 universities, one directory")}
            lead={t("Filter by city, type, language and scholarships. Every listing shows what it really costs.")} />
          <Button variant="secondary" icon="arrow-right" onClick={() => go("universities")}>{t("Browse the directory")}</Button>
        </ScrollReveal>
        <CardGrid min={260} gap="var(--space-6)">
          {universities.slice(0, 3).map((u, i) => (
            <ScrollReveal key={u.name} delay={i * 80} style={{ display: "flex" }}>
              <UniversityCard
                name={u.name} city={u.city} type={u.type} tuition={u.tuition}
                typeLabel={t(u.type)} languages={u.languages.map((language) => t(language))}
                scholarshipLabel={t("Scholarship")} programsText={t("{count} programs", { count: u.programs })}
                tuitionFromLabel={t("Tuition from")} contactForTuitionLabel={t("Contact for tuition")} viewLabel={t("View")}
                scholarship={u.scholarship} programs={u.programs}
                image={universityCardImage(u.slug)}
                href={href(`university/${u.slug}`)} style={{ width: "100%" }}
              />
            </ScrollReveal>
          ))}
        </CardGrid>
      </div>
    </section>
  );
}

function JourneySection() {
  const t = useT();
  const applicationPhoto = articlePhoto("student-visa-documents");
  const visuals = [
    {
      src: "/assets/editorial/student-advising.webp",
      alt: "International students reviewing university options with an education adviser in Istanbul",
    },
    { src: "/assets/client-owned/lecture-room.webp", alt: "Students attending a lecture in a full university classroom" },
    { src: applicationPhoto?.src, alt: applicationPhoto?.alt ?? "", photo: applicationPhoto },
    { src: "/assets/student housing.jpg", alt: t("Dormitory or student housing") },
    { src: "/assets/client-owned/student-arrival.webp", alt: "Two students embracing on arrival at the airport" },
  ];
  return (
    <section style={{ background: "var(--surface-page)", padding: "var(--section-y) 0" }}>
      <div className="ct-container">
        <StickyScrollSection
          className="ct-sticky-scroll"
          aside={
            <SectionHeading eyebrow={t("How it works")} title={t("Five steps from question to campus")}
              lead={t("No jargon, no hidden stages. You always know what happens next.")} />
          }
          items={translateContent(journey, t, ["meta", "title", "description"]).map((s, index) => ({
            content: (
              <div style={{ display: "grid", gap: "var(--space-5)" }}>
                <div>
                  <span className="ct-eyebrow" style={{ display: "block", marginBottom: 6 }}>{s.meta}</span>
                  <h3 style={{ fontSize: "var(--fs-h3)", margin: "0 0 var(--space-2)" }}>{s.title}</h3>
                  <p style={{ fontSize: "var(--fs-body)", lineHeight: "var(--lh-body)", color: "var(--text-body)", maxWidth: 560 }}>{s.description}</p>
                </div>
                <div>
                  <ImagePlaceholder
                    slot={`journey-${index + 1}`}
                    ratio="16 / 9"
                    src={visuals[index]?.src}
                    alt={visuals[index]?.alt}
                    style={{ maxHeight: 300 }}
                  />
                  <PhotoCredit photo={visuals[index]?.photo} />
                </div>
              </div>
            ),
          }))}
        />
      </div>
    </section>
  );
}

function TestimonialsSection() {
  const t = useT();
  return (
    <section style={{ background: "var(--surface-subtle)", padding: "var(--section-y) 0" }}>
      <div className="ct-container" style={{ display: "flex", flexDirection: "column", gap: "var(--space-10)" }}>
        <ScrollReveal><SectionHeading eyebrow={t("In their words")} title={t("Students, patients and partners")} align="center" /></ScrollReveal>
        <CardGrid min={280} gap="var(--space-6)">
          {translateContent(testimonials, t, ["quote", "role", "country"]).map((item, i) => (
            <ScrollReveal key={item.name} delay={i * 80} style={{ display: "flex" }}>
              <TestimonialCard {...item} style={{ width: "100%" }} />
            </ScrollReveal>
          ))}
        </CardGrid>
      </div>
    </section>
  );
}

function PartnerStrip() {
  const t = useT();
  return (
    <section style={{ background: "var(--surface-subtle)", paddingBottom: "var(--section-y)" }}>
      <div className="ct-container">
        <ScrollReveal>
          <Card padding="var(--space-10)" radius="var(--radius-xl)" style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-8)", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ maxWidth: 520, display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              <span className="ct-eyebrow">{t("For agencies and institutions")}</span>
              <h3 style={{ fontSize: "var(--fs-h2)", margin: 0 }}>{t("Send us students, we handle the rest")}</h3>
              <p style={{ color: "var(--text-body)", margin: 0 }}>{t("Agencies, consultants, universities and country representatives get a portal, published commission rates and a named contact.")}</p>
            </div>
            <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap" }}>
              <Button variant="primary" onClick={() => go("partners#partner-form")}>{t("Become a Partner")}</Button>
              <Button variant="secondary" icon="globe" onClick={() => go("representative#rep-form")}>{t("Become a Representative")}</Button>
            </div>
          </Card>
        </ScrollReveal>
      </div>
    </section>
  );
}

function FaqSection() {
  const t = useT();
  return (
    <section className="ct-faq-grid" style={{ background: "var(--surface-page)", padding: "var(--section-y) 0" }}>
      <div className="ct-container ct-faq-inner" style={{ display: "grid", gridTemplateColumns: "minmax(280px,360px) 1fr", gap: "var(--space-16)", alignItems: "start" }}>
        <div style={{ position: "sticky", top: 132 }}>
          <ScrollReveal>
            <SectionHeading eyebrow={t("Questions")} title={t("Answers before you ask")}
              lead={t("Still unsure? Message us on WhatsApp and a person replies.")} />
          </ScrollReveal>
        </div>
        <ScrollReveal delay={80}><Accordion items={translateContent(generalFaq, t, ["question", "answer"])} /></ScrollReveal>
      </div>
    </section>
  );
}

export default function Home() {
  const href = useHref();
  const t = useT();
  return (
    <div>
      <Hero
        onApply={() => go("apply")}
        onExplore={() => {
          const el = document.getElementById("about");
          if (el) window.scrollTo({ top: el.offsetTop - 100, behavior: "smooth" });
        }}
      />
      <AffiliateMarquee />
      <AboutSection />
      <ServicesSection />
      <StatsBand />
      <StoryReel />
      <FeaturedUniversities />
      <JourneySection />
      <TestimonialsSection />
      <PartnerStrip />
      <FaqSection />
      <div className="ct-container" style={{ background: "var(--surface-page)", paddingBottom: "var(--section-y)" }}>
        <ScrollReveal>
          <CTABanner eyebrow={t("Ready when you are")} title={t("Start your application for the next intake")}
            body={t("Tell us what you want to study. We come back with real options, real costs and real deadlines.")}
            primaryLabel={t("Apply Now")} primaryHref={href("apply")} secondaryLabel={t("Book a Consultation")} secondaryHref={href("contact")} assetBase={ASSETS} />
        </ScrollReveal>
      </div>
    </div>
  );
}
