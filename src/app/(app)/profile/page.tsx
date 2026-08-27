import { getProfile } from "@/lib/actions/profile";
import { ProfileClient } from "@/components/profile/profile-client";
import { redirect } from "next/navigation";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const profile = await getProfile();
  if (!profile) redirect("/onboarding");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="text-sm text-muted-foreground">Manage your goals and settings</p>
      </div>
      <ProfileClient profile={profile} />
    </div>
  );
}

