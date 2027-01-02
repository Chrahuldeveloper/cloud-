import { Suspense } from "react";
import type { Metadata } from "next";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import {
  ProfileForm,
  SshKeysManager,
} from "@/components/dashboard/settings-forms";
import { getCurrentProfile, getUserSshKeys, requireUser } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Settings",
};

async function SettingsContent() {
  const user = await requireUser();
  const [profile, sshKeys] = await Promise.all([
    getCurrentProfile(),
    getUserSshKeys(),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#FAF6F0] sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#A89F96]">
          Manage your profile and SSH public keys.
        </p>
      </div>

      <ProfileForm profile={profile} email={user.email} />
      <SshKeysManager keys={sshKeys} />
    </div>
  );
}

export default function DashboardSettingsPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <SettingsContent />
    </Suspense>
  );
}
