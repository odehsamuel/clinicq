export type AppointmentStatus =
  | "Confirmed"
  | "Rescheduled"
  | "Cancelled"
  | "Completed";

export interface StoredAppointment {
  id: string;
  ref: string;
  service: string;
  dentist: string;
  date: string;
  time: string;
  duration: string;
  patientName: string;
  email: string;
  phone: string;
  insurer: string;
  notes: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface StoredPatientProfile {
  fullName: string;
  email: string;
  phone: string;
  insurer: string;
  reminderChannel: string;
  createdAt: string;
}

const APPOINTMENTS_KEY = "clinicq_appointments_v1";
const PROFILE_KEY = "clinicq_patient_profile_v1";
const STORE_EVENT = "clinicq-store-update";

const EMPTY_APPOINTMENTS: StoredAppointment[] = [];
let cachedAppointmentsRaw: string | null = null;
let cachedAppointmentsVal: StoredAppointment[] = EMPTY_APPOINTMENTS;

let cachedProfileRaw: string | null = null;
let cachedProfileVal: StoredPatientProfile | null = null;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function notifyStoreUpdate(): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new Event(STORE_EVENT));
}

export function subscribeBookingStore(callback: () => void): () => void {
  if (!isBrowser()) return () => {};
  window.addEventListener(STORE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(STORE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function getStoredAppointments(): StoredAppointment[] {
  if (!isBrowser()) return EMPTY_APPOINTMENTS;
  try {
    const raw = window.localStorage.getItem(APPOINTMENTS_KEY);
    if (raw === cachedAppointmentsRaw) return cachedAppointmentsVal;
    cachedAppointmentsRaw = raw;
    if (!raw) {
      cachedAppointmentsVal = EMPTY_APPOINTMENTS;
      return cachedAppointmentsVal;
    }
    const parsed = JSON.parse(raw);
    cachedAppointmentsVal = Array.isArray(parsed) ? parsed : EMPTY_APPOINTMENTS;
    return cachedAppointmentsVal;
  } catch {
    return EMPTY_APPOINTMENTS;
  }
}

export function getServerAppointmentsSnapshot(): StoredAppointment[] {
  return EMPTY_APPOINTMENTS;
}

export function saveStoredAppointments(items: StoredAppointment[]): void {
  if (!isBrowser()) return;
  try {
    const raw = JSON.stringify(items);
    window.localStorage.setItem(APPOINTMENTS_KEY, raw);
    cachedAppointmentsRaw = raw;
    cachedAppointmentsVal = items;
    notifyStoreUpdate();
  } catch {
    // Ignore storage quota errors
  }
}

export function getStoredProfile(): StoredPatientProfile | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (raw === cachedProfileRaw) return cachedProfileVal;
    cachedProfileRaw = raw;
    if (!raw) {
      cachedProfileVal = null;
      return null;
    }
    cachedProfileVal = JSON.parse(raw) as StoredPatientProfile;
    return cachedProfileVal;
  } catch {
    return null;
  }
}

export function getServerProfileSnapshot(): StoredPatientProfile | null {
  return null;
}

export function saveOrLinkPatientProfile(input: {
  fullName: string;
  email: string;
  phone: string;
  insurer: string;
}): { profile: StoredPatientProfile; isNew: boolean } {
  const existing = getStoredProfile();
  const normalizedEmail = input.email.trim().toLowerCase();
  const isNew =
    !existing || existing.email.trim().toLowerCase() !== normalizedEmail;

  const profile: StoredPatientProfile = {
    fullName: input.fullName.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    insurer: input.insurer || "Self-pay",
    reminderChannel: existing?.reminderChannel || "Email & SMS",
    createdAt: existing?.createdAt || new Date().toISOString(),
  };

  if (isBrowser()) {
    try {
      const raw = JSON.stringify(profile);
      window.localStorage.setItem(PROFILE_KEY, raw);
      cachedProfileRaw = raw;
      cachedProfileVal = profile;
      notifyStoreUpdate();
    } catch {
      // Ignore storage quota errors
    }
  }

  return { profile, isNew };
}

export function isSlotTaken(
  dentist: string,
  date: string,
  time: string,
  appointments: StoredAppointment[]
): boolean {
  return appointments.some((apt) => {
    if (apt.status === "Cancelled") return false;
    if (apt.date !== date || apt.time !== time) return false;
    if (dentist === "First available clinician") return false;
    return (
      apt.dentist.toLowerCase() === dentist.toLowerCase() ||
      apt.dentist === "First available clinician"
    );
  });
}

export function generateBookingRef(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CQ-${num}`;
}
