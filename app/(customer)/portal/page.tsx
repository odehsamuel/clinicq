import type { Metadata } from "next";
import PatientPortalView from "@/components/PatientPortalView";

export const metadata: Metadata = {
  title: "Patient Portal | ClinicQ",
  description:
    "View upcoming and past dental visits, reschedule appointments, update your medical intake form, and download itemized insurance receipts.",
};

export default function PatientPortalPage() {
  return <PatientPortalView />;
}
