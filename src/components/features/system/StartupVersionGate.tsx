"use client";

import React, { useEffect, useState, ReactNode } from "react";
import { systemService, getLocalBuildIndex } from "@/services/system.service";
import { useUIStore } from "@/stores/useUIStore";

interface UpdateGateState {
  blocked: boolean;
  localBuildIndex: number;
  frontendMinIndex: number | null;
}

/**
 * Startup Gate that verifies `localBuildIndex >= frontendMinIndex`
 * against `GET /api/v1/system/info` on application mount.
 * When `localBuildIndex < frontendMinIndex`, blocks rendering of the site
 * and displays a mandatory update prompt with cache clearing and reload.
 */
export default function StartupVersionGate({ children }: { children: ReactNode }) {
  const lang = useUIStore((s) => s.lang);
  const [reloading, setReloading] = useState(false);
  const [gateState, setGateState] = useState<UpdateGateState>(() => ({
    blocked: false,
    localBuildIndex: getLocalBuildIndex(),
    frontendMinIndex: null,
  }));

  useEffect(() => {
    let active = true;

    async function verifyBuildVersion() {
      const info = await systemService.getSystemInfo();
      if (!active || !info) return;

      const minIndexRaw = info.frontendMinIndex;
      const minIndex = Number(minIndexRaw);
      const localIndex = getLocalBuildIndex();

      if (
        minIndexRaw != null &&
        Number.isFinite(minIndex) &&
        localIndex < minIndex
      ) {
        setGateState({
          blocked: true,
          localBuildIndex: localIndex,
          frontendMinIndex: minIndex,
        });
      }
    }

    verifyBuildVersion();

    return () => {
      active = false;
    };
  }, []);

  const handleForceReload = async () => {
    setReloading(true);
    try {
      if (typeof window !== "undefined") {
        if ("caches" in window) {
          const cacheNames = await window.caches.keys();
          await Promise.all(cacheNames.map((name) => window.caches.delete(name)));
        }
        if ("serviceWorker" in navigator) {
          const registrations = await navigator.serviceWorker.getRegistrations();
          await Promise.all(registrations.map((reg) => reg.unregister()));
        }
      }
    } catch (err) {
      console.warn("Cache clear warning:", err);
    } finally {
      window.location.reload();
    }
  };

  if (gateState.blocked) {
    const isAr = lang !== "en";
    return (
      <div
        dir={isAr ? "rtl" : "ltr"}
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1.5rem",
          background: "var(--bg, #0f172a)",
          color: "var(--fg, #f8fafc)",
          fontFamily: "var(--font-sans, Cairo, system-ui, sans-serif)",
        }}
      >
        <div
          style={{
            maxWidth: "460px",
            width: "100%",
            padding: "2.25rem 1.75rem",
            borderRadius: "20px",
            background: "var(--surface, rgba(30, 41, 59, 0.9))",
            border: "1px solid var(--border, rgba(255, 255, 255, 0.12))",
            boxShadow: "0 24px 48px rgba(0, 0, 0, 0.25)",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "1rem",
          }}
        >
          <div
            style={{
              width: "68px",
              height: "68px",
              borderRadius: "50%",
              background: "color-mix(in srgb, var(--primary, #d4af37) 15%, transparent)",
              color: "var(--primary, #d4af37)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "2rem",
            }}
          >
            🚀
          </div>

          <h1 style={{ margin: 0, fontSize: "1.45rem", fontWeight: 800 }}>
            {isAr ? "يتوفر تحديث إجباري جديد" : "Mandatory Update Required"}
          </h1>

          <p
            style={{
              margin: 0,
              fontSize: "0.95rem",
              lineHeight: 1.7,
              opacity: 0.85,
            }}
          >
            {isAr
              ? "النسخة الحالية من الموقع لم تعد مدعومة. يرجى تحديث الصفحة لمسح الذاكرة المؤقتة وتحميل أحدث إصدار للمتابعة."
              : "This version of the website is no longer supported. Please refresh to clear cache and load the latest release."}
          </p>

          <div
            style={{
              fontSize: "0.8rem",
              opacity: 0.65,
              padding: "0.35rem 0.85rem",
              borderRadius: "999px",
              background: "color-mix(in srgb, var(--fg, #fff) 6%, transparent)",
            }}
          >
            {isAr
              ? `الإصدار الحالي: ${gateState.localBuildIndex} • الحد الأدنى المطلوب: ${gateState.frontendMinIndex}`
              : `Current Build: ${gateState.localBuildIndex} • Minimum Required: ${gateState.frontendMinIndex}`}
          </div>

          <button
            type="button"
            onClick={handleForceReload}
            disabled={reloading}
            className="glowButton"
            style={{
              width: "100%",
              justifyContent: "center",
              marginTop: "0.5rem",
              padding: "0.9rem 1.25rem",
              fontSize: "1rem",
              cursor: reloading ? "wait" : "pointer",
            }}
          >
            {reloading
              ? isAr
                ? "⏳ جاري مسح الكاش وإعادة التحميل..."
                : "⏳ Clearing cache & reloading..."
              : isAr
              ? "🔄 تحديث الموقع الآن"
              : "🔄 Update Website Now"}
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
