"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  CheckCircle2,
  FileText,
  ClipboardList,
  User,
  Download,
  ArrowRight,
  LogOut,
  MapPin,
} from "lucide-react";
import { clinicData } from "@/content/clinic";
import {
  getServerAppointmentsSnapshot,
  getServerProfileSnapshot,
  getStoredAppointments,
  getStoredProfile,
  saveStoredAppointments,
  subscribeBookingStore,
} from "@/lib/bookingStore";

type PortalTab = "appointments" | "intake" | "receipts" | "profile";

interface Appointment {
  id: string;
  service: string;
  dentist: string;
  date: string;
  time: string;
  duration: string;
  status: "Confirmed" | "Rescheduled" | "Cancelled" | "Completed";
  notes: string;
}

interface ReceiptItem {
  id: string;
  date: string;
  treatment: string;
  clinician: string;
  amount: string;
  insurer: string;
  reference: string;
}

const initialUpcoming: Appointment[] = [
  {
    id: "apt-101",
    service: "Comprehensive Check-up & 3D Scans",
    dentist: "Dr. Sarah Jenkins",
    date: "Thursday, 12 December",
    time: "10:30",
    duration: "45 min",
    status: "Confirmed",
    notes: "Suite 2 · Digital iTero scan & routine periodontal review",
  },
  {
    id: "apt-102",
    service: "Hygiene Therapy & Airflow® Polishing",
    dentist: "Hannah Patel",
    date: "Wednesday, 15 January",
    time: "14:15",
    duration: "45 min",
    status: "Confirmed",
    notes: "Suite 1 · Routine 6-month maintenance",
  },
];

const pastVisits: Appointment[] = [
  {
    id: "apt-094",
    service: "Hygiene Therapy & Airflow® Polishing",
    dentist: "Hannah Patel",
    date: "14 June 2026",
    time: "09:30",
    duration: "45 min",
    status: "Completed",
    notes: "No active caries; mild coffee staining lifted.",
  },
  {
    id: "apt-081",
    service: "Biomimetic Tooth-Colored Fillings",
    dentist: "Dr. Sarah Jenkins",
    date: "22 January 2026",
    time: "11:00",
    duration: "60 min",
    status: "Completed",
    notes: "Upper right first molar composite restoration.",
  },
];

const receipts: ReceiptItem[] = [
  {
    id: "rec-2026-06",
    date: "14 June 2026",
    treatment: "Hygiene Therapy & Airflow® Polishing",
    clinician: "Hannah Patel",
    amount: "£85.00",
    insurer: "Bupa Global",
    reference: "CQ-INV-2026-0614",
  },
  {
    id: "rec-2026-01",
    date: "22 January 2026",
    treatment: "Biomimetic Tooth-Colored Fillings",
    clinician: "Dr. Sarah Jenkins",
    amount: "£210.00",
    insurer: "Bupa Global",
    reference: "CQ-INV-2026-0122",
  },
];

const rescheduleSlots = [
  "Friday, 13 December · 09:30",
  "Monday, 16 December · 11:00",
  "Tuesday, 17 December · 15:30",
  "Thursday, 19 December · 10:00",
];

const inputClassName =
  "w-full min-h-[44px] px-3.5 py-2.5 text-sm text-clinic-slate bg-white border border-clinic-gray/30 rounded-xl placeholder:text-clinic-gray/60 focus:outline-none focus:border-clinic-brand focus:ring-2 focus:ring-clinic-brand/15 transition-colors";

const validTabs: PortalTab[] = ["appointments", "intake", "receipts", "profile"];

export default function PatientPortalView({
  initialTab,
}: {
  initialTab?: string;
}) {
  const resolvedInitialTab: PortalTab =
    initialTab && validTabs.includes(initialTab as PortalTab)
      ? (initialTab as PortalTab)
      : "appointments";

  const storedAppointments = useSyncExternalStore(
    subscribeBookingStore,
    getStoredAppointments,
    getServerAppointmentsSnapshot
  );
  const storedProfile = useSyncExternalStore(
    subscribeBookingStore,
    getStoredProfile,
    getServerProfileSnapshot
  );

  const [activeTab, setActiveTab] = useState<PortalTab>(resolvedInitialTab);
  const [demoUpcoming, setDemoUpcoming] =
    useState<Appointment[]>(initialUpcoming);
  const [reschedulingId, setReschedulingId] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState(rescheduleSlots[0]);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  // Medical intake state
  const [allergies, setAllergies] = useState("None known");
  const [medications, setMedications] = useState("None");
  const [comfortPrefs, setComfortPrefs] = useState(
    "Noise-canceling headphones; prefer step-by-step explanation"
  );
  const [emergencyContact, setEmergencyContact] = useState(
    "Sam Morgan · (020) 7946 0412"
  );
  const [intakeSaved, setIntakeSaved] = useState(true);

  // Profile state (overrides storedProfile when edited in-session)
  const [profileEdits, setProfileEdits] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
    insurer?: string;
    reminderChannel?: string;
  }>({});
  const [profileSaved, setProfileSaved] = useState(false);

  const fullName =
    profileEdits.fullName ?? storedProfile?.fullName ?? "Alex Morgan";
  const email =
    profileEdits.email ?? storedProfile?.email ?? "alex.morgan@example.com";
  const phone =
    profileEdits.phone ?? storedProfile?.phone ?? "(020) 7946 0518";
  const insurer =
    profileEdits.insurer ?? storedProfile?.insurer ?? "Bupa Global";
  const reminderChannel =
    profileEdits.reminderChannel ??
    storedProfile?.reminderChannel ??
    "Email & SMS";

  const setFullName = (val: string) =>
    setProfileEdits((p) => ({ ...p, fullName: val }));
  const setEmail = (val: string) =>
    setProfileEdits((p) => ({ ...p, email: val }));
  const setPhone = (val: string) =>
    setProfileEdits((p) => ({ ...p, phone: val }));
  const setInsurer = (val: string) =>
    setProfileEdits((p) => ({ ...p, insurer: val }));
  const setReminderChannel = (val: string) =>
    setProfileEdits((p) => ({ ...p, reminderChannel: val }));

  const upcoming: Appointment[] = [
    ...storedAppointments.map((apt) => ({
      id: apt.id,
      service: apt.service,
      dentist: apt.dentist,
      date: apt.date,
      time: apt.time,
      duration: apt.duration,
      status: apt.status,
      notes: `${apt.ref} · ${apt.notes}`,
    })),
    ...demoUpcoming,
  ];

  function syncStoredUpdate(
    id: string,
    updater: (
      apt: ReturnType<typeof getStoredAppointments>[number]
    ) => ReturnType<typeof getStoredAppointments>[number]
  ) {
    const stored = getStoredAppointments();
    if (stored.some((item) => item.id === id)) {
      saveStoredAppointments(
        stored.map((item) => (item.id === id ? updater(item) : item))
      );
    }
  }

  function handleRescheduleConfirm(id: string) {
    const [newDate, newTime] = selectedSlot.split(" · ");
    setDemoUpcoming((prev) =>
      prev.map((apt) =>
        apt.id === id
          ? { ...apt, date: newDate, time: newTime, status: "Rescheduled" }
          : apt
      )
    );
    syncStoredUpdate(id, (item) => ({
      ...item,
      date: newDate,
      time: newTime,
      status: "Rescheduled",
    }));
    setReschedulingId(null);
  }

  function handleCancelConfirm(id: string) {
    setDemoUpcoming((prev) =>
      prev.map((apt) =>
        apt.id === id ? { ...apt, status: "Cancelled" } : apt
      )
    );
    syncStoredUpdate(id, (item) => ({
      ...item,
      status: "Cancelled",
    }));
    setConfirmCancelId(null);
  }

  function handleDownloadReceipt(item: ReceiptItem) {
    const content = [
      "CLINICQ DENTAL STUDIO — ITEMIZED PATIENT RECEIPT",
      "=================================================",
      `Receipt Reference: ${item.reference}`,
      `Date of Visit:     ${item.date}`,
      `Patient:           ${fullName}`,
      `Treatment:         ${item.treatment}`,
      `Clinician:         ${item.clinician}`,
      `Health Fund:       ${item.insurer}`,
      `Amount Paid:       ${item.amount}`,
      "",
      `${clinicData.name}`,
      `${clinicData.address.line1}, ${clinicData.address.area}, ${clinicData.address.city} ${clinicData.address.postalCode}`,
      `Tel: ${clinicData.phone} · ${clinicData.email}`,
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${item.reference}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleDownloadCalendar(apt: Appointment) {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//ClinicQ Dental Studio//Patient Portal//EN",
      "BEGIN:VEVENT",
      `SUMMARY:${apt.service} (${apt.dentist})`,
      `DESCRIPTION:${apt.notes}`,
      `LOCATION:${clinicData.address.line1}, ${clinicData.address.area}, ${clinicData.address.city}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `clinicq-${apt.id}.ics`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const tabs: { id: PortalTab; label: string; icon: React.ElementType }[] = [
    { id: "appointments", label: "Appointments", icon: Calendar },
    { id: "intake", label: "Medical intake", icon: ClipboardList },
    { id: "receipts", label: "Receipts & insurance", icon: FileText },
    { id: "profile", label: "Profile & preferences", icon: User },
  ];

  return (
    <div className="w-full bg-clinic-bg text-clinic-slate py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Portal Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-clinic-gray/20">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-clinic-gray">
              <span
                className="w-2 h-2 rounded-full bg-emerald-500"
                aria-hidden="true"
              />
              <span>Patient Portal · ID CQ-2048</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-clinic-brand">
              Welcome back, {fullName.split(" ")[0]}
            </h1>
            <p className="text-sm text-clinic-gray max-w-xl leading-relaxed">
              Manage your upcoming visits, update your medical intake form ahead
              of arrival, or download itemized receipts for {insurer}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/book"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold bg-clinic-CTA text-white hover:bg-[#e85b3c] rounded-xl shadow-xs transition-colors"
            >
              <span>Book an appointment</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-clinic-slate hover:text-clinic-brand bg-white/80 hover:bg-white border border-clinic-gray/25 rounded-xl transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign out</span>
            </Link>
          </div>
        </div>

        {/* Tab Bar */}
        <div
          role="tablist"
          aria-label="Patient portal sections"
          className="flex flex-wrap gap-2 border-b border-clinic-gray/20 pb-4"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl border transition-colors cursor-pointer ${
                  isActive
                    ? "bg-clinic-brand text-clinic-bg border-clinic-brand shadow-xs"
                    : "bg-white/75 text-clinic-slate border-clinic-gray/20 hover:border-clinic-brand/40 hover:text-clinic-brand"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Appointments */}
        {activeTab === "appointments" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-6">
              <div className="space-y-1">
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-clinic-brand">
                  Upcoming appointments
                </h2>
                <p className="text-xs sm:text-sm text-clinic-gray">
                  Reschedule or cancel online up to 24 hours before your visit.
                </p>
              </div>

              <div className="space-y-4">
                {upcoming.map((apt) => (
                  <div
                    key={apt.id}
                    className="rounded-2xl border border-clinic-gray/20 bg-white/90 p-6 space-y-4 shadow-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-clinic-gray">
                          {apt.dentist}
                        </span>
                        <h3 className="font-sans text-base sm:text-lg font-semibold text-clinic-brand">
                          {apt.service}
                        </h3>
                      </div>

                      <span
                        className={`self-start font-mono text-xs font-medium px-3 py-1 rounded-full border ${
                          apt.status === "Cancelled"
                            ? "bg-clinic-danger/10 text-clinic-danger border-clinic-danger/20"
                            : apt.status === "Rescheduled"
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {apt.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm text-clinic-slate/85">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-clinic-CTA" />
                        <span>{apt.date}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-clinic-brand" />
                        <span>
                          {apt.time} ({apt.duration})
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-clinic-gray">
                        <MapPin className="w-4 h-4" />
                        <span>{clinicData.address.line1}</span>
                      </span>
                    </div>

                    <p className="text-xs text-clinic-gray leading-relaxed">
                      {apt.notes}
                    </p>

                    {apt.status !== "Cancelled" && (
                      <div className="pt-3 border-t border-clinic-gray/15 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setReschedulingId(
                              reschedulingId === apt.id ? null : apt.id
                            );
                            setConfirmCancelId(null);
                          }}
                          className="min-h-[38px] px-3.5 py-1.5 text-xs font-medium text-clinic-brand bg-clinic-brand/5 hover:bg-clinic-brand hover:text-clinic-bg border border-clinic-brand/20 rounded-xl transition-colors cursor-pointer"
                        >
                          Reschedule
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadCalendar(apt)}
                          className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-clinic-slate hover:text-clinic-brand border border-clinic-gray/25 rounded-xl hover:bg-white transition-colors cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Add to calendar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmCancelId(
                              confirmCancelId === apt.id ? null : apt.id
                            );
                            setReschedulingId(null);
                          }}
                          className="min-h-[38px] px-3.5 py-1.5 text-xs font-medium text-clinic-gray hover:text-clinic-danger transition-colors cursor-pointer ml-auto"
                        >
                          Cancel visit
                        </button>
                      </div>
                    )}

                    {/* Inline Reschedule Drawer */}
                    {reschedulingId === apt.id && (
                      <div className="p-4 rounded-xl bg-clinic-brand/[0.03] border border-clinic-brand/15 space-y-3">
                        <p className="text-xs font-mono uppercase tracking-wider text-clinic-brand font-semibold">
                          Choose a new available slot
                        </p>
                        <select
                          value={selectedSlot}
                          onChange={(e) => setSelectedSlot(e.target.value)}
                          className={inputClassName}
                        >
                          {rescheduleSlots.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleRescheduleConfirm(apt.id)}
                            className="px-4 py-2 text-xs font-semibold bg-clinic-brand text-clinic-bg rounded-xl hover:bg-clinic-slate cursor-pointer"
                          >
                            Confirm new time
                          </button>
                          <button
                            type="button"
                            onClick={() => setReschedulingId(null)}
                            className="px-4 py-2 text-xs font-medium text-clinic-gray hover:text-clinic-slate cursor-pointer"
                          >
                            Keep current time
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Inline Cancel Confirmation */}
                    {confirmCancelId === apt.id && (
                      <div className="p-4 rounded-xl bg-clinic-danger/5 border border-clinic-danger/20 space-y-3">
                        <p className="text-xs text-clinic-slate">
                          Cancel this appointment? You can rebook anytime from
                          the schedule.
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleCancelConfirm(apt.id)}
                            className="px-4 py-2 text-xs font-semibold bg-clinic-danger text-white rounded-xl hover:opacity-90 cursor-pointer"
                          >
                            Yes, cancel visit
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="px-4 py-2 text-xs font-medium text-clinic-slate cursor-pointer"
                          >
                            Keep appointment
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Past Visits Sidebar */}
            <div className="lg:col-span-4 space-y-4">
              <h2 className="font-serif text-xl font-semibold text-clinic-brand">
                Past visits
              </h2>
              <div className="rounded-2xl border border-clinic-gray/20 bg-white/80 divide-y divide-clinic-gray/15 shadow-xs">
                {pastVisits.map((visit) => (
                  <div key={visit.id} className="p-5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono text-clinic-gray">
                      <span>{visit.date}</span>
                      <span className="text-emerald-700">{visit.status}</span>
                    </div>
                    <p className="text-sm font-semibold text-clinic-brand">
                      {visit.service}
                    </p>
                    <p className="text-xs text-clinic-slate/80">
                      {visit.dentist}
                    </p>
                    <p className="text-xs text-clinic-gray leading-relaxed pt-1">
                      {visit.notes}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Medical Intake */}
        {activeTab === "intake" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setIntakeSaved(true);
            }}
            className="max-w-3xl rounded-3xl border border-clinic-gray/20 bg-white/90 p-6 sm:p-8 space-y-6 shadow-xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-clinic-gray/15">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-clinic-brand">
                  Paperless medical intake
                </h2>
                <p className="text-xs sm:text-sm text-clinic-gray mt-1">
                  Review or update your health notes before arrival so you can
                  go straight into your suite.
                </p>
              </div>
              {intakeSaved && (
                <span className="self-start inline-flex items-center gap-1.5 font-mono text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Up to date</span>
                </span>
              )}
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="intake-allergies"
                  className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
                >
                  Allergies (latex, penicillin, local anesthetic)
                </label>
                <input
                  id="intake-allergies"
                  type="text"
                  value={allergies}
                  onChange={(e) => {
                    setAllergies(e.target.value);
                    setIntakeSaved(false);
                  }}
                  className={inputClassName}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="intake-meds"
                  className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
                >
                  Current medications
                </label>
                <input
                  id="intake-meds"
                  type="text"
                  value={medications}
                  onChange={(e) => {
                    setMedications(e.target.value);
                    setIntakeSaved(false);
                  }}
                  className={inputClassName}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="intake-comfort"
                  className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
                >
                  Studio comfort &amp; anxiety preferences
                </label>
                <textarea
                  id="intake-comfort"
                  rows={3}
                  value={comfortPrefs}
                  onChange={(e) => {
                    setComfortPrefs(e.target.value);
                    setIntakeSaved(false);
                  }}
                  className={`${inputClassName} min-h-[88px]`}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="intake-emergency"
                  className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
                >
                  Emergency contact
                </label>
                <input
                  id="intake-emergency"
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => {
                    setEmergencyContact(e.target.value);
                    setIntakeSaved(false);
                  }}
                  className={inputClassName}
                />
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 text-sm font-semibold bg-clinic-brand text-clinic-bg hover:bg-clinic-slate rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Save intake form
            </button>
          </form>
        )}

        {/* Tab 3: Receipts & Insurance */}
        {activeTab === "receipts" && (
          <div className="space-y-4 max-w-4xl">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-semibold text-clinic-brand">
                Itemized receipts
              </h2>
              <p className="text-xs sm:text-sm text-clinic-gray">
                Formatted for private health fund claims ({clinicData.insurance.slice(0, 4).join(", ")}).
              </p>
            </div>

            <div className="rounded-2xl border border-clinic-gray/20 bg-white/90 divide-y divide-clinic-gray/15 shadow-xs">
              {receipts.map((item) => (
                <div
                  key={item.id}
                  className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-clinic-gray">
                      <span>{item.date}</span>
                      <span>·</span>
                      <span>{item.reference}</span>
                      <span className="bg-clinic-brand/5 text-clinic-brand border border-clinic-brand/15 px-2 py-0.5 rounded-full">
                        {item.insurer}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-clinic-brand">
                      {item.treatment}
                    </h3>
                    <p className="text-xs text-clinic-gray">{item.clinician}</p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <span className="font-mono text-base font-semibold text-clinic-brand">
                      {item.amount}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDownloadReceipt(item)}
                      className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-clinic-brand bg-clinic-brand/5 hover:bg-clinic-brand hover:text-clinic-bg border border-clinic-brand/20 rounded-xl transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Profile & Preferences */}
        {activeTab === "profile" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setProfileSaved(true);
            }}
            className="max-w-3xl rounded-3xl border border-clinic-gray/20 bg-white/90 p-6 sm:p-8 space-y-6 shadow-xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-clinic-gray/15">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-clinic-brand">
                  Profile &amp; reminders
                </h2>
                <p className="text-xs sm:text-sm text-clinic-gray mt-1">
                  Keep your contact details and health fund up to date.
                </p>
              </div>
              {profileSaved && (
                <span className="self-start inline-flex items-center gap-1.5 font-mono text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Preferences saved</span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-name"
                  className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
                >
                  Full name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setProfileSaved(false);
                  }}
                  className={inputClassName}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-email"
                  className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
                >
                  Email address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setProfileSaved(false);
                  }}
                  className={inputClassName}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-phone"
                  className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
                >
                  Mobile number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setProfileSaved(false);
                  }}
                  className={inputClassName}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-insurer"
                  className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
                >
                  Health insurance
                </label>
                <select
                  id="profile-insurer"
                  value={insurer}
                  onChange={(e) => {
                    setInsurer(e.target.value);
                    setProfileSaved(false);
                  }}
                  className={inputClassName}
                >
                  {clinicData.insurance.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                  <option value="Self-pay">Self-pay (No insurer)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-reminders"
                className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
              >
                Appointment reminder preference
              </label>
              <select
                id="profile-reminders"
                value={reminderChannel}
                onChange={(e) => {
                  setReminderChannel(e.target.value);
                  setProfileSaved(false);
                }}
                className={inputClassName}
              >
                <option value="Email & SMS">Email &amp; SMS</option>
                <option value="Email only">Email only</option>
                <option value="SMS only">SMS only</option>
              </select>
            </div>

            <button
              type="submit"
              className="min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 text-sm font-semibold bg-clinic-brand text-clinic-bg hover:bg-clinic-slate rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Save preferences
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
