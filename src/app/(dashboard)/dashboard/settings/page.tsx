import type { Metadata } from "next";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const metadata: Metadata = {
  title: "Settings",
};

export default function DashboardSettingsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#FAF6F0] sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#A89F96]">
          Account profile, SSH keys, and API token placeholders.
        </p>
      </div>

      <div className="obsidian-panel rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#FAF6F0]">Profile</h2>
          <p className="mt-1 text-xs text-[#A89F96]">
            Will sync with Supabase user metadata once auth is enabled.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="settings-name" className="text-[#E6DDD3]">
              Display name
            </Label>
            <Input
              id="settings-name"
              placeholder="Not configured"
              disabled
              className="min-h-[44px] border-[#F5C542]/18 bg-[#0A0807] text-[#FAF6F0]"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-email" className="text-[#E6DDD3]">
              Email
            </Label>
            <Input
              id="settings-email"
              placeholder="Not configured"
              disabled
              className="min-h-[44px] border-[#F5C542]/18 bg-[#0A0807] text-[#FAF6F0]"
            />
          </div>
        </div>
      </div>

      <div className="obsidian-panel rounded-2xl p-6 space-y-3">
        <div>
          <h2 className="text-base font-semibold text-[#FAF6F0]">SSH Keys</h2>
          <p className="mt-1 text-xs text-[#A89F96]">
            Public keys automatically injected during VPS provisioning.
          </p>
        </div>
        <div className="rounded-xl border border-[#F5C542]/14 bg-[#0A0807] p-4 font-mono text-xs text-[#A89F96]">
          ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI... ops@demo-workstation (mock)
        </div>
      </div>
    </div>
  );
}
