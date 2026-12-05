import { NextResponse } from "next/server";
import {
  checkSlotConflict,
  getDb,
  type AppointmentRecord,
  type AppointmentStatus,
} from "@/lib/db";
import { getAdminSession, getPatientSession } from "@/lib/auth";

const VALID_STATUSES: AppointmentStatus[] = [
  "Confirmed",
  "Rescheduled",
  "Cancelled",
  "Completed",
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const admin = await getAdminSession();
  const patientAuth = await getPatientSession();

  if (!admin && !patientAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM appointments WHERE id = ?")
    .get(id) as unknown as AppointmentRecord | undefined;

  if (!existing) {
    return NextResponse.json(
      { error: "Appointment not found." },
      { status: 404 }
    );
  }

  // Patients can only modify their own appointments
  if (
    !admin &&
    patientAuth &&
    existing.patient_id !== patientAuth.patient.id &&
    existing.email.toLowerCase() !== patientAuth.patient.email.toLowerCase()
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as {
    status?: AppointmentStatus;
    date?: string;
    time?: string;
  };

  const nextStatus = body.status ?? existing.status;
  if (!VALID_STATUSES.includes(nextStatus)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const nextDate = body.date?.trim() || existing.date;
  const nextTime = body.time?.trim() || existing.time;

  if (
    nextStatus !== "Cancelled" &&
    (nextDate !== existing.date || nextTime !== existing.time) &&
    checkSlotConflict(db, existing.dentist, nextDate, nextTime, existing.id)
  ) {
    return NextResponse.json(
      { error: "That time slot is no longer available." },
      { status: 409 }
    );
  }

  db.prepare(
    `UPDATE appointments SET status = ?, date = ?, time = ? WHERE id = ?`
  ).run(nextStatus, nextDate, nextTime, id);

  const updated = db
    .prepare("SELECT * FROM appointments WHERE id = ?")
    .get(id) as unknown as AppointmentRecord;

  return NextResponse.json({ appointment: updated });
}
