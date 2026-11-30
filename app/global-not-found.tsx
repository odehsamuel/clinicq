import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NotFoundView from "@/components/NotFoundView";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Page not found | ClinicQ",
  description:
    "The page you requested could not be found. Return to ClinicQ Dental Studio to view services, dentists, or book an appointment.",
};

export default function GlobalNotFound() {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body
        className="min-h-full flex flex-col bg-clinic-bg text-clinic-slate font-sans antialiased"
        suppressHydrationWarning
      >
        <Header />
        <main id="main-content" className="flex-1 flex items-center focus:outline-none">
          <NotFoundView />
        </main>
        <Footer />
      </body>
    </html>
  );
}
