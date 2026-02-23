import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, MapPin, Home } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useGetUserProfile,
  useSaveUserProfile,
} from "../../hooks/useQueries";
import type { UserProfile, Address } from "../../backend";

export function AddressPage() {
  const { data: profile, isLoading } = useGetUserProfile();
  const saveProfile = useSaveUserProfile();

  const [permanent, setPermanent] = useState({
    street: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  });

  const [temporary, setTemporary] = useState({
    street: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  });

  const [sameAsPermanent, setSameAsPermanent] = useState(false);

  useEffect(() => {
    if (profile?.permanentAddress) {
      setPermanent(profile.permanentAddress);
    }
    if (profile?.temporaryAddress) {
      setTemporary(profile.temporaryAddress);
    }
  }, [profile]);

  const handleSavePermanent = async () => {
    if (!permanent.street || !permanent.city || !permanent.state || !permanent.pincode) {
      toast.error("All fields are required");
      return;
    }

    const updatedProfile: UserProfile = {
      ...profile!,
      permanentAddress: permanent,
    };

    try {
      await saveProfile.mutateAsync(updatedProfile);
      toast.success("Permanent address saved successfully!");
    } catch (error) {
      toast.error("Failed to save address");
      console.error(error);
    }
  };

  const handleSaveTemporary = async () => {
    const addressToSave = sameAsPermanent ? permanent : temporary;

    if (!addressToSave.street || !addressToSave.city || !addressToSave.state || !addressToSave.pincode) {
      toast.error("All fields are required");
      return;
    }

    const updatedProfile: UserProfile = {
      ...profile!,
      temporaryAddress: addressToSave,
    };

    try {
      await saveProfile.mutateAsync(updatedProfile);
      toast.success("Temporary address saved successfully!");
    } catch (error) {
      toast.error("Failed to save address");
      console.error(error);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">
          Address
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage your permanent and temporary addresses
        </p>
      </div>

      <Tabs defaultValue="permanent" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="permanent">Permanent</TabsTrigger>
          <TabsTrigger value="temporary">Temporary</TabsTrigger>
        </TabsList>

        <TabsContent value="permanent">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-primary/10">
                  <Home className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle>Permanent Address</CardTitle>
                  <CardDescription>
                    Your primary residential address
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="pStreet">Street Address</Label>
                <Input
                  id="pStreet"
                  type="text"
                  placeholder="House/Flat No., Building, Street"
                  value={permanent.street}
                  onChange={(e) =>
                    setPermanent({ ...permanent, street: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pCity">City</Label>
                  <Input
                    id="pCity"
                    type="text"
                    placeholder="City"
                    value={permanent.city}
                    onChange={(e) =>
                      setPermanent({ ...permanent, city: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pState">State</Label>
                  <Input
                    id="pState"
                    type="text"
                    placeholder="State"
                    value={permanent.state}
                    onChange={(e) =>
                      setPermanent({ ...permanent, state: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pPincode">Pincode</Label>
                  <Input
                    id="pPincode"
                    type="text"
                    placeholder="6-digit pincode"
                    maxLength={6}
                    value={permanent.pincode}
                    onChange={(e) =>
                      setPermanent({
                        ...permanent,
                        pincode: e.target.value.replace(/\D/g, ""),
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pCountry">Country</Label>
                  <Input
                    id="pCountry"
                    type="text"
                    value="India"
                    disabled
                    className="bg-muted"
                  />
                </div>
              </div>

              <Button
                className="w-full"
                onClick={handleSavePermanent}
                disabled={saveProfile.isPending}
              >
                {saveProfile.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {saveProfile.isPending ? "Saving..." : "Save Permanent Address"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="temporary">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-secondary/10">
                  <MapPin className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <CardTitle>Temporary Address</CardTitle>
                  <CardDescription>
                    Your current residential address
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="sameAddress"
                  checked={sameAsPermanent}
                  onChange={(e) => setSameAsPermanent(e.target.checked)}
                  className="h-4 w-4"
                />
                <Label htmlFor="sameAddress" className="cursor-pointer">
                  Same as permanent address
                </Label>
              </div>

              {!sameAsPermanent && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="tStreet">Street Address</Label>
                    <Input
                      id="tStreet"
                      type="text"
                      placeholder="House/Flat No., Building, Street"
                      value={temporary.street}
                      onChange={(e) =>
                        setTemporary({ ...temporary, street: e.target.value })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="tCity">City</Label>
                      <Input
                        id="tCity"
                        type="text"
                        placeholder="City"
                        value={temporary.city}
                        onChange={(e) =>
                          setTemporary({ ...temporary, city: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tState">State</Label>
                      <Input
                        id="tState"
                        type="text"
                        placeholder="State"
                        value={temporary.state}
                        onChange={(e) =>
                          setTemporary({ ...temporary, state: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="tPincode">Pincode</Label>
                      <Input
                        id="tPincode"
                        type="text"
                        placeholder="6-digit pincode"
                        maxLength={6}
                        value={temporary.pincode}
                        onChange={(e) =>
                          setTemporary({
                            ...temporary,
                            pincode: e.target.value.replace(/\D/g, ""),
                          })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tCountry">Country</Label>
                      <Input
                        id="tCountry"
                        type="text"
                        value="India"
                        disabled
                        className="bg-muted"
                      />
                    </div>
                  </div>
                </>
              )}

              <Button
                className="w-full"
                onClick={handleSaveTemporary}
                disabled={saveProfile.isPending}
              >
                {saveProfile.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {saveProfile.isPending ? "Saving..." : "Save Temporary Address"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
