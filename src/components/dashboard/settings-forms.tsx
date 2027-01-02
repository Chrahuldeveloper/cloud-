"use client";

import { useActionState, useTransition } from "react";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import {
  addSshKeyAction,
  deleteSshKeyAction,
  updateProfileAction,
  type SettingsActionState,
} from "@/actions/settings.actions";
import type { ProfileRow, SshKeyRow } from "@/lib/dal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const INITIAL: SettingsActionState = { status: "idle", message: "" };

export function ProfileForm({
  profile,
  email,
}: {
  profile: ProfileRow | null;
  email: string | null;
}) {
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    INITIAL
  );

  return (
    <form action={formAction} className="obsidian-panel space-y-4 rounded-2xl p-6">
      <div>
        <h2 className="text-base font-semibold text-[#FAF6F0]">Profile</h2>
        <p className="mt-1 text-xs text-[#A89F96]">
          Stored securely in Supabase <code>profiles</code> (role locked by
          database trigger).
        </p>
      </div>

      {state.status !== "idle" && (
        <div
          role={state.status === "error" ? "alert" : "status"}
          className={
            state.status === "error"
              ? "flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200"
              : "flex items-center gap-2 rounded-xl border border-[#F5C542]/40 bg-[#F5C542]/12 p-3 text-xs text-[#FFD875]"
          }
        >
          {state.status === "error" ? (
            <AlertCircle className="size-4 shrink-0" />
          ) : (
            <CheckCircle2 className="size-4 shrink-0" />
          )}
          <span>{state.message}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="settings-name" className="text-[#E6DDD3]">
            Full name
          </Label>
          <Input
            id="settings-name"
            name="fullName"
            required
            defaultValue={profile?.full_name ?? ""}
            placeholder="Alex Rivera"
            className="min-h-[44px] border-[#F5C542]/20 bg-[#0A0807] text-[#FAF6F0]"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="settings-company" className="text-[#E6DDD3]">
            Company (optional)
          </Label>
          <Input
            id="settings-company"
            name="companyName"
            defaultValue={profile?.company_name ?? ""}
            placeholder="Veltro Labs"
            className="min-h-[44px] border-[#F5C542]/20 bg-[#0A0807] text-[#FAF6F0]"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="settings-email" className="text-[#E6DDD3]">
          Email
        </Label>
        <Input
          id="settings-email"
          value={email ?? ""}
          disabled
          className="min-h-[44px] border-[#F5C542]/14 bg-[#0A0807]/60 text-[#A89F96]"
        />
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="bg-flame-solid shadow-flame min-h-[42px] rounded-xl px-5 font-semibold text-[#070606]"
      >
        {isPending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Saving...
          </>
        ) : (
          "Save Profile"
        )}
      </Button>
    </form>
  );
}

export function SshKeysManager({ keys }: { keys: SshKeyRow[] }) {
  const [state, formAction, isPending] = useActionState(addSshKeyAction, INITIAL);
  const [deleting, startDelete] = useTransition();

  return (
    <div className="obsidian-panel space-y-5 rounded-2xl p-6">
      <div>
        <h2 className="flex items-center gap-2 text-base font-semibold text-[#FAF6F0]">
          <KeyRound className="size-4 text-[#F5C542]" />
          SSH Keys
        </h2>
        <p className="mt-1 text-xs text-[#A89F96]">
          Public keys automatically injected during VPS provisioning.
        </p>
      </div>

      {keys.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#F5C542]/20 bg-[#0A0807] p-5 text-center text-xs text-[#A89F96]">
          No SSH keys saved yet. Add an ED25519 key below.
        </div>
      ) : (
        <div className="space-y-2.5">
          {keys.map((key) => (
            <div
              key={key.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-[#F5C542]/14 bg-[#0A0807] p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#FAF6F0]">{key.name}</p>
                <p className="mt-0.5 truncate font-mono text-[11px] text-[#FFD875]">
                  {key.fingerprint}
                </p>
              </div>
              <button
                type="button"
                disabled={deleting}
                onClick={() => startDelete(async () => { await deleteSshKeyAction(key.id); })}
                className="inline-flex min-h-[38px] w-fit items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
              >
                <Trash2 className="size-3.5" />
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      <form action={formAction} className="space-y-3 border-t border-[#F5C542]/12 pt-5">
        {state.status !== "idle" && (
          <div
            role={state.status === "error" ? "alert" : "status"}
            className={
              state.status === "error"
                ? "flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200"
                : "flex items-center gap-2 rounded-xl border border-[#F5C542]/40 bg-[#F5C542]/12 p-3 text-xs text-[#FFD875]"
            }
          >
            <span>{state.message}</span>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="ssh-name" className="text-[#E6DDD3]">
            Key label
          </Label>
          <Input
            id="ssh-name"
            name="name"
            required
            placeholder="macbook-pro"
            className="min-h-[44px] border-[#F5C542]/20 bg-[#0A0807] text-[#FAF6F0]"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ssh-key" className="text-[#E6DDD3]">
            Public key
          </Label>
          <textarea
            id="ssh-key"
            name="publicKey"
            required
            rows={3}
            placeholder="ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAA... you@laptop"
            className="w-full rounded-xl border border-[#F5C542]/20 bg-[#0A0807] p-3 font-mono text-xs text-[#FAF6F0] placeholder:text-[#6E655D] focus:border-[#F5C542]/50 focus:outline-none"
          />
        </div>
        <Button
          type="submit"
          disabled={isPending}
          className="min-h-[42px] rounded-xl border border-[#F5C542]/30 bg-[#13100E] px-4 text-sm font-medium text-[#FFD875] hover:bg-[#1B1512]"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Adding...
            </>
          ) : (
            <>
              <Plus className="size-4" />
              Add SSH Key
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
