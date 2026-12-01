import React from "react";
import Link from "next/link";
import { CheckCircle2, Phone } from "lucide-react";
import { clinicData } from "@/content/clinic";

interface PatientAuthShellProps {
  eyebrow: string;
  title: string;
  description: string;
  highlights: string[];
  children: React.ReactNode;
}

export default function PatientAuthShell({
  eyebrow,
  title,
  description,
  highlights,
  children,
}: PatientAuthShellProps) {
  return (
    <section className="w-full bg-clinic-bg text-clinic-slate py-12 sm:py-16 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Calm editorial context */}
          <div className="lg:col-span-5 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-clinic-gray">
              <span
                className="w-2 h-2 rounded-full bg-clinic-CTA"
                aria-hidden="true"
              />
              <span>{eyebrow}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-clinic-brand leading-[1.15]">
              {title}
            </h1>

            <p className="text-sm sm:text-base text-clinic-slate/85 leading-relaxed max-w-md mx-auto lg:mx-0">
              {description}
            </p>

            <ul className="pt-2 space-y-2.5 text-left max-w-md mx-auto lg:mx-0">
              {highlights.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-clinic-slate/85"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-clinic-gray/20 space-y-3 text-xs text-clinic-gray max-w-md mx-auto lg:mx-0">
              <p className="leading-relaxed">
                Booking your first visit?{" "}
                <Link
                  href="/book"
                  className="font-medium text-clinic-brand hover:text-clinic-CTA underline underline-offset-4 decoration-clinic-gray/40 transition-colors"
                >
                  Reserve a slot without an account &rarr;
                </Link>
              </p>
              <div className="flex items-center justify-center lg:justify-start gap-2 text-clinic-slate/80">
                <Phone className="w-3.5 h-3.5 text-clinic-brand shrink-0" />
                <span>
                  Reception desk:{" "}
                  <a
                    href={`tel:${clinicData.phone}`}
                    className="font-mono font-medium text-clinic-brand hover:text-clinic-CTA underline underline-offset-2"
                  >
                    {clinicData.phone}
                  </a>
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Form Card */}
          <div className="lg:col-span-7">
            <div className="bg-white/90 border border-clinic-gray/20 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm">
              {children}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
