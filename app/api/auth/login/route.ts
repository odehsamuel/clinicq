import { NextResponse } from "next/server";
import { getDb, verifyPassword, type PatientRecord } from "@/lib/db";
import {
  buildCookieOptions,
  createSession,
  PATIENT_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const email = body.email?.trim();
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const patient = db
      .prepare("SELECT * FROM patients WHERE email = ?")
      .get(email) as unknown as PatientRecord | undefined;

    if (
      !patient ||
      !patient.password_hash ||
      !verifyPassword(password, patient.password_hash)
    ) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const { token, expiresAt } = createSession(
      "patient",
      patient.id,
      patient.email
    );

    const response = NextResponse.json({
      patient: {
        id: patient.id,
        firstName: patient.first_name,
        lastName: patient.last_name,
        email: patient.email,
      },
    });

    response.cookies.set(
      PATIENT_COOKIE_NAME,
      token,
      buildCookieOptions(expiresAt)
    );
    return response;
  } catch (error) {
    console.error("POST /api/auth/login failed:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
