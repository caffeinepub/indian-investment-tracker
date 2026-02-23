import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, ShieldCheck, CheckCircle2, XCircle, FileText } from "lucide-react";
import {
  useGetAadhaarVerification,
  useGetPanVerification,
  useVerifyAadhaar,
  useVerifyPan,
} from "../../hooks/useQueries";
import { formatDate } from "../../utils/helpers";

export function KYCPage() {
  const { data: aadhaarVerification } = useGetAadhaarVerification();
  const { data: panVerification } = useGetPanVerification();
  const verifyAadhaar = useVerifyAadhaar();
  const verifyPan = useVerifyPan();

  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [panNumber, setPanNumber] = useState("");

  const handleAadhaarVerify = async () => {
    if (!aadhaarNumber || aadhaarNumber.length !== 12) {
      toast.error("Please enter a valid 12-digit Aadhaar number");
      return;
    }

    try {
      await verifyAadhaar.mutateAsync(aadhaarNumber);
      toast.success("Aadhaar verification initiated!");
      setAadhaarNumber("");
    } catch (error) {
      toast.error("Failed to verify Aadhaar. Please try again.");
      console.error(error);
    }
  };

  const handlePanVerify = async () => {
    if (!panNumber || panNumber.length !== 10) {
      toast.error("Please enter a valid 10-character PAN number");
      return;
    }

    try {
      await verifyPan.mutateAsync(panNumber.toUpperCase());
      toast.success("PAN verification initiated!");
      setPanNumber("");
    } catch (error) {
      toast.error("Failed to verify PAN. Please try again.");
      console.error(error);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">
          KYC Verification
        </h1>
        <p className="text-muted-foreground mt-1">
          Verify your identity with Aadhaar and PAN through DigiLocker
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-success/10">
              <FileText className="h-6 w-6 text-success" />
            </div>
            <div>
              <CardTitle>Aadhaar Verification</CardTitle>
              <CardDescription>
                Verify your identity with Aadhaar card
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {aadhaarVerification ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 border border-border rounded-lg bg-muted/30">
                <div className="flex items-center gap-3">
                  {aadhaarVerification.status ? (
                    <CheckCircle2 className="h-5 w-5 text-success" />
                  ) : (
                    <XCircle className="h-5 w-5 text-destructive" />
                  )}
                  <div>
                    <p className="font-medium">
                      {aadhaarVerification.status
                        ? "Verified"
                        : "Verification Failed"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {aadhaarVerification.details}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={
                    aadhaarVerification.status ? "default" : "destructive"
                  }
                >
                  {aadhaarVerification.status ? "Active" : "Failed"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Verified on:{" "}
                {formatDate(aadhaarVerification.verifiedAt)}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="aadhaar">Aadhaar Number</Label>
                <Input
                  id="aadhaar"
                  type="text"
                  placeholder="Enter 12-digit Aadhaar number"
                  maxLength={12}
                  value={aadhaarNumber}
                  onChange={(e) =>
                    setAadhaarNumber(e.target.value.replace(/\D/g, ""))
                  }
                />
              </div>
              <Button
                className="w-full"
                onClick={handleAadhaarVerify}
                disabled={verifyAadhaar.isPending}
              >
                {verifyAadhaar.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {verifyAadhaar.isPending
                  ? "Verifying..."
                  : "Verify with DigiLocker"}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-primary/10">
              <ShieldCheck className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>PAN Verification</CardTitle>
              <CardDescription>
                Verify your PAN for investment tracking
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {panVerification ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 border border-border rounded-lg bg-muted/30">
                <div className="flex items-center gap-3">
                  {panVerification.status ? (
                    <CheckCircle2 className="h-5 w-5 text-success" />
                  ) : (
                    <XCircle className="h-5 w-5 text-destructive" />
                  )}
                  <div>
                    <p className="font-medium">
                      {panVerification.status
                        ? "Verified"
                        : "Verification Failed"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {panVerification.details}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={panVerification.status ? "default" : "destructive"}
                >
                  {panVerification.status ? "Active" : "Failed"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Verified on: {formatDate(panVerification.verifiedAt)}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="pan">PAN Number</Label>
                <Input
                  id="pan"
                  type="text"
                  placeholder="Enter 10-character PAN"
                  maxLength={10}
                  value={panNumber}
                  onChange={(e) =>
                    setPanNumber(e.target.value.toUpperCase())
                  }
                />
              </div>
              <Button
                className="w-full"
                onClick={handlePanVerify}
                disabled={verifyPan.isPending}
              >
                {verifyPan.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {verifyPan.isPending
                  ? "Verifying..."
                  : "Verify with DigiLocker"}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <div className="p-4 bg-muted/50 border border-border rounded-lg">
        <p className="text-sm text-muted-foreground">
          <strong>Note:</strong> DigiLocker integration allows secure
          verification of your Aadhaar and PAN. Your documents are fetched
          directly from government databases and not stored on our servers.
        </p>
      </div>
    </div>
  );
}
