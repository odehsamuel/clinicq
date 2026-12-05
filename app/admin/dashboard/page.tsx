import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDb, type AppointmentRecord } from "@/lib/db";
import AdminDashboardView from "@/components/AdminDashboardView";

export const metadata: Metadata = {
  title: "Admin Dashboard | ClinicQ",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  const db = getDb();
  const rawAppointments = db
    .prepare("SELECT * FROM appointments ORDER BY created_at DESC")
    .all() as unknown as AppointmentRecord[];
  const appointments = rawAppointments.map((row) => ({ ...row }));

  return (
    <AdminDashboardView
      initialAppointments={appointments}
      staffName={admin.staff.name}
    />
  );
}
