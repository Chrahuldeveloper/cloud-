"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getVerifiedUser } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";

export interface SettingsActionState {
  status: "idle" | "error" | "success";
  message: string;
}

const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter at least 2 characters.").max(80),
  companyName: z.string().trim().max(100).optional(),
});

const sshKeySchema = z.object({
  name: z.string().trim().min(2, "Give your SSH key a short label.").max(64),
  publicKey: z
    .string()
    .trim()
    .min(20, "Paste a valid OpenSSH public key.")
    .max(4096)
    .regex(
      /^(ssh-ed25519|ssh-rsa|ecdsa-sha2-nistp256|ecdsa-sha2-nistp384|ecdsa-sha2-nistp521)\s+[A-Za-z0-9+/=]+(?:\s+.*)?$/,
      "Must start with ssh-ed25519, ssh-rsa, or ecdsa-sha2-..."
    ),
});

const uuidSchema = z.string().uuid();

function computeSshFingerprint(publicKey: string): string {
  const parts = publicKey.trim().split(/\s+/);
  const keyBody = parts[1] ?? "";
  const decoded = Buffer.from(keyBody, "base64");
  const digest = createHash("sha256").update(decoded).digest("base64");
  return `SHA256:${digest.replace(/=+$/, "")}`;
}

export async function updateProfileAction(
  _prevState: SettingsActionState,
  formData: FormData
): Promise<SettingsActionState> {
  const user = await getVerifiedUser();
  if (!user) {
    return { status: "error", message: "Please log in to update your profile." };
  }

  const parsed = profileSchema.safeParse({
    fullName: formData.get("fullName"),
    companyName: formData.get("companyName") || undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid profile values.",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: parsed.data.fullName,
        company_name: parsed.data.companyName || null,
      })
      .eq("id", user.userId);

    if (error) {
      return {
        status: "error",
        message: "Could not save profile changes. Please try again.",
      };
    }

    revalidatePath("/dashboard/settings");
    return { status: "success", message: "Profile updated." };
  } catch {
    return {
      status: "error",
      message: "Unable to save profile right now.",
    };
  }
}

export async function addSshKeyAction(
  _prevState: SettingsActionState,
  formData: FormData
): Promise<SettingsActionState> {
  const user = await getVerifiedUser();
  if (!user) {
    return { status: "error", message: "Please log in to add an SSH key." };
  }

  const parsed = sshKeySchema.safeParse({
    name: formData.get("name"),
    publicKey: formData.get("publicKey"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid SSH key.",
    };
  }

  try {
    const fingerprint = computeSshFingerprint(parsed.data.publicKey);
    const supabase = await createClient();

    const { error } = await supabase.from("ssh_keys").insert({
      user_id: user.userId,
      name: parsed.data.name,
      public_key: parsed.data.publicKey,
      fingerprint,
    });

    if (error) {
      return {
        status: "error",
        message: "Could not save SSH key. Please try again.",
      };
    }

    revalidatePath("/dashboard/settings");
    return { status: "success", message: "SSH key added." };
  } catch {
    return {
      status: "error",
      message: "Unable to add SSH key right now.",
    };
  }
}

export async function deleteSshKeyAction(keyId: string): Promise<{ ok: boolean }> {
  const user = await getVerifiedUser();
  if (!user) return { ok: false };

  const parsedId = uuidSchema.safeParse(keyId);
  if (!parsedId.success) return { ok: false };

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("ssh_keys")
      .delete()
      .eq("id", parsedId.data)
      .eq("user_id", user.userId);

    if (error) return { ok: false };

    revalidatePath("/dashboard/settings");
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
