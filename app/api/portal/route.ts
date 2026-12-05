import { NextResponse } from "next/server";
import { getDb, type AppointmentRecord } from "@/lib/db";
import { getPatientSession } from "@/lib/auth";

export async function GET() {
  const auth = await getPatientSession();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const appointments = db
    .prepare(
      `SELECT * FROM appointments
       WHERE patient_id = ? OR LOWER(email) = LOWER(?)
       ORDER BY created_at DESC`
    )
    .all(auth.patient.id, auth.patient.email) as unknown as AppointmentRecord[];

  return NextResponse.json({
    patient: {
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
    },
    appointments,
  });
}

export async function PATCH(request: Request) {
  const auth = await getPatientSession();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    firstName?: string;
    lastName?: string;
    phone?: string;
    insurer?: string;
    reminderChannel?: string;
    allergies?: string;
    medications?: string;
    comfortPrefs?: string;
    emergencyContact?: string;
  };

  const db = getDb();
  db.prepare(
    `UPDATE patients SET
      first_name = COALESCE(?, first_name),
      last_name = COALESCE(?, last_name),
      phone = COALESCE(?, phone),
      insurer = COALESCE(?, insurer),
      reminder_channel = COALESCE(?, reminder_channel),
      allergies = COALESCE(?, allergies),
      medications = COALESCE(?, medications),
      comfort_prefs = COALESCE(?, comfort_prefs),
      emergency_contact = COALESCE(?, emergency_contact)
     WHERE id = ?`
  ).run(
    body.firstName?.trim() ?? null,
    body.lastName?.trim() ?? null,
    body.phone?.trim() ?? null,
    body.insurer?.trim() ?? null,
    body.reminderChannel?.trim() ?? null,
    body.allergies?.trim() ?? null,
    body.medications?.trim() ?? null,
    body.comfortPrefs?.trim() ?? null,
    body.emergencyContact?.trim() ?? null,
    auth.patient.id
  );

  return NextResponse.json({ ok: true });
}
