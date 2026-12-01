"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Sparkles } from "lucide-react";
import FadeRiseSection from "@/components/FadeRiseSection";

interface ServiceItem {
  id: string;
  name: string;
  category: string;
  description: string;
  duration: string;
  idealFor: string;
  popular?: boolean;
}

interface ServicesSectionProps {
  services: ServiceItem[];
  defaultCount?: number;
}

export default function ServicesSection({
  services,
  defaultCount = 6,
}: ServicesSectionProps) {
  const [showAll, setShowAll] = useState(false);

  const hasExtra = services.length > defaultCount;
  const visibleServices = showAll ? services : services.slice(0, defaultCount);

  return (
    <FadeRiseSection
      id="services"
      className="w-full py-16 sm:py-20 border-b border-clinic-gray/20 bg-clinic-bg"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-center sm:text-left">
          <div className="space-y-2">
            <span className="font-mono text-xs uppercase tracking-wider text-clinic-gray block">
              Clinical Care
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-clinic-brand tracking-tight">
              Dental treatments &amp; services
            </h2>
            <p className="text-sm text-clinic-gray max-w-xl mx-auto sm:mx-0">
              Preventive health, advanced restorative care, and modern aesthetics.
            </p>
          </div>
        </div>

        {/* Treatment catalog grid with rounded cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleServices.map((service) => (
            <div
              key={service.id}
              className="rounded-2xl border border-clinic-gray/20 bg-white/80 p-6 space-y-4 hover:border-clinic-brand/40 transition-all hover:shadow-md flex flex-col justify-between shadow-xs text-left"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-clinic-gray">
                    {service.category}
                  </span>
                  <span className="font-mono text-xs font-medium text-clinic-brand bg-clinic-brand/5 border border-clinic-brand/15 px-2.5 py-0.5 rounded-full shrink-0">
                    {service.duration}
                  </span>
                </div>

                <h3 className="font-sans text-base font-semibold text-clinic-brand">
                  {service.name}
                </h3>

                <p className="text-sm text-clinic-gray leading-relaxed">
                  {service.description}
                </p>
              </div>

              <div className="pt-3 border-t border-clinic-gray/15 flex items-center justify-between text-xs">
                <span className="text-clinic-slate/75 italic line-clamp-1 pr-2">
                  {service.idealFor}
                </span>
                <Link
                  href={`/book?service=${encodeURIComponent(service.name)}`}
                  className="font-medium text-clinic-brand hover:text-clinic-CTA inline-flex items-center gap-1 shrink-0 focus-visible:outline-2 focus-visible:outline-clinic-CTA"
                >
                  <span>Book</span>
                  <span>&rarr;</span>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {hasExtra && (
          <div className="flex justify-center sm:justify-end pt-1">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              aria-expanded={showAll}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-clinic-brand bg-white/80 hover:bg-white border border-clinic-gray/25 hover:border-clinic-brand/40 rounded-xl shadow-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-clinic-CTA focus-visible:outline-offset-2"
            >
              <span>
                {showAll
                  ? "Show fewer treatments"
                  : "View all treatments"}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-clinic-CTA transition-transform duration-200 ${
                  showAll ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        )}

        {/* Featured Aesthetic Care Highlight with Real Smile Photo */}
        <div className="mt-8 rounded-3xl border border-clinic-gray/20 bg-white/85 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center shadow-sm">
          <div className="md:col-span-4 relative aspect-[4/5] overflow-hidden rounded-2xl border border-clinic-gray/20 bg-clinic-bg shadow-xs mx-auto w-full max-w-sm md:max-w-none">
            <Image
              src="/lady.jpg"
              alt="Patient with a bright, healthy, natural smile after dental treatment"
              fill
              className="object-cover object-top hover:scale-[1.03] transition-transform duration-500 rounded-2xl"
              sizes="(max-width: 768px) 100vw, 30vw"
            />
          </div>
          <div className="md:col-span-8 space-y-4 text-center md:text-left">
            <div className="flex justify-center md:justify-start">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-clinic-brand bg-clinic-brand/5 px-3 py-1 rounded-full border border-clinic-brand/10">
                <Sparkles className="w-3.5 h-3.5 text-clinic-CTA" />
                <span>Cosmetic Studio &amp; Brightening</span>
              </div>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-clinic-brand leading-snug">
              Natural smile transformations that celebrate your individual character.
            </h3>
            <p className="text-sm text-clinic-slate/85 leading-relaxed max-w-2xl mx-auto md:mx-0">
              We reject artificial, overly bleached teeth. Our aesthetic
              focus centers on biomimetic resin composite artistry,
              custom Enlighten® in-chair shade enhancement, and clear aligner
              orthodontics — always prioritizing natural enamel integrity and
              long-term gum health.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-4 items-center justify-center md:justify-start">
              <Link
                href="/book?service=Enlighten%C2%AE%20In-Studio%20Whitening"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-5 py-2 text-sm font-medium bg-clinic-brand text-clinic-bg hover:bg-clinic-slate border border-clinic-brand rounded-xl shadow-xs transition-colors"
              >
                Book a Smile Assessment &rarr;
              </Link>
              <span className="text-xs font-mono text-clinic-gray">
                Includes digital 3D shade simulation
              </span>
            </div>
          </div>
        </div>
      </div>
    </FadeRiseSection>
  );
}
