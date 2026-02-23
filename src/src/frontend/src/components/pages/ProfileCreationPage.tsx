import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useSaveUserProfile } from "../../hooks/useQueries";
import { isValidEmail } from "../../utils/helpers";
import { Variant_low_high_medium } from "../../backend";
import type { UserProfile } from "../../backend";

export function ProfileCreationPage() {
  const { phoneNumber, setHasCompletedProfile } = useAuth();
  const saveProfile = useSaveUserProfile();

  const [formData, setFormData] = useState({
    name: "",
    dob: "",
    email: "",
  });

  const [errors, setErrors] = useState({
    name: "",
    dob: "",
    email: "",
  });

  const validateForm = (): boolean => {
    const newErrors = {
      name: "",
      dob: "",
      email: "",
    };

    if (!formData.name.trim()) {
      newErrors.name = "Full name is required";
    }

    if (!formData.dob) {
      newErrors.dob = "Date of birth is required";
    } else {
      const dob = new Date(formData.dob);
      const today = new Date();
      const age = today.getFullYear() - dob.getFullYear();
      if (age < 18) {
        newErrors.dob = "You must be at least 18 years old";
      }
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some((error) => error !== "");
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    const profile: UserProfile = {
      name: formData.name.trim(),
      dob: formData.dob,
      email: formData.email.trim(),
      phone: phoneNumber || "",
      kycCompleted: false,
      riskAppetite: Variant_low_high_medium.medium,
    };

    try {
      await saveProfile.mutateAsync(profile);
      setHasCompletedProfile(true);
      toast.success("Profile created successfully!");
    } catch (error) {
      toast.error("Failed to create profile. Please try again.");
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-serif">
            Complete Your Profile
          </CardTitle>
          <CardDescription>
            Let's get to know you better to personalize your investment tracking
            experience
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">
              Full Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="dob">
              Date of Birth <span className="text-destructive">*</span>
            </Label>
            <Input
              id="dob"
              type="date"
              max={new Date().toISOString().split("T")[0]}
              value={formData.dob}
              onChange={(e) =>
                setFormData({ ...formData, dob: e.target.value })
              }
            />
            {errors.dob && (
              <p className="text-sm text-destructive">{errors.dob}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">
              Email Address <span className="text-destructive">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="your.email@example.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              value={phoneNumber || ""}
              disabled
              className="bg-muted"
            />
            <p className="text-xs text-muted-foreground">
              Your verified mobile number
            </p>
          </div>

          <Button
            className="w-full"
            onClick={handleSubmit}
            disabled={saveProfile.isPending}
          >
            {saveProfile.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {saveProfile.isPending ? "Creating Profile..." : "Continue"}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            By continuing, you agree to our terms of service and privacy policy
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
