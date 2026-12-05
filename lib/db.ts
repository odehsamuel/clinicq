import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";

export type AppointmentStatus =
  | "Confirmed"
  | "Rescheduled"
  | "Cancelled"
  | "Completed";

export interface PatientRecord {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  dob: string | null;
  insurer: string;
  reminder_channel: string;
  password_hash: string | null;
  allergies: string;
  medications: string;
  comfort_prefs: string;
  emergency_contact: string;
  created_at: string;
}

export interface AppointmentRecord {
  id: string;
  ref: string;
  patient_id: string | null;
  patient_name: string;
  email: string;
  phone: string;
  insurer: string;
  service: string;
  dentist: string;
  date: string;
  time: string;
  duration: string;
  notes: string;
  status: AppointmentStatus;
  created_at: string;
}

export interface StaffUserRecord {
  id: string;
  email: string;
  name: string;
  role: string;
  password_hash: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "clinicq.db");

declare global {
  var __clinicqDb: DatabaseSync | undefined;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS patients (
      id TEXT PRIMARY KEY,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      phone TEXT NOT NULL,
      dob TEXT,
      insurer TEXT NOT NULL DEFAULT 'Self-pay',
      reminder_channel TEXT NOT NULL DEFAULT 'Email & SMS',
      password_hash TEXT,
      allergies TEXT NOT NULL DEFAULT 'None known',
      medications TEXT NOT NULL DEFAULT 'None',
      comfort_prefs TEXT NOT NULL DEFAULT 'Noise-canceling headphones; prefer step-by-step explanation',
      emergency_contact TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      ref TEXT NOT NULL UNIQUE,
      patient_id TEXT REFERENCES patients(id) ON DELETE SET NULL,
      patient_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      insurer TEXT NOT NULL DEFAULT 'Self-pay',
      service TEXT NOT NULL,
      dentist TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      duration TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Confirmed',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_appointments_slot
      ON appointments(date, time, dentist, status);

    CREATE TABLE IF NOT EXISTS staff_users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      password_hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      subject_id TEXT NOT NULL,
      email TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

function seedInitialData(db: DatabaseSync): void {
  const staffCount = db
    .prepare("SELECT COUNT(*) as count FROM staff_users")
    .get() as { count: number };

  if (staffCount.count === 0) {
    db.prepare(
      `INSERT INTO staff_users (id, email, name, role, password_hash)
       VALUES (?, ?, ?, ?, ?)`
    ).run(
      "staff-1",
      "reception@clinicqdental.com",
      "ClinicQ Reception",
      "Practice Reception",
      hashPassword("AdminClinicQ2026!")
    );
  }

  const patientCount = db
    .prepare("SELECT COUNT(*) as count FROM patients")
    .get() as { count: number };

  if (patientCount.count === 0) {
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO patients (
        id, first_name, last_name, email, phone, dob, insurer,
        reminder_channel, password_hash, allergies, medications,
        comfort_prefs, emergency_contact, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      "pat-demo-1",
      "Alex",
      "Morgan",
      "alex.morgan@example.com",
      "(020) 7946 0518",
      "1991-04-18",
      "Bupa Global",
      "Email & SMS",
      hashPassword("ClinicQ2026!"),
      "None known",
      "None",
      "Noise-canceling headphones; prefer step-by-step explanation",
      "Sam Morgan · (020) 7946 0412",
      now
    );

    const insertApt = db.prepare(
      `INSERT INTO appointments (
        id, ref, patient_id, patient_name, email, phone, insurer,
        service, dentist, date, time, duration, notes, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    insertApt.run(
      "apt-101",
      "CQ-2048",
      "pat-demo-1",
      "Alex Morgan",
      "alex.morgan@example.com",
      "(020) 7946 0518",
      "Bupa Global",
      "Comprehensive Check-up & 3D Scans",
      "Dr. Sarah Jenkins",
      "Thursday, 12 December",
      "10:30",
      "45 min",
      "Suite 2 · Digital iTero scan & routine periodontal review",
      "Confirmed",
      now
    );

    insertApt.run(
      "apt-094",
      "CQ-1812",
      "pat-demo-1",
      "Alex Morgan",
      "alex.morgan@example.com",
      "(020) 7946 0518",
      "Bupa Global",
      "Hygiene Therapy & Airflow® Polishing",
      "Hannah Patel",
      "14 June 2026",
      "09:30",
      "45 min",
      "No active caries; mild coffee staining lifted.",
      "Completed",
      now
    );

    insertApt.run(
      "apt-seed-1",
      "CQ-1904",
      null,
      "Chinedu Thomas",
      "chinedu.t@example.com",
      "(020) 7946 0311",
      "Bupa Global",
      "Comprehensive Check-up & 3D Scans",
      "Dr. Sarah Jenkins",
      "Thursday, 12 December",
      "09:00",
      "45 min",
      "Routine 6-month check-up · Bupa Global",
      "Confirmed",
      now
    );

    insertApt.run(
      "apt-seed-2",
      "CQ-1908",
      null,
      "Timothy Audu",
      "timothy.a@example.com",
      "(020) 7946 0419",
      "Self-pay",
      "Biomimetic Tooth-Colored Fillings",
      "Dr. Marcus Vance",
      "Friday, 13 December",
      "10:00",
      "60 min",
      "Cancelled >24h ahead",
      "Cancelled",
      now
    );
  }
}

export function getDb(): DatabaseSync {
  if (!globalThis.__clinicqDb) {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const db = new DatabaseSync(DB_PATH);
    initSchema(db);
    seedInitialData(db);
    globalThis.__clinicqDb = db;
  }
  return globalThis.__clinicqDb;
}

export function generateBookingRef(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CQ-${num}`;
}

export function checkSlotConflict(
  db: DatabaseSync,
  dentist: string,
  date: string,
  time: string,
  excludeId?: string
): boolean {
  if (dentist === "First available clinician") {
    return false;
  }
  const rows = db
    .prepare(
      `SELECT id, dentist FROM appointments
       WHERE date = ? AND time = ? AND status != 'Cancelled'`
    )
    .all(date, time) as Array<{ id: string; dentist: string }>;

  return rows.some((row) => {
    if (excludeId && row.id === excludeId) return false;
    return (
      row.dentist.toLowerCase() === dentist.toLowerCase() ||
      row.dentist === "First available clinician"
    );
  });
}
