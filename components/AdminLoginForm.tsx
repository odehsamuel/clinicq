"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck } from "lucide-react";

const inputClassName =
  "w-full min-h-[44px] px-3.5 py-2.5 text-sm text-clinic-slate bg-white border border-clinic-gray/30 rounded-xl placeholder:text-clinic-gray/60 focus:outline-none focus:border-clinic-brand focus:ring-2 focus:ring-clinic-brand/15 transition-colors";

export default function AdminLoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [showResetHelp, setShowResetHelp] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [showStaffNote, setShowStaffNote] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your clinic email.");
      return;
    }
    if (!password) {
      setError("Please enter your staff password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid staff credentials.");
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-clinic-bg text-clinic-slate flex flex-col justify-between px-4 py-8 sm:py-12">
      <div className="max-w-md w-full mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-clinic-gray hover:text-clinic-brand transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to ClinicQ</span>
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto my-8 bg-white/95 border border-clinic-gray/20 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-2 border-b border-clinic-gray/15 pb-5">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="font-serif text-2xl font-semibold tracking-tight text-clinic-brand"
            >
              Clinic<span className="text-clinic-CTA">Q</span>
            </Link>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-clinic-brand bg-clinic-brand/5 border border-clinic-brand/15 px-2.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5 text-clinic-CTA" />
              <span>Staff Access</span>
            </span>
          </div>

          <h1 className="font-serif text-2xl font-semibold text-clinic-brand pt-2">
            Reception &amp; Clinician Sign In
          </h1>
          <p className="text-xs sm:text-sm text-clinic-gray leading-relaxed">
            Access the studio schedule, patient check-ins, and daily triage desk.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-clinic-danger/10 border border-clinic-danger/25 text-xs sm:text-sm text-clinic-danger font-medium"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="staff-email"
              className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
            >
              Clinic email
            </label>
            <input
              id="staff-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="reception@clinicqdental.com"
              className={inputClassName}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="staff-password"
                className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setShowResetHelp((prev) => !prev);
                  setResetSent(false);
                }}
                className="text-xs font-medium text-clinic-gray hover:text-clinic-CTA underline underline-offset-4 cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            <div className="relative">
              <input
                id="staff-password"
                type={isPasswordVisible ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter staff password"
                className={`${inputClassName} pr-11`}
              />
              <button
                type="button"
                onClick={() => setIsPasswordVisible((prev) => !prev)}
                aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-clinic-gray hover:text-clinic-brand rounded-lg cursor-pointer"
              >
                {isPasswordVisible ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {showResetHelp && (
            <div className="p-3.5 rounded-xl bg-clinic-brand/[0.03] border border-clinic-brand/15 space-y-2 text-xs text-clinic-slate">
              {resetSent ? (
                <p className="text-emerald-700 font-medium">
                  A staff reset request has been logged for{" "}
                  <span className="font-mono">{email || "your account"}</span>.
                </p>
              ) : (
                <>
                  <p className="text-clinic-gray leading-relaxed">
                    Request a password reset link or contact the Practice
                    Manager for a temporary PIN.
                  </p>
                  <button
                    type="button"
                    onClick={() => setResetSent(true)}
                    className="font-semibold text-clinic-brand hover:text-clinic-CTA underline underline-offset-4 cursor-pointer"
                  >
                    Send reset request &rarr;
                  </button>
                </>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold bg-clinic-brand text-clinic-bg hover:bg-clinic-slate disabled:opacity-60 border border-clinic-brand rounded-xl shadow-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-clinic-CTA focus-visible:outline-offset-2"
          >
            <span>
              {submitting ? "Signing in..." : "Open Reception Dashboard"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-[11px] font-mono text-clinic-gray bg-clinic-bg/80 border border-clinic-gray/15 rounded-xl px-3 py-2">
            Demo staff: <span className="text-clinic-brand">reception@clinicqdental.com</span> ·{" "}
            <span className="text-clinic-brand">AdminClinicQ2026!</span>
          </p>
        </form>

        <div className="pt-4 border-t border-clinic-gray/15 space-y-2 text-xs text-clinic-gray">
          <button
            type="button"
            onClick={() => setShowStaffNote((prev) => !prev)}
            className="font-medium text-clinic-brand hover:text-clinic-CTA underline underline-offset-4 cursor-pointer"
          >
            New clinician or reception staff?
          </button>

          {showStaffNote && (
            <p className="leading-relaxed bg-clinic-bg/80 p-3 rounded-xl border border-clinic-gray/15">
              Staff accounts are provisioned by the Practice Manager for
              clinical data protection—public sign-up is disabled. Ask reception
              lead or email{" "}
              <span className="font-mono text-clinic-brand">
                appointments@clinicqdental.com
              </span>{" "}
              for your invite link.
            </p>
          )}

          <p className="pt-1">
            Looking for your own appointments?{" "}
            <Link
              href="/login"
              className="font-medium text-clinic-brand hover:text-clinic-CTA underline underline-offset-4"
            >
              Go to Patient Portal &rarr;
            </Link>
          </p>
        </div>
      </div>

      <div className="max-w-md w-full mx-auto text-center text-[11px] font-mono text-clinic-gray">
        ClinicQ Dental Studio · Harley Street, Marylebone
      </div>
    </div>
  );
}
