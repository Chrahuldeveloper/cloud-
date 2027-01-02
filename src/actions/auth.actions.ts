"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { env, isSupabaseConfigured } from "@/lib/env";
import { getUserRoleById } from "@/lib/role";
import { createClient } from "@/lib/supabase/server";

export interface AuthActionState {
  status: "idle" | "error" | "success";
  message: string;
}

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  next: z.string().optional(),
});

const signupSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(80, "Name is too long."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password is too long."),
});

function sanitizeRelativePath(next: string | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return null;
  }
  return next;
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "Authentication is not configured yet. Add Supabase keys to .env.local.",
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") || undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Please check your credentials.",
    };
  }

  let redirectTo = "/";
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      return {
        status: "error",
        message: "Invalid email or password. Please try again.",
      };
    }

    // Verify user claims (`claims.sub`) and look up role via server-only helper
    const { data: claimsData } = await supabase.auth.getClaims();
    const userId = claimsData?.claims?.sub;
    const role = userId ? await getUserRoleById(userId) : "user";

    const safeNext = sanitizeRelativePath(parsed.data.next);

    if (role === "admin") {
      redirectTo = "/admin";
    } else {
      // Launch phase: keep normal users on the marketing/request experience
      redirectTo =
        safeNext && !safeNext.startsWith("/admin") && safeNext !== "/dashboard"
          ? safeNext
          : "/";
    }
  } catch {
    return {
      status: "error",
      message: "Unable to sign in right now. Please try again shortly.",
    };
  }

  redirect(redirectTo);
}

export async function signupAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "Authentication is not configured yet. Add Supabase keys to .env.local.",
    };
  }

  const parsed = signupSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Please check your signup details.",
    };
  }

  try {
    const supabase = await createClient();
    const emailRedirectTo = `${env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "")}/api/auth/callback`;

    const { error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo,
        data: {
          full_name: parsed.data.fullName,
        },
      },
    });

    if (error) {
      return {
        status: "error",
        message:
          "Could not create your account. Verify your details or try logging in.",
      };
    }

    return {
      status: "success",
      message:
        "Check your email for a confirmation link to activate your Veltro account.",
    };
  } catch {
    return {
      status: "error",
      message: "Unable to create your account right now. Please try again.",
    };
  }
}

export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      await supabase.auth.signOut();
    } catch {
      // Proceed to redirect regardless of transient sign-out failure
    }
  }
  redirect("/");
}
