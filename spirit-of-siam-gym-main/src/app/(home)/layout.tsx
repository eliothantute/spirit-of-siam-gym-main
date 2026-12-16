import type { Metadata } from "next";
import Script from "next/script";
import "./home.css";

// Root layout for the homepage only. It deliberately does NOT load Tailwind:
// the homepage keeps its original hand-written CSS so it renders exactly as
// the old index.html did. The shop has its own root layout in (shop)/.

const TITLE = "Spirit Of Siam Muay Thai Gym – Chiang Mai";
const DESCRIPTION =
  "Muay Thai gym in Chiang Mai, Thailand. Train with Marco Merlo, 17+ years in Thailand and 70+ stadium fights. Classes for beginners and professionals.";

export const metadata: Metadata = {
  metadataBase: new URL("https://spiritofsiamgym.com"),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/images/icon-192.png", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    url: "https://spiritofsiamgym.com/",
    title: TITLE,
    description: DESCRIPTION,
    images: ["https://res.cloudinary.com/dvd1icpwr/image/upload/v1785313106/logo_NEW_ekkgxg.png"],
  },
};

export default function HomeRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=Barlow:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Barlow+Condensed:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-PK0TD7K5FW" strategy="afterInteractive" />
        <Script id="gtag-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-PK0TD7K5FW');`}
        </Script>
      </body>
    </html>
  );
}
