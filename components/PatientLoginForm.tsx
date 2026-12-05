"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";

const inputClassName =
  "w-full min-h-[44px] px-3.5 py-2.5 text-sm text-clinic-slate bg-white border border-clinic-gray/30 rounded-xl placeholder:text-clinic-gray/60 focus:outline-none focus:border-clinic-brand focus:ring-2 focus:ring-clinic-brand/15 transition-colors";

export default function PatientLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberDevice, setRememberDevice] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showResetHelp, setShowResetHelp] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        return;
      }

      router.push("/portal");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="space-y-1.5 pb-2 border-b border-clinic-gray/15">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-clinic-brand">
          Sign in to your portal
        </h2>
        <p className="text-xs sm:text-sm text-clinic-gray">
          Use the email address linked to your ClinicQ appointments.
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

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
          >
            Email address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex.morgan@example.com"
            className={inputClassName}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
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
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className={`${inputClassName} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-clinic-gray hover:text-clinic-brand rounded-lg cursor-pointer"
            >
              {showPassword ? (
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
                If an account exists for{" "}
                <span className="font-mono">{email || "your email"}</span>, a
                reset link has been queued.
              </p>
            ) : (
              <>
                <p className="text-clinic-gray leading-relaxed">
                  Enter your email above and request a one-time sign-in or
                  password reset link.
                </p>
                <button
                  type="button"
                  onClick={() => setResetSent(true)}
                  className="font-semibold text-clinic-brand hover:text-clinic-CTA underline underline-offset-4 cursor-pointer"
                >
                  Send reset link &rarr;
                </button>
              </>
            )}
          </div>
        )}

        <label className="flex items-center gap-2.5 text-xs sm:text-sm text-clinic-slate/85 cursor-pointer select-none pt-1">
          <input
            type="checkbox"
            checked={rememberDevice}
            onChange={(e) => setRememberDevice(e.target.checked)}
            className="w-4 h-4 rounded border-clinic-gray/40 text-clinic-brand focus:ring-clinic-CTA"
          />
          <span>Keep me signed in on this device</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold bg-clinic-brand text-clinic-bg hover:bg-clinic-slate disabled:opacity-60 border border-clinic-brand rounded-xl shadow-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-clinic-CTA focus-visible:outline-offset-2"
      >
        <span>{submitting ? "Signing in..." : "Sign in"}</span>
        <ArrowRight className="w-4 h-4" />
      </button>

      <p className="text-[11px] font-mono text-clinic-gray bg-clinic-bg/80 border border-clinic-gray/15 rounded-xl px-3 py-2">
        Demo patient: <span className="text-clinic-brand">alex.morgan@example.com</span> ·{" "}
        <span className="text-clinic-brand">ClinicQ2026!</span>
      </p>

      <div className="pt-4 border-t border-clinic-gray/15 text-center sm:text-left text-xs sm:text-sm text-clinic-gray">
        New to ClinicQ?{" "}
        <Link
          href="/signup"
          className="font-semibold text-clinic-brand hover:text-clinic-CTA underline underline-offset-4 decoration-clinic-gray/40 transition-colors"
        >
          Create a patient account &rarr;
        </Link>
      </div>
    </form>
  );
}
