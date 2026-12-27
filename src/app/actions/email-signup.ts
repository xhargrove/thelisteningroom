"use server";

import {
  EMAIL_INTEREST_OPTIONS,
  normalizeEmailRole,
  type EmailRole,
} from "@/lib/email-signup/roles";
import { DEFAULT_SIGNUP_SOURCE, sanitizeSignupSource } from "@/lib/email-signup/source";
import type { EmailSignupState } from "@/lib/email-signup/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service";
import type { TableInsert } from "@/types/database";

const initialState: EmailSignupState = {
  success: false,
  error: null,
  fieldErrors: {},
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidRole(value: string): value is EmailRole {
  return normalizeEmailRole(value) !== null;
}

/** Keeps a leading + and digits; returns null when the result is not a plausible phone number. */
function normalizePhone(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return null;
  return hasPlus ? `+${digits}` : digits;
}

function isMissingColumnError(error: { code?: string; message?: string }): boolean {
  return (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    /column .* (of relation .* )?does not exist|could not find the .* column/i.test(
      error.message ?? "",
    )
  );
}

export async function subscribeEmail(
  _prev: EmailSignupState,
  formData: FormData,
): Promise<EmailSignupState> {
  const nameRaw = formData.get("name");
  const emailRaw = formData.get("email");
  const roleRaw = formData.get("role");
  const phoneRaw = formData.get("phone");
  const cityRaw = formData.get("city");

  const name = typeof nameRaw === "string" ? nameRaw.trim() : "";
  const emailInput = typeof emailRaw === "string" ? emailRaw.trim() : "";
  const email = emailInput.toLowerCase();
  const roleInput = typeof roleRaw === "string" ? roleRaw.trim() : "";
  const role = normalizeEmailRole(roleInput) ?? roleInput;
  const phoneInput = typeof phoneRaw === "string" ? phoneRaw.trim() : "";
  const city = typeof cityRaw === "string" ? cityRaw.trim() : "";
  const source = sanitizeSignupSource(formData.get("source")) ?? DEFAULT_SIGNUP_SOURCE;

  const interests = Array.from(
    new Set(
      formData
        .getAll("interests")
        .filter((v): v is string => typeof v === "string")
        .filter((v) => (EMAIL_INTEREST_OPTIONS as readonly string[]).includes(v)),
    ),
  );

  const fieldErrors: EmailSignupState["fieldErrors"] = {};

  if (!name) {
    fieldErrors.name = "Name is required.";
  } else if (name.length > 200) {
    fieldErrors.name = "Name must be 200 characters or fewer.";
  }

  if (!emailInput) {
    fieldErrors.email = "Email is required.";
  } else if (!emailPattern.test(email)) {
    fieldErrors.email = "Enter a valid email address.";
  }

  if (!role) {
    fieldErrors.role = "Choose a role.";
  } else if (!isValidRole(role)) {
    fieldErrors.role = "Choose a valid role.";
  }

  let phone: string | null = null;
  if (phoneInput) {
    phone = normalizePhone(phoneInput);
    if (!phone) {
      fieldErrors.phone = "Enter a valid phone number (10 to 15 digits).";
    }
  }

  if (city.length > 80) {
    fieldErrors.city = "City / ZIP must be 80 characters or fewer.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, error: null, fieldErrors };
  }

  const smsOptIn = Boolean(phone) && formData.get("sms_opt_in") === "on";

  const supabase = await createSupabaseServerClient();

  const row: TableInsert<"emails"> = {
    name,
    email,
    role,
    source,
    phone,
    sms_opt_in: smsOptIn,
    city: city || null,
    interests,
  };

  let { error } = await supabase.from("emails").insert(row);

  // Migration not applied yet: fall back to the legacy columns so signups never break.
  if (error && isMissingColumnError(error)) {
    ({ error } = await supabase.from("emails").insert({ name, email, role }));
  }

  if (error) {
    const duplicate =
      error.code === "23505" ||
      /duplicate key|unique constraint/i.test(error.message ?? "");

    if (duplicate) {
      const merged = await mergeExistingSignup({
        email,
        phone,
        smsOptIn,
        city: city || null,
        interests,
        source,
      });
      if (merged) {
        return { ...initialState, success: true, alreadyOnList: true };
      }
      return {
        success: false,
        error: "That email is already on the list.",
        fieldErrors: {},
      };
    }
    return {
      success: false,
      error: error.message || "Something went wrong. Try again.",
      fieldErrors: {},
    };
  }

  return { ...initialState, success: true };
}

/** Returning signup: fill in details we were missing without overwriting what we already have. */
async function mergeExistingSignup(input: {
  email: string;
  phone: string | null;
  smsOptIn: boolean;
  city: string | null;
  interests: string[];
  source: string;
}): Promise<boolean> {
  try {
    const admin = createSupabaseServiceRoleClient();
    const { data: existing, error } = await admin
      .from("emails")
      .select("phone, sms_opt_in, city, interests, source")
      .eq("email", input.email)
      .maybeSingle();

    if (error || !existing) return false;

    const patch: Record<string, unknown> = {};
    if (!existing.phone && input.phone) patch.phone = input.phone;
    if (input.smsOptIn && !existing.sms_opt_in) patch.sms_opt_in = true;
    if (!existing.city && input.city) patch.city = input.city;
    if (!existing.source) patch.source = input.source;

    const currentInterests: string[] = Array.isArray(existing.interests) ? existing.interests : [];
    const mergedInterests = Array.from(new Set([...currentInterests, ...input.interests]));
    if (mergedInterests.length !== currentInterests.length) patch.interests = mergedInterests;

    if (Object.keys(patch).length > 0) {
      const { error: updateError } = await admin
        .from("emails")
        .update(patch)
        .eq("email", input.email);
      if (updateError) return false;
    }
    return true;
  } catch {
    return false;
  }
}
