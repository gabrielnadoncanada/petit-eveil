/**
 * Shared account constants. Kept out of `components/account/actions.ts`
 * because a `"use server"` module may only export async functions.
 */

export const CUSTOMER_TOKEN_COOKIE = "customerAccessToken";

export type FormState = {
  status: "idle" | "error" | "success";
  message: string;
};

export const IDLE_FORM_STATE: FormState = { status: "idle", message: "" };
