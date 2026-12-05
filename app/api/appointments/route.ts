import { NextResponse } from "next/server";
import {
  checkSlotConflict,
  generateBookingRef,
  getDb,
  type AppointmentRecord,
} from "@/lib/db";
import {
  buildCookieOptions,
  createSession,
  getAdminSession,
  getPatientSession,
  PATIENT_COOKIE_NAME,
} from "@/lib/auth";

export async function GET() {
  const db = getDb();
  const admin = await getAdminSession();

  if (admin) {
    const appointments = db
      .prepare("SELECT * FROM appointments ORDER BY created_at DESC")
      .all() as unknown as AppointmentRecord[];
    return NextResponse.json({ appointments });
  }

  // Public view: only return taken slot coordinates (no patient PII)
  const takenSlots = db
    .prepare(
      `SELECT dentist, date, time FROM appointments WHERE status != 'Cancelled'`
    )
    .all() as Array<{ dentist: string; date: string; time: string }>;

  return NextResponse.json({ takenSlots });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      service?: string;
      dentist?: string;
      date?: string;
      time?: string;
      duration?: string;
      firstName?: string;
      lastName?: string;
      email?: string;
      phone?: string;
      insurer?: string;
      notes?: string;
    };

    const service = body.service?.trim();
    const dentist = body.dentist?.trim();
    const date = body.date?.trim();
    const time = body.time?.trim();
    const firstName = body.firstName?.trim();
    const lastName = body.lastName?.trim();
    const email = body.email?.trim();
    const phone = body.phone?.trim();

    if (
      !service ||
      !dentist ||
      !date ||
      !time ||
      !firstName ||
      !lastName ||
      !email ||
      !phone
    ) {
      return NextResponse.json(
        { error: "Missing required booking fields." },
        { status: 400 }
      );
    }

    const db = getDb();
    const now = new Date().toISOString();
    const fullName = `${firstName} ${lastName}`;
    const insurer = body.insurer?.trim() || "Self-pay";
    const notes = body.notes?.trim() || "Online reservation · Suite check-in";
    const duration = body.duration?.trim() || "45 min";

    db.exec("BEGIN IMMEDIATE");
    try {
      if (checkSlotConflict(db, dentist, date, time)) {
        db.exec("ROLLBACK");
        return NextResponse.json(
          {
            error: `The ${time} slot on ${date} with ${dentist} was just reserved. Please select another open time.`,
          },
          { status: 409 }
        );
      }

      // Auto-create or link patient profile
      const existingPatient = db
        .prepare("SELECT id FROM patients WHERE email = ?")
        .get(email) as { id: string } | undefined;

      let patientId: string;
      let isNewProfile = false;

      if (existingPatient) {
        patientId = existingPatient.id;
      } else {
        isNewProfile = true;
        patientId = `pat-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        db.prepare(
          `INSERT INTO patients (
            id, first_name, last_name, email, phone, insurer, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).run(patientId, firstName, lastName, email, phone, insurer, now);
      }

      const id = `apt-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const ref = generateBookingRef();

      db.prepare(
        `INSERT INTO appointments (
          id, ref, patient_id, patient_name, email, phone, insurer,
          service, dentist, date, time, duration, notes, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', ?)`
      ).run(
        id,
        ref,
        patientId,
        fullName,
        email,
        phone,
        insurer,
        service,
        dentist,
        date,
        time,
        duration,
        notes,
        now
      );

      db.exec("COMMIT");

      const appointment = db
        .prepare("SELECT * FROM appointments WHERE id = ?")
        .get(id) as unknown as AppointmentRecord;

      const response = NextResponse.json(
        { appointment, isNewProfile },
        { status: 201 }
      );

      // If no patient session is active yet, sign this patient in so /portal works immediately
      const existingSession = await getPatientSession();
      if (!existingSession) {
        const { token, expiresAt } = createSession("patient", patientId, email);
        response.cookies.set(
          PATIENT_COOKIE_NAME,
          token,
          buildCookieOptions(expiresAt)
        );
      }

      return response;
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  } catch (error) {
    console.error("POST /api/appointments failed:", error);
    return NextResponse.json(
      { error: "Unable to complete booking right now." },
      { status: 500 }
    );
  }
}
