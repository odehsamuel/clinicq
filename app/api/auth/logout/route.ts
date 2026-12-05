import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { deleteSession, PATIENT_COOKIE_NAME } from "@/lib/auth";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(PATIENT_COOKIE_NAME)?.value;
  deleteSession(token);

  const response = NextResponse.json({ ok: true });
  response.cookies.delete(PATIENT_COOKIE_NAME);
  return response;
}
