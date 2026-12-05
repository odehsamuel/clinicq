import type { Metadata } from "next";
import { servicesData } from "@/content/services";
import { homeContent } from "@/content/home";
import { getDb } from "@/lib/db";
import BookingFlow from "@/components/BookingFlow";

export const metadata: Metadata = {
  title: "Book an appointment | ClinicQ",
  description:
    "Select your dental treatment, preferred clinician, and live appointment slot at ClinicQ Dental Studio.",
};

interface BookPageProps {
  searchParams: Promise<{
    service?: string;
    dentist?: string;
    date?: string;
    slot?: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function BookingPage({ searchParams }: BookPageProps) {
  const params = await searchParams;
  const db = getDb();
  const rawSlots = db
    .prepare(
      `SELECT dentist, date, time FROM appointments WHERE status != 'Cancelled'`
    )
    .all() as Array<{ dentist: string; date: string; time: string }>;
  const takenSlots = rawSlots.map((row) => ({ ...row }));

  return (
    <section className="w-full bg-clinic-bg text-clinic-slate py-10 sm:py-14 lg:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-clinic-gray">
            <span
              className="w-2 h-2 rounded-full bg-clinic-CTA"
              aria-hidden="true"
            />
            <span>Online Scheduling</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-clinic-brand">
            Book an appointment
          </h1>
          <p className="text-sm sm:text-base text-clinic-slate/85 leading-relaxed">
            Choose your treatment, clinician, and a live slot below. No account
            is required—your patient profile is created automatically when you
            confirm.
          </p>
        </div>

        <BookingFlow
          services={servicesData.services}
          dentists={homeContent.dentists.list}
          initialTakenSlots={takenSlots}
          initialService={params.service}
          initialDentist={params.dentist}
          initialDate={params.date}
          initialSlot={params.slot}
        />
      </div>
    </section>
  );
}
