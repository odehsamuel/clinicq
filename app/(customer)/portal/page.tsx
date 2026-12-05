import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPatientSession } from "@/lib/auth";
import { getDb, type AppointmentRecord } from "@/lib/db";
import PatientPortalView from "@/components/PatientPortalView";

export const metadata: Metadata = {
  title: "Patient Portal | ClinicQ",
  description:
    "View upcoming and past dental visits, reschedule appointments, update your medical intake form, and download itemized insurance receipts.",
};

export const dynamic = "force-dynamic";

interface PatientPortalPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function PatientPortalPage({
  searchParams,
}: PatientPortalPageProps) {
  const auth = await getPatientSession();
  if (!auth) {
    redirect("/login");
  }

  const { tab } = await searchParams;
  const db = getDb();
  const rawAppointments = db
    .prepare(
      `SELECT * FROM appointments
       WHERE patient_id = ? OR LOWER(email) = LOWER(?)
       ORDER BY created_at DESC`
    )
    .all(auth.patient.id, auth.patient.email) as unknown as AppointmentRecord[];
  const appointments = rawAppointments.map((row) => ({ ...row }));

  return (
    <PatientPortalView
      initialTab={tab}
      initialPatient={{
        id: auth.patient.id,
        firstName: auth.patient.first_name,
        lastName: auth.patient.last_name,
        email: auth.patient.email,
        phone: auth.patient.phone,
        insurer: auth.patient.insurer,
        reminderChannel: auth.patient.reminder_channel,
        allergies: auth.patient.allergies,
        medications: auth.patient.medications,
        comfortPrefs: auth.patient.comfort_prefs,
        emergencyContact: auth.patient.emergency_contact,
      }}
      initialAppointments={appointments}
    />
  );
}
