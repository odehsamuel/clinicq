import type { Metadata } from "next";
import PatientAuthShell from "@/components/PatientAuthShell";
import PatientLoginForm from "@/components/PatientLoginForm";

export const metadata: Metadata = {
  title: "Patient Portal Login | ClinicQ",
  description:
    "Sign in to your ClinicQ patient portal to view upcoming dental visits, reschedule appointments, and download itemized insurance receipts.",
};

export default function PatientLoginPage() {
  return (
    <PatientAuthShell
      eyebrow="Patient Portal"
      title="Welcome back to your dental care."
      description="Sign in to review upcoming visits, reschedule appointments up to 24 hours ahead, or download itemized receipts for your health fund."
      highlights={[
        "View upcoming and past appointment records",
        "Reschedule or cancel without calling reception",
        "Download itemized receipts for Bupa, AXA & Aviva",
      ]}
    >
      <PatientLoginForm />
    </PatientAuthShell>
  );
}
