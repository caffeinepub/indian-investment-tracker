import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Smartphone, Shield, TrendingUp } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import {
  isValidIndianMobile,
  isValidPIN,
  generateOTP,
  formatMobileNumber,
} from "../../utils/helpers";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

type Stage = "phone" | "otp" | "pin-setup" | "pin-login";

export function LandingPage() {
  const { setPhoneNumber } = useAuth();
  const { login, isLoggingIn } = useInternetIdentity();
  const [stage, setStage] = useState<Stage>("phone");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [generatedOTP, setGeneratedOTP] = useState("");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [savedPin, setSavedPin] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);

  const handleSendOTP = () => {
    if (!isValidIndianMobile(mobile)) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }

    // Generate OTP (in production, this would be sent via SMS)
    const newOTP = generateOTP();
    setGeneratedOTP(newOTP);
    setStage("otp");

    // Show OTP in toast for demo purposes
    toast.success(`OTP sent to ${formatMobileNumber(mobile)}`, {
      description: `Demo OTP: ${newOTP}`,
      duration: 10000,
    });
  };

  const handleVerifyOTP = () => {
    if (otp !== generatedOTP) {
      toast.error("Invalid OTP. Please try again.");
      return;
    }

    // Check if user has a saved PIN (in production, check backend)
    const storedPin = localStorage.getItem(`pin_${mobile}`);

    if (storedPin) {
      // Returning user - ask for PIN
      setSavedPin(storedPin);
      setStage("pin-login");
      setIsNewUser(false);
      toast.success("OTP verified! Please enter your PIN.");
    } else {
      // New user - setup PIN
      setStage("pin-setup");
      setIsNewUser(true);
      toast.success("OTP verified! Please set up your 4-digit PIN.");
    }
  };

  const handleSetupPin = async () => {
    if (!isValidPIN(pin)) {
      toast.error("PIN must be exactly 4 digits");
      return;
    }

    if (pin !== confirmPin) {
      toast.error("PINs do not match");
      return;
    }

    // Save PIN (in production, hash and store securely)
    localStorage.setItem(`pin_${mobile}`, pin);

    // Authenticate with Internet Identity
    try {
      await login();
      setPhoneNumber(mobile);
      toast.success("PIN set successfully! Logging you in...");
    } catch (error) {
      toast.error("Failed to complete login. Please try again.");
      console.error(error);
    }
  };

  const handlePinLogin = async () => {
    if (!isValidPIN(pin)) {
      toast.error("PIN must be exactly 4 digits");
      return;
    }

    if (pin !== savedPin) {
      toast.error("Incorrect PIN. Please try again.");
      return;
    }

    // Authenticate with Internet Identity
    try {
      await login();
      setPhoneNumber(mobile);
      toast.success("Login successful!");
    } catch (error) {
      toast.error("Failed to complete login. Please try again.");
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 items-center">
        {/* Left side - Branding */}
        <div className="space-y-6 hidden md:block">
          <div className="space-y-2">
            <h1 className="text-5xl font-serif font-bold text-primary">
              Nivesh<span className="text-secondary">Track</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              AI-Powered Investment Tracking for Indian Citizens
            </p>
          </div>

          <div className="space-y-4 pt-8">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Secure & Encrypted</h3>
                <p className="text-muted-foreground">
                  Your financial data is protected with bank-grade encryption
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-secondary/10">
                <TrendingUp className="h-6 w-6 text-secondary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">AI-Powered Insights</h3>
                <p className="text-muted-foreground">
                  Get personalized investment recommendations and risk analysis
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <Smartphone className="h-6 w-6 text-success" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Easy DigiLocker KYC</h3>
                <p className="text-muted-foreground">
                  Quick verification with Aadhaar and PAN through DigiLocker
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right side - Login Card */}
        <Card className="w-full shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-serif">
              {stage === "phone" && "Welcome"}
              {stage === "otp" && "Verify OTP"}
              {stage === "pin-setup" && "Setup Your PIN"}
              {stage === "pin-login" && "Enter Your PIN"}
            </CardTitle>
            <CardDescription>
              {stage === "phone" &&
                "Enter your mobile number to get started"}
              {stage === "otp" &&
                "Enter the 6-digit OTP sent to your mobile"}
              {stage === "pin-setup" &&
                "Create a secure 4-digit PIN for quick access"}
              {stage === "pin-login" &&
                "Enter your 4-digit PIN to continue"}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {stage === "phone" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="mobile">Mobile Number</Label>
                  <div className="flex gap-2">
                    <div className="flex items-center px-3 py-2 border border-input rounded-md bg-muted text-muted-foreground">
                      +91
                    </div>
                    <Input
                      id="mobile"
                      type="tel"
                      placeholder="9876543210"
                      maxLength={10}
                      value={mobile}
                      onChange={(e) =>
                        setMobile(e.target.value.replace(/\D/g, ""))
                      }
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleSendOTP()
                      }
                    />
                  </div>
                </div>
                <Button
                  className="w-full"
                  onClick={handleSendOTP}
                  disabled={!mobile || mobile.length !== 10}
                >
                  Send OTP
                </Button>
              </>
            )}

            {stage === "otp" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="otp">Enter OTP</Label>
                  <InputOTP
                    maxLength={6}
                    value={otp}
                    onChange={(value) => setOtp(value)}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setStage("phone");
                      setOtp("");
                    }}
                  >
                    Change Number
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handleVerifyOTP}
                    disabled={otp.length !== 6}
                  >
                    Verify OTP
                  </Button>
                </div>
                <Button
                  variant="link"
                  className="w-full"
                  onClick={handleSendOTP}
                >
                  Resend OTP
                </Button>
              </>
            )}

            {stage === "pin-setup" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="pin">Create 4-Digit PIN</Label>
                  <InputOTP
                    maxLength={4}
                    value={pin}
                    onChange={(value) => setPin(value)}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPin">Confirm PIN</Label>
                  <InputOTP
                    maxLength={4}
                    value={confirmPin}
                    onChange={(value) => setConfirmPin(value)}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                <Button
                  className="w-full"
                  onClick={handleSetupPin}
                  disabled={
                    pin.length !== 4 ||
                    confirmPin.length !== 4 ||
                    isLoggingIn
                  }
                >
                  {isLoggingIn && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isLoggingIn ? "Setting up..." : "Setup PIN & Continue"}
                </Button>
              </>
            )}

            {stage === "pin-login" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="loginPin">Enter Your PIN</Label>
                  <InputOTP
                    maxLength={4}
                    value={pin}
                    onChange={(value) => setPin(value)}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                <Button
                  className="w-full"
                  onClick={handlePinLogin}
                  disabled={pin.length !== 4 || isLoggingIn}
                >
                  {isLoggingIn && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isLoggingIn ? "Logging in..." : "Login"}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Mobile branding at bottom */}
      <div className="md:hidden absolute bottom-4 left-0 right-0 text-center">
        <h1 className="text-3xl font-serif font-bold text-primary">
          Nivesh<span className="text-secondary">Track</span>
        </h1>
      </div>
    </div>
  );
}
