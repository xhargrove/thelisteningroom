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

const inputClass = "ui-input mt-2 w-full px-4 py-3 disabled:opacity-50";

type SignupValues = {
  name: string;
  email: string;
  role: string;
  city: string;
  phone: string;
};

const emptyValues: SignupValues = {
  name: "",
  email: "",
  role: "",
  city: "",
  phone: "",
};

type EmailSignupFormProps = {
  /** Attribution tag (QR placement). Defaults to "web" on the server when omitted. */
  source?: string;
  /** "section" = homepage block with heading; "page" = bare form (used by /join). */
  variant?: "section" | "page";
};

export function EmailSignupForm({ source, variant = "section" }: EmailSignupFormProps) {
  const [state, formAction, isPending] = useActionState(subscribeEmail, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<SignupValues>(emptyValues);
  const [interests, setInterests] = useState<string[]>([]);
  const [smsOptIn, setSmsOptIn] = useState(false);
  const [optionalOpen, setOptionalOpen] = useState(false);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setValues(emptyValues);
      setInterests([]);
      setSmsOptIn(false);
      setOptionalOpen(false);
    }
  }, [state.success]);

  useEffect(() => {
    if (state.fieldErrors.city || state.fieldErrors.phone) {
      setOptionalOpen(true);
    }
  }, [state.fieldErrors.city, state.fieldErrors.phone]);

  const form = (
    <form
      ref={formRef}
      action={formAction}
      className="mt-8 space-y-5"
      noValidate
      aria-busy={isPending}
    >
      {source ? <input type="hidden" name="source" value={source} /> : null}

      {state.success ? (
        <p
          className="rounded-lg border border-white/15 bg-white/[0.04] px-4 py-3 text-center text-sm font-medium text-zinc-100"
          role="status"
          aria-live="polite"
        >
          {state.alreadyOnList
            ? "You were already on the list. We updated your details."
            : "You’re on the list. We’ll send event, mix, and community updates."}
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
          value={values.name}
          onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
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
          value={values.email}
          onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))}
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
          value={values.role}
          onChange={(event) => setValues((current) => ({ ...current, role: event.target.value }))}
          aria-invalid={Boolean(state.fieldErrors.role)}
          aria-describedby={state.fieldErrors.role ? "signup-role-error" : undefined}
          className="ui-input mt-2 w-full px-4 py-3 disabled:opacity-50"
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

      <details
        className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3"
        open={optionalOpen}
        onToggle={(event) => setOptionalOpen(event.currentTarget.open)}
      >
        <summary className="cursor-pointer text-sm font-medium text-zinc-200">
          Optional details and music preferences
        </summary>
        <div className="mt-4 space-y-5">
          <div>
            <label htmlFor="signup-city" className="block text-sm font-medium text-zinc-300">
              City or ZIP <span className="font-normal text-zinc-400">(optional)</span>
            </label>
            <input
              id="signup-city"
              name="city"
              type="text"
              autoComplete="postal-code"
              disabled={isPending}
              value={values.city}
              onChange={(event) => setValues((current) => ({ ...current, city: event.target.value }))}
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
              Phone <span className="font-normal text-zinc-400">(optional)</span>
            </label>
            <input
              id="signup-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              value={values.phone}
              onChange={(event) =>
                setValues((current) => ({ ...current, phone: event.target.value }))
              }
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
            {values.phone.trim() ? (
              <label className="mt-3 flex items-start gap-2.5 text-xs leading-relaxed text-zinc-400">
                <input
                  type="checkbox"
                  name="sms_opt_in"
                  checked={smsOptIn}
                  onChange={(event) => setSmsOptIn(event.target.checked)}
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
              <span className="font-normal text-zinc-400">(optional)</span>
            </legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {EMAIL_INTEREST_OPTIONS.map((opt) => (
                <label key={opt} className="cursor-pointer">
                  <input
                    type="checkbox"
                    name="interests"
                    value={opt}
                    checked={interests.includes(opt)}
                    onChange={(event) => {
                      setInterests((current) =>
                        event.target.checked
                          ? [...current, opt]
                          : current.filter((item) => item !== opt),
                      );
                    }}
                    disabled={isPending}
                    className="peer sr-only"
                  />
                  <span className="inline-block rounded-lg border border-white/15 bg-white/[0.03] px-3.5 py-1.5 text-sm text-zinc-300 transition peer-checked:border-white/40 peer-checked:bg-white/[0.1] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-zinc-400/50 hover:border-white/30">
                    {opt}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </details>

      <button
        type="submit"
        disabled={isPending}
        className={`${variant === "section" ? "home-btn" : "ui-btn-primary"} w-full px-6 py-3 disabled:cursor-not-allowed`}
      >
        {isPending ? "Joining…" : "Join the list"}
      </button>
    </form>
  );

  if (variant === "page") {
    return form;
  }

  return (
    <section
      className="border-t border-white/10 bg-night-elevated py-16 sm:py-20"
      aria-labelledby="email-signup-heading"
    >
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <h2 id="email-signup-heading" className="section-title text-center">
          Stay in the loop
        </h2>
        <p className="section-lead">
          Get updates on mixes, events, and nights at The Listening Xperience.
        </p>
        {form}
      </div>
    </section>
  );
}
