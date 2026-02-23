import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, User as UserIcon } from "lucide-react";
import {
  useGetUserProfile,
  useSaveUserProfile,
} from "../../hooks/useQueries";
import { isValidEmail, RISK_LEVEL_LABELS } from "../../utils/helpers";
import { Variant_low_high_medium } from "../../backend";
import type { UserProfile } from "../../backend";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function ProfilePage() {
  const { data: profile, isLoading } = useGetUserProfile();
  const saveProfile = useSaveUserProfile();

  const [formData, setFormData] = useState({
    name: "",
    dob: "",
    email: "",
    phone: "",
    riskAppetite: Variant_low_high_medium.medium,
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name,
        dob: profile.dob,
        email: profile.email,
        phone: profile.phone,
        riskAppetite: profile.riskAppetite,
      });
    }
  }, [profile]);

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error("Name is required");
      return;
    }

    if (!isValidEmail(formData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    const updatedProfile: UserProfile = {
      ...profile!,
      name: formData.name.trim(),
      email: formData.email.trim(),
      dob: formData.dob,
      phone: formData.phone,
      riskAppetite: formData.riskAppetite,
    };

    try {
      await saveProfile.mutateAsync(updatedProfile);
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error("Failed to update profile");
      console.error(error);
    }
  };

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">
          Profile
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage your personal information
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-primary/10">
              <UserIcon className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>Personal Details</CardTitle>
              <CardDescription>
                Update your profile information
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dob">Date of Birth</Label>
            <Input
              id="dob"
              type="date"
              value={formData.dob}
              onChange={(e) =>
                setFormData({ ...formData, dob: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              disabled
              className="bg-muted"
            />
            <p className="text-xs text-muted-foreground">
              Phone number cannot be changed
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="risk">Risk Appetite</Label>
            <Select
              value={formData.riskAppetite}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  riskAppetite: value as Variant_low_high_medium,
                })
              }
            >
              <SelectTrigger id="risk">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={Variant_low_high_medium.low}>
                  {RISK_LEVEL_LABELS.low} - Conservative
                </SelectItem>
                <SelectItem value={Variant_low_high_medium.medium}>
                  {RISK_LEVEL_LABELS.medium} - Moderate
                </SelectItem>
                <SelectItem value={Variant_low_high_medium.high}>
                  {RISK_LEVEL_LABELS.high} - Aggressive
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              This helps us provide personalized investment recommendations
            </p>
          </div>

          <Button
            className="w-full"
            onClick={handleSave}
            disabled={saveProfile.isPending}
          >
            {saveProfile.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {saveProfile.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-4 w-64 mt-2" />
      </div>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
