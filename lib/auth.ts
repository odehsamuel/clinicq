import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb, type PatientRecord, type StaffUserRecord } from "@/lib/db";

export const PATIENT_COOKIE_NAME = "clinicq_patient_session";
export const ADMIN_COOKIE_NAME = "clinicq_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export interface SessionInfo {
  token: string;
  role: "patient" | "admin";
  subjectId: string;
  email: string;
}

export function createSession(
  role: "patient" | "admin",
  subjectId: string,
  email: string
): { token: string; expiresAt: Date } {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("hex");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);

  db.prepare(
    `INSERT INTO sessions (token, role, subject_id, email, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(token, role, subjectId, email, expiresAt.toISOString(), now.toISOString());

  return { token, expiresAt };
}

export function deleteSession(token: string | undefined): void {
  if (!token) return;
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

function getValidSession(
  token: string | undefined,
  expectedRole: "patient" | "admin"
): SessionInfo | null {
  if (!token) return null;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT token, role, subject_id, email, expires_at
       FROM sessions WHERE token = ? AND role = ?`
    )
    .get(token, expectedRole) as
    | {
        token: string;
        role: "patient" | "admin";
        subject_id: string;
        email: string;
        expires_at: string;
      }
    | undefined;

  if (!row) return null;

  if (new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }

  return {
    token: row.token,
    role: row.role,
    subjectId: row.subject_id,
    email: row.email,
  };
}

export async function getPatientSession(): Promise<{
  session: SessionInfo;
  patient: PatientRecord;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(PATIENT_COOKIE_NAME)?.value;
  const session = getValidSession(token, "patient");
  if (!session) return null;

  const db = getDb();
  const patient = db
    .prepare("SELECT * FROM patients WHERE id = ?")
    .get(session.subjectId) as PatientRecord | undefined;

  if (!patient) return null;
  return { session, patient };
}

export async function getAdminSession(): Promise<{
  session: SessionInfo;
  staff: StaffUserRecord;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const session = getValidSession(token, "admin");
  if (!session) return null;

  const db = getDb();
  const staff = db
    .prepare("SELECT * FROM staff_users WHERE id = ?")
    .get(session.subjectId) as StaffUserRecord | undefined;

  if (!staff) return null;
  return { session, staff };
}

export function buildCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  };
}
