import Link from "next/link";
import { ArrowRight, Calendar, Stethoscope, Users, Phone } from "lucide-react";
import { clinicData } from "@/content/clinic";

const helpfulRoutes = [
  {
    title: "Treatments & Services",
    description: "Preventive check-ups, hygiene, and restorative care.",
    href: "/#services",
    icon: Stethoscope,
  },
  {
    title: "Our Dentists",
    description: "Meet our clinicians and their areas of focus.",
    href: "/#dentists",
    icon: Users,
  },
  {
    title: "Book an Appointment",
    description: "View real-time availability and reserve a slot.",
    href: "/book",
    icon: Calendar,
  },
];

export default function NotFoundView() {
  return (
    <section className="w-full bg-clinic-bg text-clinic-slate py-14 sm:py-20 lg:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Calm editorial message & primary actions */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2.5 text-xs font-mono uppercase tracking-wider text-clinic-gray">
              <span className="w-2 h-2 rounded-full bg-clinic-CTA" aria-hidden="true" />
              <span>404 · Page not found</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-clinic-brand leading-[1.14]">
              This page isn&apos;t on our schedule.
            </h1>

            <p className="text-base sm:text-lg text-clinic-slate/85 max-w-xl leading-relaxed">
              The link you followed may have moved or contains a small typo.
              Nothing is wrong on your end—you can head back to the homepage or
              jump straight to the clinic pages below.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <Link
                href="/"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold bg-clinic-brand text-clinic-bg hover:bg-clinic-slate border border-clinic-brand rounded-xl shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-clinic-CTA focus-visible:outline-offset-2"
              >
                <span>Return to homepage</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/book"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold bg-clinic-CTA text-white hover:bg-[#e85b3c] border border-clinic-CTA rounded-xl shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-clinic-CTA focus-visible:outline-offset-2"
              >
                <span>Book an appointment</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Quiet, practical directory card */}
          <div className="lg:col-span-5">
            <div className="bg-white/85 border border-clinic-gray/20 rounded-2xl p-6 sm:p-7 shadow-xs space-y-5">
              <div className="border-b border-clinic-gray/15 pb-3">
                <p className="font-mono text-xs uppercase tracking-wider text-clinic-gray">
                  Where to next
                </p>
              </div>

              <ul className="divide-y divide-clinic-gray/15">
                {helpfulRoutes.map((route) => {
                  const Icon = route.icon;
                  return (
                    <li key={route.href} className="py-3.5 first:pt-1 last:pb-1">
                      <Link
                        href={route.href}
                        className="group flex items-start justify-between gap-4 rounded-lg focus-visible:outline-2 focus-visible:outline-clinic-CTA focus-visible:outline-offset-2"
                      >
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 p-2 rounded-lg bg-clinic-brand/5 text-clinic-brand group-hover:bg-clinic-CTA/10 group-hover:text-clinic-CTA transition-colors">
                            <Icon className="w-4 h-4" />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-clinic-brand group-hover:text-clinic-CTA transition-colors">
                              {route.title}
                            </p>
                            <p className="text-xs text-clinic-gray leading-relaxed mt-0.5">
                              {route.description}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-clinic-gray/60 group-hover:text-clinic-CTA group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="pt-4 border-t border-clinic-gray/15 flex items-center gap-3 text-xs text-clinic-slate/80">
                <Phone className="w-4 h-4 text-clinic-brand shrink-0" />
                <p>
                  Need reception? Call{" "}
                  <a
                    href={`tel:${clinicData.phone}`}
                    className="font-mono font-medium text-clinic-brand hover:text-clinic-CTA underline underline-offset-2 transition-colors"
                  >
                    {clinicData.phone}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
