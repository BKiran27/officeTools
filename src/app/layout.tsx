import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE_CONFIG } from "@/lib/site";
import { withBasePath } from "@/lib/asset-path";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { WorkspaceProvider } from "@/components/providers/workspace-provider";
import { Navbar } from "@/components/navbar";
import { AppSidebar } from "@/components/app-sidebar";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { Footer } from "@/components/footer";
import { PwaRegister } from "@/components/pwa-register";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: "officeTools — Free Browser Office & Productivity Tools",
    template: "%s — officeTools",
  },
  description: SITE_CONFIG.description,
  manifest: withBasePath("/manifest.webmanifest"),
  applicationName: SITE_CONFIG.name,
  keywords: [
    "office tools",
    "pdf merge",
    "pdf split",
    "image compressor",
    "json formatter",
    "csv to json",
    "qr code generator",
    "privacy tools",
    "client-side tools",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_CONFIG.name,
    title: "officeTools — Office tools that respect your privacy",
    description: SITE_CONFIG.description,
    url: SITE_CONFIG.url,
    images: [{ url: withBasePath("/og-default.svg"), width: 1200, height: 630, alt: "officeTools" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "officeTools — Office tools that respect your privacy",
    description: SITE_CONFIG.description,
  },
  icons: {
    icon: withBasePath("/icons/icon.svg"),
    apple: withBasePath("/icons/icon.svg"),
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0f766e" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('officetools:theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark) || (stored === 'system' && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col bg-[var(--bg-page)] text-[var(--text-primary)] antialiased">
        <ThemeProvider>
          <ToastProvider>
            <WorkspaceProvider>
              <PwaRegister />
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-teal-700 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
              >
                Skip to content
              </a>
              <Navbar />
              <div className="flex flex-1 min-w-0">
                <AppSidebar />
                <div className="flex min-w-0 flex-1 flex-col pb-16 lg:pb-0">
                  <div id="main-content" className="flex-1 min-w-0">
                    {children}
                  </div>
                  <Footer />
                </div>
              </div>
              <MobileBottomNav />
            </WorkspaceProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
