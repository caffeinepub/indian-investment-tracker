import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Users } from "lucide-react";
import {
  useGetUserProfile,
  useSaveUserProfile,
} from "../../hooks/useQueries";
import type { UserProfile, Nominee } from "../../backend";

export function NomineePage() {
  const { data: profile, isLoading } = useGetUserProfile();
  const saveProfile = useSaveUserProfile();

  const [formData, setFormData] = useState({
    name: "",
    relationship: "",
    contact: "",
  });

  useEffect(() => {
    if (profile?.nominee) {
      setFormData({
        name: profile.nominee.name,
        relationship: profile.nominee.relationship,
        contact: profile.nominee.contact,
      });
    }
  }, [profile]);

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error("Nominee name is required");
      return;
    }

    const nominee: Nominee = {
      name: formData.name.trim(),
      relationship: formData.relationship.trim(),
      contact: formData.contact.trim(),
    };

    const updatedProfile: UserProfile = {
      ...profile!,
      nominee,
    };

    try {
      await saveProfile.mutateAsync(updatedProfile);
      toast.success("Nominee details saved successfully!");
    } catch (error) {
      toast.error("Failed to save nominee details");
      console.error(error);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">
          Nominee Details
        </h1>
        <p className="text-muted-foreground mt-1">
          Add or update your nominee information
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-secondary/10">
              <Users className="h-6 w-6 text-secondary" />
            </div>
            <div>
              <CardTitle>Nominee Information</CardTitle>
              <CardDescription>
                Person who will inherit your investments
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nomineeName">Nominee Name</Label>
            <Input
              id="nomineeName"
              type="text"
              placeholder="Enter nominee full name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="relationship">Relationship</Label>
            <Input
              id="relationship"
              type="text"
              placeholder="e.g., Spouse, Child, Parent"
              value={formData.relationship}
              onChange={(e) =>
                setFormData({ ...formData, relationship: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact">Contact Number</Label>
            <Input
              id="contact"
              type="tel"
              placeholder="Enter nominee phone number"
              value={formData.contact}
              onChange={(e) =>
                setFormData({ ...formData, contact: e.target.value })
              }
            />
          </div>

          <Button
            className="w-full"
            onClick={handleSave}
            disabled={saveProfile.isPending}
          >
            {saveProfile.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {saveProfile.isPending ? "Saving..." : "Save Nominee Details"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
