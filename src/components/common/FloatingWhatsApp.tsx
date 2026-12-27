"use client";

import React, { useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { useUIStore } from "@/stores/useUIStore";
import clientConfig from "@/config/clientConfig.json";
import styles from "./FloatingWhatsApp.module.css";

function resolveWhatsappUrl(raw?: string): string {
  const value = raw?.trim() || "";
  if (!value) return "";
  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("//")
  ) {
    return value;
  }
  if (value.includes("wa.me") || value.includes("whatsapp.com")) {
    return `https://${value.replace(/^https?:\/\//, "")}`;
  }
  let cleanPhone = value.replace(/\D/g, "");
  if (cleanPhone.startsWith("01") && cleanPhone.length === 11) {
    cleanPhone = "2" + cleanPhone;
  } else if (cleanPhone.startsWith("05") && cleanPhone.length === 10) {
    cleanPhone = "966" + cleanPhone.slice(1);
  }
  return cleanPhone ? `https://wa.me/${cleanPhone}` : "";
}

export default function FloatingWhatsApp() {
  const { config, lang } = useApp();
  const showFloatingWhatsapp = useUIStore((s) => s.showFloatingWhatsapp);
  const setShowFloatingWhatsapp = useUIStore((s) => s.setShowFloatingWhatsapp);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("showFloatingWhatsapp");
      if (saved === "false") setShowFloatingWhatsapp(false);
    }
  }, [setShowFloatingWhatsapp]);

  if (config?.website?.showFloatingWhatsapp === false || !showFloatingWhatsapp) {
    return null;
  }

  const rawWhatsapp =
    config?.website?.floatingWhatsappNumber ||
    config?.website?.socialMedia?.whatsapp ||
    config?.website?.footer?.phone ||
    config?.socialMedia?.whatsapp ||
    (clientConfig as any)?.socialMedia?.whatsapp ||
    (clientConfig as any)?.footer?.phone ||
    "";

  const whatsappUrl = resolveWhatsappUrl(rawWhatsapp);
  if (!whatsappUrl) return null;

  const label = lang === "ar" ? "تواصل معنا عبر واتساب" : "Chat with us on WhatsApp";

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.floatingWhatsapp}
      aria-label={label}
      title={label}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.297-4.984-4.328-5.141-4.531-.141-.203-1.219-1.625-1.219-3.094 0-1.469.766-2.188 1.047-2.484.266-.297.594-.375.797-.375.203 0 .406 0 .578.016.188.016.438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.156-.313.313-.141.609.172.297.781 1.297 1.688 2.109 1.156 1.031 2.125 1.344 2.422 1.5.297.141.469.125.641-.078.172-.203.75-.875.953-1.172.203-.297.406-.25.688-.156.281.094 1.766.828 2.063.984.297.156.5.234.578.359.078.125.078.734-.172 1.438z" />
      </svg>
    </a>
  );
}
