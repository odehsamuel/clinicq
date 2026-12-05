"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Search,
  Check,
  X,
  Calendar,
  Clock,
  Plus,
  LogOut,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { clinicData } from "@/content/clinic";
import { homeContent } from "@/content/home";
import { servicesData } from "@/content/services";
import {
  generateBookingRef,
  getServerAppointmentsSnapshot,
  getStoredAppointments,
  saveStoredAppointments,
  subscribeBookingStore,
  type AppointmentStatus,
  type StoredAppointment,
} from "@/lib/bookingStore";

interface ScheduleRow {
  id: string;
  ref: string;
  time: string;
  date: string;
  patientName: string;
  contact: string;
  service: string;
  dentist: string;
  notes: string;
  status: AppointmentStatus;
  isLive: boolean;
}

const seedSchedules: ScheduleRow[] = [
  {
    id: "seed-1",
    ref: "CQ-1904",
    time: "09:00",
    date: "Today",
    patientName: "Chinedu Thomas",
    contact: "(020) 7946 0311",
    service: "Comprehensive Check-up & 3D Scans",
    dentist: "Dr. Sarah Jenkins",
    notes: "Routine 6-month check-up · Bupa Global",
    status: "Confirmed",
    isLive: false,
  },
  {
    id: "seed-2",
    ref: "CQ-1908",
    time: "10:00",
    date: "Today",
    patientName: "Timothy Audu",
    contact: "(020) 7946 0419",
    service: "Biomimetic Tooth-Colored Fillings",
    dentist: "Dr. Marcus Vance",
    notes: "Cancelled >24h ahead",
    status: "Cancelled",
    isLive: false,
  },
  {
    id: "seed-3",
    ref: "CQ-1912",
    time: "11:00",
    date: "Today",
    patientName: "Dorathy Manchie",
    contact: "(020) 7946 0522",
    service: "Hygiene Therapy & Airflow® Polishing",
    dentist: "Hannah Patel",
    notes: "Prefers noise-canceling headphones",
    status: "Confirmed",
    isLive: false,
  },
  {
    id: "seed-4",
    ref: "CQ-1915",
    time: "14:15",
    date: "Today",
    patientName: "Maggie Finn",
    contact: "(020) 7946 0640",
    service: "Clear Aligner & Smile Assessment",
    dentist: "Dr. Amara Chen",
    notes: "Digital iTero scan review",
    status: "Confirmed",
    isLive: false,
  },
];

const statusFilters: Array<"All" | AppointmentStatus> = [
  "All",
  "Confirmed",
  "Rescheduled",
  "Completed",
  "Cancelled",
];

const inputClassName =
  "w-full min-h-[42px] px-3.5 py-2 text-sm text-clinic-slate bg-white border border-clinic-gray/30 rounded-xl placeholder:text-clinic-gray/60 focus:outline-none focus:border-clinic-brand focus:ring-2 focus:ring-clinic-brand/15 transition-colors";

export default function AdminDashboardView() {
  const liveAppointments = useSyncExternalStore(
    subscribeBookingStore,
    getStoredAppointments,
    getServerAppointmentsSnapshot
  );

  const [seedOverrides, setSeedOverrides] = useState<
    Record<string, AppointmentStatus>
  >({});
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | AppointmentStatus>(
    "All"
  );
  const [dentistFilter, setDentistFilter] = useState("All");
  const [showWalkInForm, setShowWalkInForm] = useState(false);

  // Quick-add reception form state
  const [walkInName, setWalkInName] = useState("");
  const [walkInPhone, setWalkInPhone] = useState("");
  const [walkInService, setWalkInService] = useState(
    servicesData.services[0]?.name || ""
  );
  const [walkInDentist, setWalkInDentist] = useState(
    homeContent.dentists.list[0]?.name || ""
  );
  const [walkInTime, setWalkInTime] = useState("15:30");

  const combinedRows: ScheduleRow[] = [
    ...liveAppointments.map((apt) => ({
      id: apt.id,
      ref: apt.ref,
      time: apt.time,
      date: apt.date,
      patientName: apt.patientName,
      contact: apt.phone || apt.email,
      service: apt.service,
      dentist: apt.dentist,
      notes: apt.notes,
      status: apt.status,
      isLive: true,
    })),
    ...seedSchedules.map((row) => ({
      ...row,
      status: seedOverrides[row.id] ?? row.status,
    })),
  ];

  const filteredRows = combinedRows.filter((row) => {
    if (statusFilter !== "All" && row.status !== statusFilter) return false;
    if (dentistFilter !== "All" && row.dentist !== dentistFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return (
        row.patientName.toLowerCase().includes(q) ||
        row.service.toLowerCase().includes(q) ||
        row.dentist.toLowerCase().includes(q) ||
        row.ref.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const confirmedCount = combinedRows.filter(
    (r) => r.status === "Confirmed" || r.status === "Rescheduled"
  ).length;
  const cancelledCount = combinedRows.filter(
    (r) => r.status === "Cancelled"
  ).length;
  const completedCount = combinedRows.filter(
    (r) => r.status === "Completed"
  ).length;

  function updateRowStatus(row: ScheduleRow, nextStatus: AppointmentStatus) {
    if (row.isLive) {
      const latest = getStoredAppointments();
      saveStoredAppointments(
        latest.map((item) =>
          item.id === row.id ? { ...item, status: nextStatus } : item
        )
      );
    } else {
      setSeedOverrides((prev) => ({ ...prev, [row.id]: nextStatus }));
    }
  }

  function handleAddWalkIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!walkInName.trim()) return;

    const newApt: StoredAppointment = {
      id: `apt-${Date.now()}`,
      ref: generateBookingRef(),
      service: walkInService,
      dentist: walkInDentist,
      date: "Thursday, 12 December",
      time: walkInTime,
      duration: "45 min",
      patientName: walkInName.trim(),
      email: "reception@clinicqdental.com",
      phone: walkInPhone.trim() || "(020) 7946 0000",
      insurer: "Self-pay",
      notes: "Added by reception desk",
      status: "Confirmed",
      createdAt: new Date().toISOString(),
    };

    saveStoredAppointments([newApt, ...getStoredAppointments()]);
    setWalkInName("");
    setWalkInPhone("");
    setShowWalkInForm(false);
  }

  return (
    <div className="min-h-screen bg-clinic-bg text-clinic-slate flex flex-col">
      {/* Sticky Admin Header */}
      <header className="sticky top-0 z-40 bg-clinic-bg/95 backdrop-blur-md border-b border-clinic-gray/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="font-serif text-2xl font-semibold tracking-tight text-clinic-brand"
            >
              Clinic<span className="text-clinic-CTA">Q</span>
            </Link>
            <span className="hidden sm:inline-block font-mono text-[11px] uppercase tracking-wider text-clinic-brand bg-clinic-brand/5 border border-clinic-brand/15 px-2.5 py-0.5 rounded-full">
              Reception Desk
            </span>
          </div>

          <div className="flex-1 max-w-md hidden md:block">
            <div className="relative">
              <Search className="w-4 h-4 text-clinic-gray absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patient, clinician, or ref..."
                className="w-full min-h-[40px] pl-10 pr-4 py-1.5 text-sm bg-white border border-clinic-gray/25 rounded-xl focus:outline-none focus:border-clinic-brand"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-clinic-slate hover:text-clinic-brand border border-clinic-gray/25 rounded-xl bg-white/80 hover:bg-white transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View site</span>
            </Link>
            <Link
              href="/admin/login"
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-clinic-slate hover:text-clinic-danger border border-clinic-gray/25 rounded-xl bg-white/80 hover:bg-white transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Page Title & Quick Action */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-xs uppercase tracking-wider text-clinic-gray">
              {clinicData.name} · {clinicData.address.area}
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-clinic-brand">
              Clinic schedule &amp; bookings
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setShowWalkInForm((prev) => !prev)}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold bg-clinic-CTA text-white hover:bg-[#e85b3c] rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{showWalkInForm ? "Close form" : "Add reception booking"}</span>
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white/90 border border-clinic-gray/20 shadow-xs space-y-1">
            <p className="font-mono text-xs uppercase tracking-wider text-clinic-gray">
              Total on Schedule
            </p>
            <p className="font-serif text-3xl font-semibold text-clinic-brand">
              {combinedRows.length}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/90 border border-clinic-gray/20 shadow-xs space-y-1">
            <p className="font-mono text-xs uppercase tracking-wider text-clinic-gray">
              Confirmed
            </p>
            <p className="font-serif text-3xl font-semibold text-emerald-700">
              {confirmedCount}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/90 border border-clinic-gray/20 shadow-xs space-y-1">
            <p className="font-mono text-xs uppercase tracking-wider text-clinic-gray">
              New Online
            </p>
            <p className="font-serif text-3xl font-semibold text-clinic-CTA">
              {liveAppointments.length}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/90 border border-clinic-gray/20 shadow-xs space-y-1">
            <p className="font-mono text-xs uppercase tracking-wider text-clinic-gray">
              Completed / Cancelled
            </p>
            <p className="font-serif text-3xl font-semibold text-clinic-slate">
              {completedCount}{" "}
              <span className="text-base font-mono text-clinic-gray">
                / {cancelledCount}
              </span>
            </p>
          </div>
        </div>

        {/* Walk-in / Phone Booking Form */}
        {showWalkInForm && (
          <form
            onSubmit={handleAddWalkIn}
            className="rounded-2xl border border-clinic-brand/20 bg-white p-6 space-y-4 shadow-sm"
          >
            <h2 className="font-serif text-lg font-semibold text-clinic-brand">
              New reception / phone booking
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                required
                value={walkInName}
                onChange={(e) => setWalkInName(e.target.value)}
                placeholder="Patient full name"
                className={inputClassName}
              />
              <input
                type="tel"
                value={walkInPhone}
                onChange={(e) => setWalkInPhone(e.target.value)}
                placeholder="Phone number"
                className={inputClassName}
              />
              <select
                value={walkInService}
                onChange={(e) => setWalkInService(e.target.value)}
                className={inputClassName}
              >
                {servicesData.services.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
              <select
                value={walkInDentist}
                onChange={(e) => setWalkInDentist(e.target.value)}
                className={inputClassName}
              >
                {homeContent.dentists.list.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={walkInTime}
                  onChange={(e) => setWalkInTime(e.target.value)}
                  placeholder="15:30"
                  className={inputClassName}
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold bg-clinic-brand text-clinic-bg rounded-xl hover:bg-clinic-slate shrink-0 cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Schedule Panel (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            {/* Mobile search + Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {statusFilters.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors cursor-pointer ${
                      statusFilter === status
                        ? "bg-clinic-brand text-clinic-bg border-clinic-brand"
                        : "bg-white/80 text-clinic-slate border-clinic-gray/25 hover:border-clinic-brand/40"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <select
                value={dentistFilter}
                onChange={(e) => setDentistFilter(e.target.value)}
                aria-label="Filter by clinician"
                className="min-h-[38px] px-3 py-1.5 text-xs bg-white border border-clinic-gray/25 rounded-xl text-clinic-slate focus:outline-none focus:border-clinic-brand"
              >
                <option value="All">All clinicians</option>
                <option value="First available clinician">
                  First available
                </option>
                {homeContent.dentists.list.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:hidden">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patient, clinician, or ref..."
                className={inputClassName}
              />
            </div>

            {/* Schedule List */}
            <div className="rounded-3xl border border-clinic-gray/20 bg-white/90 divide-y divide-clinic-gray/15 shadow-xs overflow-hidden">
              {filteredRows.length === 0 ? (
                <div className="p-10 text-center text-sm text-clinic-gray">
                  No appointments match your current filter.
                </div>
              ) : (
                filteredRows.map((row) => (
                  <div
                    key={row.id}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-clinic-bg/40 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                        <span className="inline-flex items-center gap-1 font-semibold text-clinic-brand">
                          <Clock className="w-3.5 h-3.5 text-clinic-CTA" />
                          {row.time}
                        </span>
                        <span className="text-clinic-gray">·</span>
                        <span className="text-clinic-gray">{row.date}</span>
                        <span className="text-clinic-gray">·</span>
                        <span className="text-clinic-slate/80">{row.ref}</span>
                        {row.isLive && (
                          <span className="px-2 py-0.5 rounded-full bg-clinic-CTA/10 text-clinic-CTA font-semibold text-[10px] uppercase tracking-wider">
                            Online
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-semibold text-clinic-brand">
                        {row.patientName}
                      </h3>
                      <p className="text-xs sm:text-sm text-clinic-slate/85">
                        {row.service}{" "}
                        <span className="text-clinic-gray">
                          with {row.dentist}
                        </span>
                      </p>
                      <p className="text-xs text-clinic-gray">
                        {row.contact} · {row.notes}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      <span
                        className={`font-mono text-xs font-medium px-3 py-1 rounded-full border ${
                          row.status === "Cancelled"
                            ? "bg-clinic-danger/10 text-clinic-danger border-clinic-danger/20"
                            : row.status === "Completed"
                            ? "bg-clinic-brand/5 text-clinic-brand border-clinic-brand/15"
                            : row.status === "Rescheduled"
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {row.status}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {row.status !== "Confirmed" && (
                          <button
                            type="button"
                            onClick={() => updateRowStatus(row, "Confirmed")}
                            title="Mark Confirmed"
                            className="p-2 rounded-lg border border-clinic-gray/20 text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {row.status !== "Completed" &&
                          row.status !== "Cancelled" && (
                            <button
                              type="button"
                              onClick={() => updateRowStatus(row, "Completed")}
                              title="Mark Completed"
                              className="p-2 rounded-lg border border-clinic-gray/20 text-clinic-brand hover:bg-clinic-brand/5 transition-colors cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        {row.status !== "Cancelled" && (
                          <button
                            type="button"
                            onClick={() => updateRowStatus(row, "Cancelled")}
                            title="Cancel Appointment"
                            className="p-2 rounded-lg border border-clinic-gray/20 text-clinic-danger hover:bg-clinic-danger/10 transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Sidebar: Clinician Roster & Emergency Triage (4 cols) */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="rounded-3xl border border-clinic-gray/20 bg-white/90 p-6 space-y-4 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-clinic-gray/15">
                <span className="font-mono text-xs uppercase tracking-wider text-clinic-gray">
                  Clinician Roster
                </span>
                <Calendar className="w-4 h-4 text-clinic-brand" />
              </div>

              <ul className="divide-y divide-clinic-gray/15 text-xs">
                {homeContent.dentists.list.map((doc) => (
                  <li
                    key={doc.id}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-clinic-brand">
                        {doc.name}
                      </p>
                      <p className="text-clinic-gray">{doc.role}</p>
                    </div>
                    <span className="font-mono text-[11px] bg-clinic-brand/5 border border-clinic-brand/15 px-2 py-0.5 rounded-full text-clinic-brand shrink-0">
                      {doc.availability}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-clinic-CTA/20 bg-clinic-CTA/5 p-5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-clinic-CTA text-xs font-semibold uppercase tracking-wider font-mono">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Triage Desk</span>
              </div>
              <p className="text-xs text-clinic-slate leading-relaxed">
                Same-day emergency line:{" "}
                <strong className="font-mono text-clinic-brand">
                  {clinicData.emergencyPhone}
                </strong>
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
