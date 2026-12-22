export type EmailSignupField = "name" | "email" | "role" | "phone" | "city";

export type EmailSignupState = {
  success: boolean;
  error: string | null;
  fieldErrors: Partial<Record<EmailSignupField, string>>;
  /** True when the email already existed and we only merged new details. */
  alreadyOnList?: boolean;
};
