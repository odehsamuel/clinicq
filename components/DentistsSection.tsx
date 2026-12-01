"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import FadeRiseSection from "@/components/FadeRiseSection";

interface DentistItem {
  id: string;
  name: string;
  credentials: string;
  role: string;
  specialty: string;
  experience: string;
  availability: string;
  image?: string;
}

interface DentistsSectionProps {
  title: string;
  text: string;
  list: DentistItem[];
  defaultCount?: number;
}

function getInitials(name: string): string {
  const cleaned = name.replace(/^Dr\.\s+/i, "").trim();
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getFirstName(name: string): string {
  const cleaned = name.replace(/^Dr\.\s+/i, "").trim();
  return cleaned.split(/\s+/)[0] || name;
}

export default function DentistsSection({
  title,
  text,
  list,
  defaultCount = 3,
}: DentistsSectionProps) {
  const [showAll, setShowAll] = useState(false);

  const hasExtra = list.length > defaultCount;
  const visibleDentists = showAll ? list : list.slice(0, defaultCount);

  return (
    <FadeRiseSection
      id="dentists"
      className="w-full py-16 sm:py-20 border-b border-clinic-gray/20 bg-clinic-bg"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-center sm:text-left">
          <div className="space-y-2 max-w-xl mx-auto sm:mx-0">
            <span className="font-mono text-xs uppercase tracking-wider text-clinic-gray block">
              Practitioners
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-clinic-brand tracking-tight">
              {title}
            </h2>
            <p className="text-sm text-clinic-gray leading-relaxed">{text}</p>
          </div>
        </div>

        {/* Clinician Profile Cards with Friendly Rounded Aesthetic */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleDentists.map((dentist) => (
            <div
              key={dentist.id}
              className="rounded-3xl border border-clinic-gray/20 bg-white/85 flex flex-col justify-between hover:border-clinic-brand/40 transition-all hover:shadow-lg overflow-hidden group shadow-sm text-left"
            >
              <div>
                {/* Doctor Portrait Image or Editorial Monogram */}
                <div className="relative aspect-square w-full overflow-hidden bg-clinic-brand/5 border-b border-clinic-gray/15 rounded-t-3xl">
                  {dentist.image ? (
                    <Image
                      src={dentist.image}
                      alt={`Portrait of ${dentist.name}, ${dentist.role}`}
                      fill
                      className="object-cover object-top group-hover:scale-[1.03] transition-transform duration-500 rounded-t-3xl"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-clinic-brand/[0.04] to-clinic-brand/[0.09] group-hover:scale-[1.02] transition-transform duration-500">
                      <span className="font-serif text-4xl font-semibold text-clinic-brand/70 tracking-tight">
                        {getInitials(dentist.name)}
                      </span>
                      <span className="mt-2 font-mono text-[10px] uppercase tracking-widest text-clinic-gray">
                        ClinicQ Practitioner
                      </span>
                    </div>
                  )}
                  <div className="absolute top-3.5 right-3.5 bg-clinic-bg/95 backdrop-blur-sm border border-clinic-brand/15 px-3 py-1 rounded-full font-mono text-[11px] text-clinic-brand font-medium shadow-xs">
                    {dentist.availability}
                  </div>
                </div>

                {/* Doctor Details */}
                <div className="p-6 space-y-3">
                  <div>
                    <h3 className="font-sans text-lg font-semibold text-clinic-brand leading-tight">
                      {dentist.name}
                    </h3>
                    <p className="font-mono text-[11px] text-clinic-CTA font-medium mt-0.5">
                      {dentist.credentials}
                    </p>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <p className="font-semibold text-clinic-slate">
                      {dentist.role}
                    </p>
                    <p className="text-clinic-gray leading-relaxed">
                      {dentist.specialty}
                    </p>
                    <span className="inline-block text-[11px] font-mono text-clinic-slate/75 pt-1">
                      {dentist.experience}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <Link
                  href={`/book?dentist=${encodeURIComponent(dentist.name)}`}
                  className="w-full min-h-[42px] inline-flex items-center justify-center text-xs font-medium bg-clinic-brand/5 hover:bg-clinic-brand hover:text-clinic-bg text-clinic-brand border border-clinic-brand/20 rounded-xl transition-colors"
                >
                  Schedule visit with {getFirstName(dentist.name)} &rarr;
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
                  ? "Show fewer clinicians"
                  : "Meet all clinicians"}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-clinic-CTA transition-transform duration-200 ${
                  showAll ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        )}
      </div>
    </FadeRiseSection>
  );
}
