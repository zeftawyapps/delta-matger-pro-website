import "./globals.css";
import { AppContextProvider } from "@/context/AppContext";
import StartupVersionGate from "@/components/features/system/StartupVersionGate";
import { DEFAULT_DESIGN_LANGUAGE } from "@/utils/theme";
import FloatingWhatsApp from "@/components/common/FloatingWhatsApp";
import { ReactNode } from "react";
import type { Viewport } from "next";
import clientConfig from "@/config/clientConfig.json";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata = {
  title: clientConfig.appTitle || "MatgerPro - Multi-template Hub",
  description: (clientConfig as any)?.appDescription || (clientConfig as any)?.seo?.appDescription || "Next.js templates for premium Blogs and e-commerce Stores with interactive translations and native dark mode.",
  keywords: (clientConfig as any)?.keywords || (clientConfig as any)?.seo?.keywords || "متجر, تسوق, إلكتروني",
  icons: {
    icon: (clientConfig as any)?.logoUrl || "/favicon.ico",
    shortcut: (clientConfig as any)?.logoUrl || "/favicon.ico",
    apple: (clientConfig as any)?.logoUrl || "/favicon.ico",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const themeColor = (clientConfig as any)?.themeColor || (clientConfig as any)?.seo?.themeColor || "#D4AF37";

  return (
    <AppContextProvider>
      <html lang="ar" dir="rtl" data-theme="light" data-design={DEFAULT_DESIGN_LANGUAGE} data-scroll-behavior="smooth" suppressHydrationWarning>
        <head>
          <meta name="color-scheme" content="light dark" />
          <meta name="theme-color" content={themeColor} />
          <style id="dynamic-theme-vars" />
          {/* Prevent Flash of Unstyled Content (FOUC) & LTR/RTL layout shift */}
          <script
            dangerouslySetInnerHTML={{
              __html: `
                (function() {
                  try {
                    var savedTheme = localStorage.getItem('theme');
                    var savedLang = localStorage.getItem('lang') || 'ar';
                    var savedDesign = localStorage.getItem('designLanguage') || '${DEFAULT_DESIGN_LANGUAGE}';
                    
                    document.documentElement.setAttribute('data-design', savedDesign);

                    // Apply theme immediately (default to light unless user explicitly chose dark)
                    if (savedTheme === 'dark' || savedTheme === 'light') {
                      document.documentElement.setAttribute('data-theme', savedTheme);
                      var meta = document.querySelector('meta[name="color-scheme"]');
                      if (meta) meta.content = savedTheme;
                    } else {
                      document.documentElement.setAttribute('data-theme', 'light');
                    }

                    // Apply lang & dir immediately
                    document.documentElement.setAttribute('lang', savedLang);
                    document.documentElement.setAttribute('dir', savedLang === 'ar' ? 'rtl' : 'ltr');
                  } catch (e) {}
                })();
              `,
            }}
          />
        </head>
        <body suppressHydrationWarning>
          <StartupVersionGate>
            {children}
            <FloatingWhatsApp />
          </StartupVersionGate>
        </body>
      </html>
    </AppContextProvider>
  );
}
