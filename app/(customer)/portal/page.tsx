import type { Metadata } from "next";
import PatientPortalView from "@/components/PatientPortalView";

export const metadata: Metadata = {
  title: "Patient Portal | ClinicQ",
  description:
    "View upcoming and past dental visits, reschedule appointments, update your medical intake form, and download itemized insurance receipts.",
};

interface PatientPortalPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function PatientPortalPage({
  searchParams,
}: PatientPortalPageProps) {
  const { tab } = await searchParams;
  return <PatientPortalView initialTab={tab} />;
}
