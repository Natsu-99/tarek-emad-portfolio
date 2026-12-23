import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Experience } from "@/components/experience";
import "./globals.css";
import "./round3.css";
import "./round3-gate.css";
import "./round3-reading.css";
import "./round5.css";
import "./round6.css";
import "./round7.css";
import "./reading.css";
import "./level.css";
import "./studio.css";

const inter = localFont({ src: "../../fonts/inter-latin.woff2", variable: "--font-sans", weight: "100 900", display: "swap" });
export const metadata: Metadata = {
  title: { default: "TAREK EMAD — Design that sells.", template: "%s — TAREK EMAD" },
  description: "TAREK EMAD — AI creator, UI/UX designer and video editor from Cairo. Interfaces, brands and films that move people to act.",
  metadataBase: new URL("https://tarek-emad-portfolio.vercel.app"),
  openGraph: { title: "TAREK EMAD — Design that sells.", description: "AI CREATOR · UI/UX DESIGNER · VIDEO EDITOR / CAIRO", type: "website", locale: "en_US", siteName: "TAREK EMAD" },
  twitter: { card: "summary_large_image", title: "TAREK EMAD — Design that sells.", description: "AI CREATOR · UI/UX DESIGNER · VIDEO EDITOR / CAIRO" },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#050505", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={inter.variable} suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{ __html: 'try{if(sessionStorage.getItem("tarek:entered")==="1")document.documentElement.dataset.entered="true"}catch{}try{if(localStorage.getItem("tarek:entered")==="1")document.documentElement.dataset.entered="true"}catch{}' }} />
  </head><body><Experience>{children}</Experience></body></html>;
}
