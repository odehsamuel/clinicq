import { NextResponse } from "next/server";
import { getDb, hashPassword, type PatientRecord } from "@/lib/db";
import {
  buildCookieOptions,
  createSession,
  PATIENT_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      firstName?: string;
      lastName?: string;
      email?: string;
      phone?: string;
      dob?: string;
      password?: string;
    };

    const firstName = body.firstName?.trim();
    const lastName = body.lastName?.trim();
    const email = body.email?.trim();
    const phone = body.phone?.trim();
    const dob = body.dob?.trim() || null;
    const password = body.password || "";

    if (!firstName || !lastName || !email || !phone || password.length < 8) {
      return NextResponse.json(
        { error: "Please complete all required fields (min. 8-char password)." },
        { status: 400 }
      );
    }

    const db = getDb();
    const existing = db
      .prepare("SELECT * FROM patients WHERE email = ?")
      .get(email) as unknown as PatientRecord | undefined;

    if (existing && existing.password_hash) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    let patientId: string;

    if (existing) {
      // Upgrade auto-created profile from /book with their new password
      patientId = existing.id;
      db.prepare(
        `UPDATE patients
         SET first_name = ?, last_name = ?, phone = ?, dob = COALESCE(?, dob), password_hash = ?
         WHERE id = ?`
      ).run(firstName, lastName, phone, dob, passwordHash, patientId);
    } else {
      patientId = `pat-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      db.prepare(
        `INSERT INTO patients (
          id, first_name, last_name, email, phone, dob, password_hash, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        patientId,
        firstName,
        lastName,
        email,
        phone,
        dob,
        passwordHash,
        new Date().toISOString()
      );
    }

    const { token, expiresAt } = createSession("patient", patientId, email);
    const response = NextResponse.json(
      { patient: { id: patientId, firstName, lastName, email } },
      { status: 201 }
    );
    response.cookies.set(
      PATIENT_COOKIE_NAME,
      token,
      buildCookieOptions(expiresAt)
    );
    return response;
  } catch (error) {
    console.error("POST /api/auth/signup failed:", error);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
