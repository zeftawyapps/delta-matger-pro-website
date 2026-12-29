"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { getSectionHeaderTexts, resolveLocalizedText } from "@/utils/sectionHelpers";
import SectionHeader from "@/components/common/SectionHeader";
import styles from "./Sections.module.css";

interface PainPointAgitationProps {
  title?: string | Record<string, string>;
  description?: string | Record<string, string>;
  config?: Record<string, any>;
}

const PAIN_ICONS: Record<string, string> = {
  "clock-alert": "⏳",
  "percent-cut": "💸",
  "device-crash": "⚠️",
};

export default function PainPointAgitation({
  title,
  description,
  config = {},
}: PainPointAgitationProps) {
  const { lang } = useApp();
  const { titleText, descText } = getSectionHeaderTexts({ title, description }, lang);
  const badgeText = resolveLocalizedText(config.badgeText, lang);
  const cards = Array.isArray(config.cards)
    ? config.cards
    : Array.isArray(config.items)
    ? config.items
    : [];

  if (cards.length === 0) return null;

  return (
    <section className={`${styles.sectionContainer} animateFadeUp`}>
      <SectionHeader
        title={titleText}
        subtitle={descText}
        badge={badgeText}
        config={config}
      />

      <div className={styles.painGrid}>
        {cards.map((card: any, idx: number) => {
          const icon = PAIN_ICONS[card.icon] || card.icon || "❗";
          const btnHref = card.buttonLink || card.customUrl || card.demoLink || card.linkUrl || "";
          const btnLabel = resolveLocalizedText(card.buttonText, lang);
          const isExternal = typeof btnHref === "string" && /^https?:\/\//i.test(btnHref);

          return (
            <div key={idx} className={`${styles.painCard} glassCard attractiveCard`}>
              <div className={styles.painIconBox}>{icon}</div>
              <div className={styles.painCardBody}>
                <h3 style={{ margin: 0, fontSize: "1.2rem" }}>
                  {resolveLocalizedText(card.title, lang)}
                </h3>
                <p style={{ margin: 0, opacity: 0.78, lineHeight: 1.65 }}>
                  {resolveLocalizedText(card.desc || card.description, lang)}
                </p>
                {btnHref && (
                  <div className={styles.painCardAction}>
                    {isExternal ? (
                      <a
                        href={btnHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.painActionBtn}
                      >
                        <span>{btnLabel || (lang === "ar" ? "اطلب الآن" : "Request Now")}</span>
                        <span>{lang === "ar" ? "←" : "→"}</span>
                      </a>
                    ) : (
                      <Link href={btnHref} className={styles.painActionBtn}>
                        <span>{btnLabel || (lang === "ar" ? "اطلب الآن" : "Request Now")}</span>
                        <span>{lang === "ar" ? "←" : "→"}</span>
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

