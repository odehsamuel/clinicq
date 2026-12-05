"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  CheckCircle2,
  User,
  MapPin,
  Download,
  ArrowRight,
  AlertCircle,
  Mail,
  MessageSquare,
  ClipboardList,
} from "lucide-react";
import { clinicData } from "@/content/clinic";

interface ServiceOption {
  id: string;
  name: string;
  category: string;
  duration: string;
  idealFor: string;
}

interface DentistOption {
  id: string;
  name: string;
  role: string;
  availability: string;
}

interface TakenSlot {
  dentist: string;
  date: string;
  time: string;
}

interface BookingFlowProps {
  services: ServiceOption[];
  dentists: DentistOption[];
  initialTakenSlots: TakenSlot[];
  initialService?: string;
  initialDentist?: string;
  initialDate?: string;
  initialSlot?: string;
}

const availableDates = [
  { id: "thu-12-dec", day: "Thu", num: "12 Dec", label: "Thursday, 12 December" },
  { id: "fri-13-dec", day: "Fri", num: "13 Dec", label: "Friday, 13 December" },
  { id: "sat-14-dec", day: "Sat", num: "14 Dec", label: "Saturday, 14 December" },
  { id: "mon-16-dec", day: "Mon", num: "16 Dec", label: "Monday, 16 December" },
  { id: "tue-17-dec", day: "Tue", num: "17 Dec", label: "Tuesday, 17 December" },
  { id: "wed-18-dec", day: "Wed", num: "18 Dec", label: "Wednesday, 18 December" },
];

const morningSlots = ["09:00", "09:45", "10:30", "11:15"];
const afternoonSlots = ["14:00", "14:45", "15:30", "16:15"];

const inputClassName =
  "w-full min-h-[44px] px-3.5 py-2.5 text-sm text-clinic-slate bg-white border border-clinic-gray/30 rounded-xl placeholder:text-clinic-gray/60 focus:outline-none focus:border-clinic-brand focus:ring-2 focus:ring-clinic-brand/15 transition-colors";

function normalizeDentistMatch(
  initialDentist: string | undefined,
  dentists: DentistOption[]
): string {
  if (!initialDentist) return "First available clinician";
  const cleaned = initialDentist.split(",")[0].trim().toLowerCase();
  const found = dentists.find(
    (d) =>
      d.name.toLowerCase() === initialDentist.toLowerCase() ||
      d.name.toLowerCase() === cleaned
  );
  return found ? found.name : "First available clinician";
}

function isSlotTaken(
  dentist: string,
  date: string,
  time: string,
  takenSlots: TakenSlot[]
): boolean {
  if (dentist === "First available clinician") return false;
  return takenSlots.some(
    (s) =>
      s.date === date &&
      s.time === time &&
      (s.dentist.toLowerCase() === dentist.toLowerCase() ||
        s.dentist === "First available clinician")
  );
}

export default function BookingFlow({
  services,
  dentists,
  initialTakenSlots,
  initialService,
  initialDentist,
  initialDate,
  initialSlot,
}: BookingFlowProps) {
  const matchedService =
    services.find(
      (s) => s.name.toLowerCase() === initialService?.toLowerCase()
    )?.name ||
    services[0]?.name ||
    "";

  const matchedDentist = normalizeDentistMatch(initialDentist, dentists);

  const matchedDate =
    availableDates.find(
      (d) =>
        d.label.toLowerCase() === initialDate?.toLowerCase() ||
        `${d.day} ${d.num}`.toLowerCase() === initialDate?.toLowerCase()
    )?.label || availableDates[0].label;

  const [takenSlots, setTakenSlots] = useState<TakenSlot[]>(initialTakenSlots);
  const [selectedService, setSelectedService] = useState(matchedService);
  const [selectedDentist, setSelectedDentist] = useState(matchedDentist);
  const [selectedDate, setSelectedDate] = useState(matchedDate);
  const [selectedSlot, setSelectedSlot] = useState(
    initialSlot && [...morningSlots, ...afternoonSlots].includes(initialSlot)
      ? initialSlot
      : "10:30"
  );

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [insurer, setInsurer] = useState("Self-pay");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState<{
    ref: string;
    isNewProfile: boolean;
  } | null>(null);

  const activeServiceObj = services.find((s) => s.name === selectedService);

  async function refreshTakenSlots() {
    try {
      const res = await fetch("/api/appointments");
      if (res.ok) {
        const data = (await res.json()) as { takenSlots?: TakenSlot[] };
        if (Array.isArray(data.takenSlots)) {
          setTakenSlots(data.takenSlots);
        }
      }
    } catch {
      // Ignore transient network errors
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!firstName.trim() || !lastName.trim()) {
      setError("Please enter your first and last name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address for your confirmation.");
      return;
    }
    if (!phone.trim()) {
      setError("Please provide a mobile number for appointment reminders.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service: selectedService,
          dentist: selectedDentist,
          date: selectedDate,
          time: selectedSlot,
          duration: activeServiceObj?.duration || "45 min",
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          insurer,
          notes: notes.trim(),
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        appointment?: { ref: string };
        isNewProfile?: boolean;
      };

      if (!res.ok) {
        if (res.status === 409) {
          await refreshTakenSlots();
        }
        setError(data.error || "Unable to confirm appointment.");
        return;
      }

      setTakenSlots((prev) => [
        ...prev,
        { dentist: selectedDentist, date: selectedDate, time: selectedSlot },
      ]);

      setConfirmedBooking({
        ref: data.appointment?.ref || "CQ-CONFIRMED",
        isNewProfile: Boolean(data.isNewProfile),
      });
    } catch {
      setError("Network error while confirming your appointment. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleDownloadCalendar() {
    const refCode = confirmedBooking?.ref || "appointment";
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//ClinicQ Dental Studio//Booking//EN",
      "BEGIN:VEVENT",
      `SUMMARY:${selectedService} (${selectedDentist})`,
      `DESCRIPTION:ClinicQ appointment on ${selectedDate} at ${selectedSlot}. Ref: ${refCode}`,
      `LOCATION:${clinicData.address.line1}, ${clinicData.address.area}, ${clinicData.address.city}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `clinicq-${refCode}.ics`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (confirmedBooking) {
    return (
      <div className="max-w-3xl mx-auto rounded-3xl border border-clinic-gray/20 bg-white/95 p-6 sm:p-10 space-y-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-mono">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Confirmed · Ref {confirmedBooking.ref}</span>
          </span>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-clinic-brand/5 border border-clinic-brand/15 text-clinic-brand text-xs font-mono">
            {confirmedBooking.isNewProfile
              ? "Patient profile created"
              : "Linked to your portal"}
          </span>
        </div>

        <div className="space-y-2">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-clinic-brand">
            Your visit is reserved, {firstName.trim()}
          </h2>
          <p className="text-sm text-clinic-gray leading-relaxed">
            Your slot is locked in our live studio schedule. You can reschedule
            or cancel anytime up to 24 hours before your visit.
          </p>
        </div>

        <div className="rounded-2xl border border-clinic-gray/20 bg-clinic-bg/70 p-5 space-y-3 text-sm">
          <div className="flex justify-between gap-4 border-b border-clinic-gray/15 pb-2.5">
            <span className="text-clinic-gray">Treatment</span>
            <span className="font-semibold text-clinic-brand text-right">
              {selectedService}
            </span>
          </div>
          <div className="flex justify-between gap-4 border-b border-clinic-gray/15 pb-2.5">
            <span className="text-clinic-gray">Clinician</span>
            <span className="font-medium text-clinic-slate text-right">
              {selectedDentist}
            </span>
          </div>
          <div className="flex justify-between gap-4 border-b border-clinic-gray/15 pb-2.5">
            <span className="text-clinic-gray">Date &amp; time</span>
            <span className="font-mono text-clinic-brand font-medium text-right">
              {selectedDate} · {selectedSlot}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-clinic-gray">Location</span>
            <span className="text-clinic-slate text-right">
              {clinicData.address.line1}, {clinicData.address.area}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-clinic-brand/15 bg-clinic-brand/[0.02] p-4 sm:p-5 space-y-2.5 text-xs text-clinic-slate/85">
          <p className="font-mono uppercase tracking-wider text-clinic-brand font-semibold">
            Automated confirmations queued
          </p>
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-clinic-CTA shrink-0" />
            <span>
              Confirmation email &amp; calendar invite queued for{" "}
              <strong className="text-clinic-brand">{email.trim()}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-clinic-brand shrink-0" />
            <span>
              24-hour SMS reminder scheduled for{" "}
              <strong className="text-clinic-brand">{phone.trim()}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Synced to your Patient Portal &amp; studio reception schedule
            </span>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row flex-wrap gap-3">
          <button
            type="button"
            onClick={handleDownloadCalendar}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold bg-clinic-brand text-clinic-bg hover:bg-clinic-slate rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Add to calendar</span>
          </button>
          <Link
            href="/portal?tab=intake"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold bg-clinic-CTA text-white hover:bg-[#e85b3c] rounded-xl shadow-xs transition-colors"
          >
            <span>Complete medical intake</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/portal"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-clinic-brand bg-clinic-brand/5 hover:bg-clinic-brand/10 border border-clinic-brand/20 rounded-xl transition-colors"
          >
            <span>Open Patient Portal</span>
          </Link>
          <button
            type="button"
            onClick={() => setConfirmedBooking(null)}
            className="min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium text-clinic-gray hover:text-clinic-brand transition-colors cursor-pointer"
          >
            Book another visit
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="lg:col-span-8 rounded-3xl border border-clinic-gray/20 bg-white/90 p-6 sm:p-8 space-y-8 shadow-sm"
      >
        {/* Step 1: Treatment */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-clinic-CTA bg-clinic-CTA/10 px-2.5 py-0.5 rounded-full">
              01
            </span>
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-clinic-brand">
              Select treatment
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {services.map((service) => {
              const isSelected = selectedService === service.name;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => setSelectedService(service.name)}
                  className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? "border-clinic-brand bg-clinic-brand/[0.06] shadow-2xs"
                      : "border-clinic-gray/20 bg-white hover:border-clinic-brand/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-clinic-gray">
                      {service.category}
                    </span>
                    <span className="font-mono text-[11px] text-clinic-brand font-medium shrink-0">
                      {service.duration}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-clinic-brand mt-1">
                    {service.name}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Clinician */}
        <div className="space-y-3 pt-6 border-t border-clinic-gray/15">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-clinic-CTA bg-clinic-CTA/10 px-2.5 py-0.5 rounded-full">
              02
            </span>
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-clinic-brand">
              Choose clinician
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedDentist("First available clinician")}
              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                selectedDentist === "First available clinician"
                  ? "border-clinic-brand bg-clinic-brand/[0.06] shadow-2xs"
                  : "border-clinic-gray/20 bg-white hover:border-clinic-brand/40"
              }`}
            >
              <p className="text-sm font-semibold text-clinic-brand">
                First available clinician
              </p>
              <p className="text-xs text-clinic-gray mt-0.5">
                Earliest open appointment
              </p>
            </button>

            {dentists.map((doc) => {
              const isSelected = selectedDentist === doc.name;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedDentist(doc.name)}
                  className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? "border-clinic-brand bg-clinic-brand/[0.06] shadow-2xs"
                      : "border-clinic-gray/20 bg-white hover:border-clinic-brand/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-clinic-brand">
                      {doc.name}
                    </p>
                    <span className="font-mono text-[10px] text-clinic-gray shrink-0">
                      {doc.availability}
                    </span>
                  </div>
                  <p className="text-xs text-clinic-gray mt-0.5 truncate">
                    {doc.role}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Date & Time */}
        <div className="space-y-4 pt-6 border-t border-clinic-gray/15">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-clinic-CTA bg-clinic-CTA/10 px-2.5 py-0.5 rounded-full">
              03
            </span>
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-clinic-brand">
              Pick date &amp; time
            </h2>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {availableDates.map((d) => {
              const isSelected = selectedDate === d.label;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedDate(d.label)}
                  className={`py-2.5 px-2 text-center rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? "border-clinic-brand bg-clinic-brand text-white shadow-xs"
                      : "border-clinic-gray/20 bg-white text-clinic-slate hover:border-clinic-brand/40"
                  }`}
                >
                  <span className="block font-mono text-[11px] uppercase">
                    {d.day}
                  </span>
                  <span className="block text-xs font-semibold mt-0.5">
                    {d.num}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-wider text-clinic-gray">
                Morning
              </p>
              <div className="grid grid-cols-2 gap-2">
                {morningSlots.map((slot) => {
                  const taken = isSlotTaken(
                    selectedDentist,
                    selectedDate,
                    slot,
                    takenSlots
                  );
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={taken}
                      onClick={() => setSelectedSlot(slot)}
                      className={`min-h-[40px] font-mono text-xs font-medium rounded-xl border transition-colors ${
                        taken
                          ? "border-clinic-gray/15 bg-clinic-gray/10 text-clinic-gray/60 line-through cursor-not-allowed"
                          : selectedSlot === slot
                          ? "border-clinic-CTA bg-clinic-CTA text-white cursor-pointer"
                          : "border-clinic-gray/25 bg-white text-clinic-slate hover:border-clinic-brand/40 cursor-pointer"
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-wider text-clinic-gray">
                Afternoon
              </p>
              <div className="grid grid-cols-2 gap-2">
                {afternoonSlots.map((slot) => {
                  const taken = isSlotTaken(
                    selectedDentist,
                    selectedDate,
                    slot,
                    takenSlots
                  );
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={taken}
                      onClick={() => setSelectedSlot(slot)}
                      className={`min-h-[40px] font-mono text-xs font-medium rounded-xl border transition-colors ${
                        taken
                          ? "border-clinic-gray/15 bg-clinic-gray/10 text-clinic-gray/60 line-through cursor-not-allowed"
                          : selectedSlot === slot
                          ? "border-clinic-CTA bg-clinic-CTA text-white cursor-pointer"
                          : "border-clinic-gray/25 bg-white text-clinic-slate hover:border-clinic-brand/40 cursor-pointer"
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Step 4: Patient Details */}
        <div className="space-y-4 pt-6 border-t border-clinic-gray/15">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-clinic-CTA bg-clinic-CTA/10 px-2.5 py-0.5 rounded-full">
              04
            </span>
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-clinic-brand">
              Your details
            </h2>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-clinic-danger/10 border border-clinic-danger/25 text-xs sm:text-sm text-clinic-danger font-medium"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="book-first-name"
                className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
              >
                First name
              </label>
              <input
                id="book-first-name"
                type="text"
                autoComplete="given-name"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Alex"
                className={inputClassName}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="book-last-name"
                className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
              >
                Last name
              </label>
              <input
                id="book-last-name"
                type="text"
                autoComplete="family-name"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Morgan"
                className={inputClassName}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="book-email"
                className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
              >
                Email address
              </label>
              <input
                id="book-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClassName}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="book-phone"
                className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
              >
                Mobile number
              </label>
              <input
                id="book-phone"
                type="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(020) 7946 0000"
                className={inputClassName}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="book-insurer"
              className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
            >
              Health insurance{" "}
              <span className="text-clinic-gray font-normal">(optional)</span>
            </label>
            <select
              id="book-insurer"
              value={insurer}
              onChange={(e) => setInsurer(e.target.value)}
              className={inputClassName}
            >
              <option value="Self-pay">Self-pay (Pay at studio)</option>
              {clinicData.insurance.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="book-notes"
              className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
            >
              Notes for your clinician{" "}
              <span className="text-clinic-gray font-normal">(optional)</span>
            </label>
            <textarea
              id="book-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any tooth sensitivity, dental anxiety preferences, or questions..."
              className={`${inputClassName} min-h-[76px]`}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold bg-clinic-CTA text-white hover:bg-[#e85b3c] disabled:opacity-60 border border-clinic-CTA rounded-xl shadow-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-clinic-CTA focus-visible:outline-offset-2"
        >
          <span>{submitting ? "Confirming slot..." : "Confirm appointment"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {/* Right Column: Live Summary */}
      <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
        <div className="rounded-3xl border border-clinic-gray/20 bg-white/90 p-6 space-y-5 shadow-xs">
          <div className="pb-3 border-b border-clinic-gray/15 flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-clinic-gray">
              Visit Summary
            </span>
            <span className="font-mono text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              Instant confirmation
            </span>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-clinic-gray">
                Treatment
              </p>
              <p className="font-semibold text-clinic-brand mt-0.5">
                {selectedService}
              </p>
              {activeServiceObj && (
                <p className="text-xs text-clinic-gray mt-0.5">
                  {activeServiceObj.duration} · {activeServiceObj.idealFor}
                </p>
              )}
            </div>

            <div className="flex items-start gap-2.5 pt-3 border-t border-clinic-gray/15">
              <User className="w-4 h-4 text-clinic-brand shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-clinic-gray">
                  Clinician
                </p>
                <p className="font-medium text-clinic-slate mt-0.5">
                  {selectedDentist}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 pt-3 border-t border-clinic-gray/15">
              <Calendar className="w-4 h-4 text-clinic-CTA shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-clinic-gray">
                  Date &amp; Time
                </p>
                <p className="font-medium text-clinic-slate mt-0.5">
                  {selectedDate}
                </p>
                <p className="font-mono text-xs text-clinic-brand mt-0.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{selectedSlot}</span>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 pt-3 border-t border-clinic-gray/15">
              <MapPin className="w-4 h-4 text-clinic-brand shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-clinic-gray">
                  Studio
                </p>
                <p className="text-xs text-clinic-slate mt-0.5 leading-relaxed">
                  {clinicData.address.line1}, {clinicData.address.area},{" "}
                  {clinicData.address.city} {clinicData.address.postalCode}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-clinic-gray/15 text-xs text-clinic-gray leading-relaxed">
            Free rescheduling or cancellation up to 24 hours before your visit.
          </div>
        </div>

        <div className="rounded-2xl border border-clinic-CTA/20 bg-clinic-CTA/5 p-5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-clinic-CTA text-xs font-semibold uppercase tracking-wider font-mono">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Urgent dental pain?</span>
          </div>
          <p className="text-xs text-clinic-slate leading-relaxed">
            For acute toothache or trauma, call our same-day triage desk on{" "}
            <a
              href={`tel:${clinicData.emergencyPhone}`}
              className="font-mono font-semibold text-clinic-brand hover:text-clinic-CTA underline"
            >
              {clinicData.emergencyPhone}
            </a>
            .
          </p>
        </div>
      </aside>
    </div>
  );
}
