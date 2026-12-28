"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { subscribeEmail } from "@/app/actions/email-signup";
import { EMAIL_INTEREST_OPTIONS, EMAIL_ROLE_OPTIONS } from "@/lib/email-signup/roles";
import type { EmailSignupState } from "@/lib/email-signup/types";

const initialState: EmailSignupState = {
  success: false,
  error: null,
  fieldErrors: {},
};

const inputClass =
  "mt-2 w-full rounded-lg border border-accent-dim/30 bg-night-card px-4 py-3 text-white placeholder:text-zinc-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-50";

type EmailSignupFormProps = {
  /** Attribution tag (QR placement). Defaults to "web" on the server when omitted. */
  source?: string;
  /** "section" = homepage block with heading; "page" = bare form (used by /join). */
  variant?: "section" | "page";
};

export function EmailSignupForm({ source, variant = "section" }: EmailSignupFormProps) {
  const [state, formAction, isPending] = useActionState(subscribeEmail, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const [phone, setPhone] = useState("");

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setPhone("");
    }
  }, [state.success]);

  const form = (
    <form ref={formRef} action={formAction} className="mt-8 space-y-5" noValidate>
      {source ? <input type="hidden" name="source" value={source} /> : null}

      {state.success ? (
        <p
          className="rounded-lg border border-accent/40 bg-accent/10 px-4 py-3 text-center text-sm font-medium text-accent"
          role="status"
          aria-live="polite"
        >
          {state.alreadyOnList
            ? "You were already on the list. We updated your details."
            : "You\u2019re on the list. See you at the Xperience."}
        </p>
      ) : null}

      {state.error ? (
        <p
          className="rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-center text-sm text-red-200"
          role="alert"
          aria-live="assertive"
        >
          {state.error}
        </p>
      ) : null}

      <div>
        <label htmlFor="signup-name" className="block text-sm font-medium text-zinc-300">
          Name
        </label>
        <input
          id="signup-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          disabled={isPending}
          aria-invalid={Boolean(state.fieldErrors.name)}
          aria-describedby={state.fieldErrors.name ? "signup-name-error" : undefined}
          className={inputClass}
          placeholder="Your name"
        />
        {state.fieldErrors.name ? (
          <p id="signup-name-error" className="mt-1.5 text-sm text-red-400">
            {state.fieldErrors.name}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="signup-email" className="block text-sm font-medium text-zinc-300">
          Email
        </label>
        <input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          disabled={isPending}
          aria-invalid={Boolean(state.fieldErrors.email)}
          aria-describedby={state.fieldErrors.email ? "signup-email-error" : undefined}
          className={inputClass}
          placeholder="you@example.com"
        />
        {state.fieldErrors.email ? (
          <p id="signup-email-error" className="mt-1.5 text-sm text-red-400">
            {state.fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="signup-role" className="block text-sm font-medium text-zinc-300">
          Role
        </label>
        <select
          id="signup-role"
          name="role"
          required
          disabled={isPending}
          defaultValue=""
          aria-invalid={Boolean(state.fieldErrors.role)}
          aria-describedby={state.fieldErrors.role ? "signup-role-error" : undefined}
          className="mt-2 w-full rounded-lg border border-accent-dim/30 bg-night-card px-4 py-3 text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-50"
        >
          <option value="" disabled>
            Select one
          </option>
          {EMAIL_ROLE_OPTIONS.map((opt) => (
            <option key={opt} value={opt} className="bg-night-card">
              {opt}
            </option>
          ))}
        </select>
        {state.fieldErrors.role ? (
          <p id="signup-role-error" className="mt-1.5 text-sm text-red-400">
            {state.fieldErrors.role}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="signup-city" className="block text-sm font-medium text-zinc-300">
          City or ZIP <span className="font-normal text-zinc-500">(optional)</span>
        </label>
        <input
          id="signup-city"
          name="city"
          type="text"
          autoComplete="postal-code"
          disabled={isPending}
          aria-invalid={Boolean(state.fieldErrors.city)}
          aria-describedby={state.fieldErrors.city ? "signup-city-error" : undefined}
          className={inputClass}
          placeholder="Atlanta, GA or 30303"
        />
        {state.fieldErrors.city ? (
          <p id="signup-city-error" className="mt-1.5 text-sm text-red-400">
            {state.fieldErrors.city}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="signup-phone" className="block text-sm font-medium text-zinc-300">
          Phone <span className="font-normal text-zinc-500">(optional)</span>
        </label>
        <input
          id="signup-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          disabled={isPending}
          aria-invalid={Boolean(state.fieldErrors.phone)}
          aria-describedby={state.fieldErrors.phone ? "signup-phone-error" : undefined}
          className={inputClass}
          placeholder="(404) 555-0123"
        />
        {state.fieldErrors.phone ? (
          <p id="signup-phone-error" className="mt-1.5 text-sm text-red-400">
            {state.fieldErrors.phone}
          </p>
        ) : null}
        {phone.trim() ? (
          <label className="mt-3 flex items-start gap-2.5 text-xs leading-relaxed text-zinc-400">
            <input
              type="checkbox"
              name="sms_opt_in"
              disabled={isPending}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/20 bg-white/[0.04] text-zinc-200 focus:ring-zinc-400"
            />
            <span>
              Text me event updates. Message and data rates may apply; reply STOP to opt out.
            </span>
          </label>
        ) : null}
      </div>

      <fieldset>
        <legend className="block text-sm font-medium text-zinc-300">
          What type of music do you like?{" "}
          <span className="font-normal text-zinc-500">(optional)</span>
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {EMAIL_INTEREST_OPTIONS.map((opt) => (
            <label key={opt} className="cursor-pointer">
              <input
                type="checkbox"
                name="interests"
                value={opt}
                disabled={isPending}
                className="peer sr-only"
              />
              <span className="inline-block rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1.5 text-sm text-zinc-300 transition peer-checked:border-accent peer-checked:bg-accent/15 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-accent/60 hover:border-white/30">
                {opt}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Signing up…" : "Sign up"}
      </button>
    </form>
  );

  if (variant === "page") {
    return form;
  }

  return (
    <section
      className="border-t border-accent-dim/25 bg-night-elevated/80 py-14 sm:py-16"
      aria-labelledby="email-signup-heading"
    >
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <h2
          id="email-signup-heading"
          className="text-center text-2xl font-bold tracking-tight text-white sm:text-3xl"
        >
          Stay in the loop
        </h2>
        <p className="mt-2 text-center text-sm text-zinc-400">
          Get updates on mixes, events, and nights at The Listening Xperience.
        </p>
        {form}
      </div>
    </section>
  );
}
