"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { getFullImageUrl } from "@/services/api";
import { getSectionHeaderTexts, resolveLocalizedText } from "@/utils/sectionHelpers";
import SectionHeader from "@/components/common/SectionHeader";
import { SectionConfig } from "@/types";
import styles from "./StoreComponents.module.css";

interface ShowcaseTab {
  label?: string | Record<string, string>;
  imageUrl?: string;
  description?: string | Record<string, string>;
  targetType?: "product" | "post" | "custom_url";
  productId?: string;
  postSlug?: string;
  customUrl?: string;
  buttonText?: string | Record<string, string>;
}

interface ShowcaseProps {
  tabs?: ShowcaseTab[];
  title?: string | Record<string, string>;
  description?: string | Record<string, string>;
  config?: SectionConfig;
  displayMode?: string;
}

export default function Showcase({ tabs, title, description, config, displayMode = "tabs" }: ShowcaseProps) {
  const { lang } = useApp();
  const [activeTab, setActiveTab] = useState(0);
  const [showCaption, setShowCaption] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const { titleText, descText, hasHeader } = getSectionHeaderTexts({ title, description }, lang);

  const displayTabs = tabs && tabs.length > 0 ? tabs : [];
  const isSlider = displayMode === "slider" || displayMode === "slide" || displayMode === "scroll";
  const shouldAutoPlay = (config?.autoPlay ?? isSlider) && displayTabs.length > 1 && !isPaused && isInView;
  const autoPlayMs = Number((config as any)?.duration || (config as any)?.autoPlayInterval || 4000);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!shouldAutoPlay) return;
    const timer = setInterval(() => {
      setActiveTab((prev) => (prev + 1) % displayTabs.length);
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [shouldAutoPlay, autoPlayMs, displayTabs.length]);

  if (displayTabs.length === 0) return null;

  const currentTab = displayTabs[activeTab] || displayTabs[0];
  const imageUrl = getFullImageUrl(currentTab.imageUrl);

  const isSliderCheck = isSlider;

  const nextSlide = () => {
    setActiveTab((prev) => (prev + 1) % displayTabs.length);
  };

  const prevSlide = () => {
    setActiveTab((prev) => (prev - 1 + displayTabs.length) % displayTabs.length);
  };

  const getTabLink = (tab: ShowcaseTab): string | null => {
    if (tab.targetType === "product" && tab.productId) return `/store/${tab.productId}`;
    if (tab.targetType === "post" && tab.postSlug) return `/blog/${tab.postSlug}`;
    if (tab.targetType === "custom_url" && tab.customUrl) return tab.customUrl;
    if (tab.productId) return `/store/${tab.productId}`;
    if (tab.postSlug) return `/blog/${tab.postSlug}`;
    if (tab.customUrl) return tab.customUrl;
    return null;
  };

  const activeHref = getTabLink(currentTab);
  const activeBtnText = resolveLocalizedText(currentTab.buttonText, lang);
  const activeDesc = resolveLocalizedText(currentTab.description, lang);

  const tabStyleVars: React.CSSProperties = {
    ...((config as any)?.tabActiveBg ? { ["--tab-active-bg" as any]: (config as any).tabActiveBg } : {}),
    ...((config as any)?.tabActiveColor ? { ["--tab-active-color" as any]: (config as any).tabActiveColor } : {}),
    ...((config as any)?.tabBg ? { ["--tab-bg" as any]: (config as any).tabBg } : {}),
    ...((config as any)?.tabColor ? { ["--tab-color" as any]: (config as any).tabColor } : {}),
  };

  return (
    <section
      ref={sectionRef}
      className={`${styles.landingSection} animateFadeUp`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <SectionHeader title={titleText} description={descText} config={config} />

      <div className={styles.showcaseWrapper} style={tabStyleVars}>
        <div className={styles.tabButtons}>
          {displayTabs.map((tab, index) => (
            <button
              key={index}
              type="button"
              className={`${styles.tabButton} ${activeTab === index ? styles.tabButtonActive : ""}`}
              onClick={() => setActiveTab(index)}
            >
              {resolveLocalizedText(tab.label, lang) || `${lang === "ar" ? "شريحة" : "Slide"} ${index + 1}`}
            </button>
          ))}
        </div>

        <div className={`${styles.showcaseImageWrapper} glassCard attractiveCard`}>
          {imageUrl ? (
            <div
              style={{ position: "relative", width: "100%", height: "100%", cursor: activeDesc && !activeHref ? "pointer" : undefined }}
              onClick={() => {
                if (activeDesc && !activeHref) {
                  setShowCaption((prev) => !prev);
                }
              }}
            >
              {activeHref ? (
                <Link href={activeHref} style={{ display: "block", width: "100%", height: "100%" }}>
                  <img
                    key={imageUrl}
                    src={imageUrl}
                    alt={resolveLocalizedText(currentTab.label, lang)}
                    className={styles.showcaseImage}
                    loading="lazy"
                  />
                </Link>
              ) : (
                <img
                  key={imageUrl}
                  src={imageUrl}
                  alt={resolveLocalizedText(currentTab.label, lang)}
                  className={styles.showcaseImage}
                  loading="lazy"
                />
              )}

              {activeDesc && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowCaption((prev) => !prev);
                  }}
                  aria-label={showCaption ? (lang === "ar" ? "إخفاء الوصف" : "Hide description") : (lang === "ar" ? "عرض الوصف" : "Show description")}
                  title={showCaption ? (lang === "ar" ? "إخفاء الوصف" : "Hide description") : (lang === "ar" ? "عرض الوصف" : "Show description")}
                  style={{
                    position: "absolute",
                    top: "0.85rem",
                    insetInlineEnd: "0.85rem",
                    background: "rgba(15, 23, 42, 0.45)",
                    backdropFilter: "blur(8px)",
                    color: "#fff",
                    border: "1px solid rgba(255,255,255,0.2)",
                    borderRadius: "999px",
                    padding: "0.35rem 0.75rem",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    zIndex: 3,
                  }}
                >
                  {showCaption ? (lang === "ar" ? "إخفاء الوصف" : "Hide") : (lang === "ar" ? "عرض الوصف" : "Info")}
                </button>
              )}

              {(activeDesc || activeHref) && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    position: "absolute",
                    bottom: 0,
                    insetInlineStart: 0,
                    insetInlineEnd: 0,
                    height: "auto",
                    maxHeight: "100%",
                    overflowY: "auto",
                    background:
                      "linear-gradient(to top, rgba(15, 23, 42, 0.88) 0%, rgba(15, 23, 42, 0.55) 60%, rgba(15, 23, 42, 0) 100%)",
                    backdropFilter: "blur(4px)",
                    padding: "clamp(2rem, 4vw, 3.5rem) 1.5rem 1.25rem",
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "space-between",
                    gap: "1rem",
                    flexWrap: "wrap",
                    color: "#fff",
                    zIndex: 2,
                    opacity: showCaption ? 1 : 0,
                    transform: showCaption ? "translateY(0)" : "translateY(12px)",
                    pointerEvents: showCaption ? "auto" : "none",
                    transition: "opacity 0.28s ease, transform 0.28s ease",
                  }}
                >
                  {activeDesc && (
                    <p
                      style={{
                        margin: 0,
                        flex: "1 1 260px",
                        fontSize: "clamp(1.05rem, 0.95rem + 0.5vw, 1.35rem)",
                        fontWeight: 600,
                        lineHeight: 1.6,
                        textShadow: "0 2px 8px rgba(0, 0, 0, 0.45)",
                        wordBreak: "break-word",
                      }}
                    >
                      {activeDesc}
                    </p>
                  )}
                  {activeHref && (
                    <Link href={activeHref} className="glowButton" style={{ padding: "0.55rem 1.2rem", fontSize: "0.95rem" }}>
                      {activeBtnText ||
                        (currentTab.targetType === "product"
                          ? lang === "ar"
                            ? "🛍️ تصفح المنتج"
                            : "🛍️ View Product"
                          : lang === "ar"
                          ? "📖 اقرأ الدليل الشامل"
                          : "📖 Read Guide")}
                    </Link>
                  )}
                </div>
              )}

              {isSlider && displayTabs.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous slide"
                    style={{
                      position: "absolute",
                      top: "50%",
                      insetInlineStart: "1rem",
                      transform: "translateY(-50%)",
                      background: "rgba(0,0,0,0.5)",
                      color: "#fff",
                      border: "none",
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      cursor: "pointer",
                      fontSize: "1.2rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backdropFilter: "blur(4px)",
                      zIndex: 3,
                    }}
                  >
                    {lang === "ar" ? "›" : "‹"}
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next slide"
                    style={{
                      position: "absolute",
                      top: "50%",
                      insetInlineEnd: "1rem",
                      transform: "translateY(-50%)",
                      background: "rgba(0,0,0,0.5)",
                      color: "#fff",
                      border: "none",
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      cursor: "pointer",
                      fontSize: "1.2rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backdropFilter: "blur(4px)",
                      zIndex: 3,
                    }}
                  >
                    {lang === "ar" ? "‹" : "›"}
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className={styles.showcasePlaceholder}>
              <span>🖼️</span>
              <p>{lang === "ar" ? "أضف رابط الصورة من لوحة التحكم" : "Add image URL from admin panel"}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
