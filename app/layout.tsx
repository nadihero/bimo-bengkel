import type { Metadata, Viewport } from "next";
import PwaInstallPrompt from "@/components/PwaInstallPrompt";
import "./globals.css";

export const metadata: Metadata = {
  title: "GIBRAN MOTOR",
  description: "Aplikasi manajemen bengkel motor - Service & Penjualan",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Gibran Motor",
  },
  icons: {
    icon: "/icons/g2.ico",
    apple: "/icons/g2-192.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#FF6600",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="light" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/icons/g2-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var theme = localStorage.getItem('theme');
                if (theme === 'dark') {
                  document.documentElement.classList.remove('light');
                }
              })();

              window.addEventListener('beforeinstallprompt', function(event) {
                event.preventDefault();
                window.__g2PwaInstallPrompt = event;
                window.dispatchEvent(new Event('g2-pwa-install-prompt'));
              });
              
              // Register Service Worker
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(function(registration) {
                    console.log('SW registered:', registration.scope);
                  }).catch(function(err) {
                    console.log('SW registration failed:', err);
                  });
                });
              }
            `,
          }}
        />
      </head>
      <body className="antialiased">
        <PwaInstallPrompt />
        <main className="min-h-dvh pb-safe">{children}</main>
      </body>
    </html>
  );
}
