import type { Metadata } from "next";
import AdminDashboardView from "@/components/AdminDashboardView";

export const metadata: Metadata = {
  title: "Admin Dashboard | ClinicQ",
  robots: { index: false, follow: false },
};

export default function AdminDashboard() {
  return <AdminDashboardView />;
}
