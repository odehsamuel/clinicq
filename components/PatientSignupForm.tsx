"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";

const inputClassName =
  "w-full min-h-[44px] px-3.5 py-2.5 text-sm text-clinic-slate bg-white border border-clinic-gray/30 rounded-xl placeholder:text-clinic-gray/60 focus:outline-none focus:border-clinic-brand focus:ring-2 focus:ring-clinic-brand/15 transition-colors";

export default function PatientSignupForm() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!firstName.trim() || !lastName.trim()) {
      setError("Please enter your first and last name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!phone.trim()) {
      setError("Please provide a phone number for appointment reminders.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!consent) {
      setError("Please confirm the patient privacy and reminder consent.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          dob: dob || undefined,
          password,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to create account.");
        return;
      }

      router.push("/portal");
      router.refresh();
    } catch {
      setError("Network error while creating your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="space-y-1.5 pb-2 border-b border-clinic-gray/15">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-clinic-brand">
          Create your patient account
        </h2>
        <p className="text-xs sm:text-sm text-clinic-gray">
          Takes less than a minute. Keep your visits, forms, and receipts in one place.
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="signup-first-name"
            className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
          >
            First name
          </label>
          <input
            id="signup-first-name"
            name="firstName"
            type="text"
            autoComplete="given-name"
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Alex"
            className={inputClassName}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="signup-last-name"
            className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
          >
            Last name
          </label>
          <input
            id="signup-last-name"
            name="lastName"
            type="text"
            autoComplete="family-name"
            required
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Morgan"
            className={inputClassName}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="signup-email"
            className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
          >
            Email address
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputClassName}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="signup-phone"
            className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
          >
            Mobile number
          </label>
          <input
            id="signup-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(020) 7946 0000"
            className={inputClassName}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="signup-dob"
          className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
        >
          Date of birth{" "}
          <span className="text-clinic-gray font-normal">(optional)</span>
        </label>
        <input
          id="signup-dob"
          name="dob"
          type="date"
          value={dob}
          onChange={(e) => setDob(e.target.value)}
          className={inputClassName}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="signup-password"
            className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 8 characters"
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

        <div className="space-y-1.5">
          <label
            htmlFor="signup-confirm-password"
            className="block text-xs font-mono uppercase tracking-wider text-clinic-brand font-medium"
          >
            Confirm password
          </label>
          <input
            id="signup-confirm-password"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
            className={inputClassName}
          />
        </div>
      </div>

      <label className="flex items-start gap-2.5 text-xs text-clinic-slate/85 leading-relaxed cursor-pointer select-none pt-1">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 w-4 h-4 rounded border-clinic-gray/40 text-clinic-brand focus:ring-clinic-CTA shrink-0"
        />
        <span>
          I agree to receive appointment confirmations and reminders by email or
          SMS and accept ClinicQ&apos;s patient privacy notice.
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold bg-clinic-CTA text-white hover:bg-[#e85b3c] disabled:opacity-60 border border-clinic-CTA rounded-xl shadow-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-clinic-CTA focus-visible:outline-offset-2"
      >
        <span>{submitting ? "Creating account..." : "Create patient account"}</span>
        <ArrowRight className="w-4 h-4" />
      </button>

      <div className="pt-4 border-t border-clinic-gray/15 text-center sm:text-left text-xs sm:text-sm text-clinic-gray">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-clinic-brand hover:text-clinic-CTA underline underline-offset-4 decoration-clinic-gray/40 transition-colors"
        >
          Sign in instead &rarr;
        </Link>
      </div>
    </form>
  );
}
