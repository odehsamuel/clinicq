import type { Metadata } from "next";
import PatientAuthShell from "@/components/PatientAuthShell";
import PatientSignupForm from "@/components/PatientSignupForm";

export const metadata: Metadata = {
  title: "Create Patient Account | ClinicQ",
  description:
    "Set up your ClinicQ Dental Studio patient profile to manage bookings, complete paperless intake forms, and receive appointment reminders.",
};

export default function PatientSignupPage() {
  return (
    <PatientAuthShell
      eyebrow="New Patient Setup"
      title="Set up your patient portal."
      description="Create a ClinicQ profile ahead of your visit to complete paperless medical history forms from home and manage all your appointments in one place."
      highlights={[
        "Fast paperless medical history check-in before arrival",
        "Instant SMS & email confirmations with calendar files",
        "Manage family or follow-up hygiene visits effortlessly",
      ]}
    >
      <PatientSignupForm />
    </PatientAuthShell>
  );
}
