import { NextResponse } from "next/server";
import { getDb, verifyPassword, type StaffUserRecord } from "@/lib/db";
import {
  ADMIN_COOKIE_NAME,
  buildCookieOptions,
  createSession,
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
    const staff = db
      .prepare("SELECT * FROM staff_users WHERE email = ?")
      .get(email) as unknown as StaffUserRecord | undefined;

    if (!staff || !verifyPassword(password, staff.password_hash)) {
      return NextResponse.json(
        { error: "Invalid staff credentials." },
        { status: 401 }
      );
    }

    const { token, expiresAt } = createSession("admin", staff.id, staff.email);
    const response = NextResponse.json({
      staff: { id: staff.id, name: staff.name, role: staff.role },
    });
    response.cookies.set(
      ADMIN_COOKIE_NAME,
      token,
      buildCookieOptions(expiresAt)
    );
    return response;
  } catch (error) {
    console.error("POST /api/admin/login failed:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
