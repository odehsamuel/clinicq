import Link from "next/link";
import Image from "next/image";
import { getActiveDentists } from "@/lib/dentists";
import FadeRiseSection from "@/components/FadeRiseSection";
import SampleTag from "@/components/SampleTag";

export const metadata = {
  title: "Our dentists | ClinicQ",
  description:
    "Meet our dentists at ClinicQ. Select a clinician for continuity of care, or book with the first available appointment.",
};

interface DentistPhoto {
  src?: string;
  alt?: string;
}

interface ResolvedService {
  slug: string;
  name: string;
}

interface DentistItem {
  slug: string;
  name: string;
  role?: string;
  qualifications?: string[];
  registration?: string;
  bio?: string;
  languages?: string[];
  servicesOffered?: string[];
  resolvedServices?: ResolvedService[];
  photo?: DentistPhoto;
  active: boolean;
  placeholderFields?: string[];
}

export default function DentistsPage() {
  const dentists: DentistItem[] = getActiveDentists();
  const hasDentists = dentists.length > 0;

  return (
    <div className="w-full bg-clinic-bg text-clinic-slate">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* 1. PAGE HEADER */}
        <FadeRiseSection initialVisible={true} className="pb-8 text-left">
          <div className="max-w-2xl space-y-3">
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-clinic-brand">
              Dentists
            </h1>
            <p className="text-base sm:text-lg text-clinic-slate/85 leading-relaxed">
              You can choose a dentist for your care, or book with whoever is available first.
            </p>
          </div>
        </FadeRiseSection>

        {/* 2. NEXT AVAILABLE */}
        <FadeRiseSection initialVisible={true} className="py-6 border-y border-clinic-gray/20 text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm sm:text-base text-clinic-slate/90 font-medium">
              No preference? Book with the first available dentist.
            </p>
            <div>
              <Link
                href="/book"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium bg-clinic-brand text-clinic-bg hover:bg-clinic-slate border border-clinic-brand rounded-xl shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-clinic-CTA focus-visible:outline-offset-2 text-center"
              >
                Book an appointment
              </Link>
            </div>
          </div>
        </FadeRiseSection>

        {/* 3. DENTIST LIST (Rendered only when getActiveDentists has items; empty state hides the list) */}
        {hasDentists && (
          <section aria-label="Dentists directory" className="divide-y divide-clinic-gray/20 text-left">
            {dentists.map((dentist) => {
              const hasPhotoSrc = Boolean(dentist.photo?.src);
              const photoAlt = dentist.photo?.alt || "Photo of the dentist to be added";
              const bioParagraphs = dentist.bio ? dentist.bio.split("\n\n") : [];
              const hasQualifications = Array.isArray(dentist.qualifications) && dentist.qualifications.length > 0;
              const hasLanguages = Array.isArray(dentist.languages) && dentist.languages.length > 0;
              const hasServices = Array.isArray(dentist.resolvedServices) && dentist.resolvedServices.length > 0;

              return (
                <article
                  key={dentist.slug}
                  className="py-10 sm:py-14 first:pt-8 last:pb-8"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
                    {/* Narrow Left Column: Photo (aspect ratio 4/5, 1px border, no shadow/overlay/filter; max-w-[200px] on mobile) */}
                    <div className="md:col-span-4 lg:col-span-3">
                      {hasPhotoSrc ? (
                        <div className="relative aspect-[4/5] w-full max-w-[200px] md:max-w-none border border-clinic-gray/25 bg-clinic-brand/[0.02] overflow-hidden">
                          <Image
                            src={dentist.photo!.src!}
                            alt={photoAlt}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 200px, 240px"
                          />
                        </div>
                      ) : (
                        <div
                          className="aspect-[4/5] w-full max-w-[200px] md:max-w-none border border-clinic-gray/25 bg-clinic-brand/[0.02] flex flex-col items-center justify-center p-4 text-center select-none"
                          role="img"
                          aria-label={photoAlt}
                        >
                          <span className="font-mono text-xs font-semibold tracking-wider text-clinic-gray uppercase">
                            ADD PHOTO
                          </span>
                          <SampleTag />
                        </div>
                      )}
                    </div>

                    {/* Wider Column: Dentist Details */}
                    <div className="md:col-span-8 lg:col-span-9 space-y-4">
                      {/* Name & Role */}
                      <div className="space-y-1">
                        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-clinic-brand tracking-tight">
                          {dentist.name}
                          {dentist.placeholderFields?.includes("name") && <SampleTag />}
                        </h2>

                        {dentist.role && (
                          <p className="text-sm sm:text-base font-medium text-clinic-slate/90">
                            {dentist.role}
                            {dentist.placeholderFields?.includes("role") && <SampleTag />}
                          </p>
                        )}
                      </div>

                      {/* Qualifications (semantic list, rendered only if present) */}
                      {hasQualifications && (
                        <div>
                          <ul
                            className="space-y-1 text-xs font-mono text-clinic-gray"
                            aria-label={`Qualifications for ${dentist.name}`}
                          >
                            {dentist.qualifications!.map((qualification, idx) => (
                              <li key={idx} className="leading-relaxed">
                                {qualification}
                                {dentist.placeholderFields?.includes("qualifications") && <SampleTag />}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Professional Registration note (rendered only if present) */}
                      {dentist.registration && (
                        <p className="text-xs font-mono text-clinic-gray">
                          {dentist.registration}
                          {dentist.placeholderFields?.includes("registration") && <SampleTag />}
                        </p>
                      )}

                      {/* Languages (one line "Speaks: ...", rendered only if present) */}
                      {hasLanguages && (
                        <p className="text-xs sm:text-sm text-clinic-slate/85">
                          <span className="text-clinic-gray font-medium">Speaks: </span>
                          <span>{dentist.languages!.join(", ")}</span>
                          {dentist.placeholderFields?.includes("languages") && <SampleTag />}
                        </p>
                      )}

                      {/* Bio (one or two short paragraphs, rendered only if present) */}
                      {bioParagraphs.length > 0 && (
                        <div className="text-sm sm:text-base text-clinic-slate/85 leading-relaxed space-y-2 pt-1 max-w-2xl">
                          {bioParagraphs.map((para, idx) => (
                            <p key={idx}>
                              {para}
                              {dentist.placeholderFields?.includes("bio") && <SampleTag />}
                            </p>
                          ))}
                        </div>
                      )}

                      {/* Services Provided (semantic list linking to /services, rendered only if present) */}
                      {hasServices && (
                        <div className="pt-1 text-xs sm:text-sm text-clinic-slate/85 flex flex-wrap items-baseline gap-1">
                          <span className="text-clinic-gray font-medium mr-1">Provides:</span>
                          <ul
                            className="inline-flex flex-wrap items-baseline gap-x-2 gap-y-1"
                            aria-label={`Services provided by ${dentist.name}`}
                          >
                            {dentist.resolvedServices!.map((service, idx) => (
                              <li key={service.slug} className="inline">
                                <Link
                                  href="/services"
                                  className="text-clinic-brand underline underline-offset-2 hover:text-clinic-CTA transition-colors focus-visible:outline-2 focus-visible:outline-clinic-CTA focus-visible:outline-offset-2"
                                >
                                  {service.name}
                                </Link>
                                {idx < dentist.resolvedServices!.length - 1 && (
                                  <span aria-hidden="true" className="text-clinic-gray">
                                    ,
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                          {dentist.placeholderFields?.includes("servicesOffered") && <SampleTag />}
                        </div>
                      )}

                      {/* Direct Booking Link with Dentist Name */}
                      <div className="pt-2">
                        <Link
                          href={`/book?dentist=${encodeURIComponent(dentist.slug)}`}
                          className="min-h-[44px] inline-flex items-center text-sm font-medium text-clinic-brand hover:text-clinic-CTA transition-colors focus-visible:outline-2 focus-visible:outline-clinic-CTA focus-visible:outline-offset-2 group"
                        >
                          <span>Book with {dentist.name}</span>
                          <span
                            aria-hidden="true"
                            className="ml-1.5 group-hover:translate-x-0.5 transition-transform"
                          >
                            &rarr;
                          </span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* 4. NOT SURE WHO TO SEE */}
        <FadeRiseSection className="pt-16 sm:pt-20 border-t border-clinic-gray/20 text-left">
          <div className="max-w-2xl space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-clinic-brand tracking-tight">
              Not sure who to see?
            </h2>
            <p className="text-sm sm:text-base text-clinic-slate/85 leading-relaxed">
              Choose any available dentist for your visit, or contact the clinic and we will help you find the right appointment.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <Link
                href="/book"
                className="min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium bg-clinic-brand text-clinic-bg hover:bg-clinic-slate border border-clinic-brand rounded-xl shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-clinic-CTA focus-visible:outline-offset-2 text-center"
              >
                Book an appointment
              </Link>
              <Link
                href="/contact"
                className="min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium text-clinic-slate hover:text-clinic-brand border border-clinic-gray/30 hover:border-clinic-brand rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-clinic-CTA focus-visible:outline-offset-2 text-center"
              >
                Contact the clinic
              </Link>
            </div>
          </div>
        </FadeRiseSection>

        {/* 5. CLOSING "BOOK AN APPOINTMENT" BAND */}
        <FadeRiseSection className="pt-16 sm:pt-20 pb-10 sm:pb-12 border-t border-clinic-gray/20 text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-semibold text-clinic-brand tracking-tight">
                Book an appointment
              </h2>
              <p className="text-sm text-clinic-gray max-w-lg">
                Review available appointment times and book your visit online.
              </p>
            </div>
            <div className="flex items-center">
              <Link
                href="/book"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium bg-clinic-brand text-clinic-bg hover:bg-clinic-slate border border-clinic-brand rounded-xl shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-clinic-CTA focus-visible:outline-offset-2 text-center"
              >
                Book an appointment
              </Link>
            </div>
          </div>
        </FadeRiseSection>
      </div>
    </div>
  );
}
