import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/api";

export function OTPVerification() {
  const navigate = useNavigate();
  const location = useLocation();
  const [otp, setOTP] = useState<string[]>(Array(6).fill(""));
  const [isLoading, setIsLoading] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(60);
  const inputRefs = useRef<HTMLInputElement[]>([]);
  const email = location.state?.email || "";

  useEffect(() => {
    if (resendDisabled) {
      const timer = setInterval(() => {
        setResendCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setResendDisabled(false);
            return 60;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [resendDisabled]);

  const handleChange = (index: number, value: string) => {
    // Only allow numbers
    if (!/^[0-9]*$/.test(value)) return;

    const newOTP = [...otp];
    // Take only the last character if pasting multiple characters
    newOTP[index] = value.slice(-1);
    setOTP(newOTP);

    // Auto-focus next input if current input is filled
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Move focus to previous input on backspace
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text");
    const pastedOTP = pastedData.slice(0, 6).replace(/[^0-9]/g, "");
    
    if (pastedOTP) {
      const newOTP = [...otp];
      for (let i = 0; i < pastedOTP.length; i++) {
        if (i < 6) {
          newOTP[i] = pastedOTP[i];
        }
      }
      setOTP(newOTP);
      
      // Focus last filled input or the next empty one
      const lastFilledIndex = Math.min(pastedOTP.length, 5);
      inputRefs.current[lastFilledIndex].focus();
    }
  };

  const handleResendOTP = async () => {
    setResendDisabled(true);
    try {
      await apiRequest("/api/v1/auth/forgot-password", { method: "POST", body: { email } });
      toast.info("OTP resent", { description: `A new verification code has been sent to ${email}` });
    } catch (error: any) {
      toast.error("Failed to resend OTP", { description: error.message });
      setResendDisabled(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpValue = otp.join("");
    
    if (otpValue.length !== 6) {
      toast.error("Invalid OTP", {
        description: "Please enter the complete 6-digit verification code.",
      });
      return;
    }
    
    setIsLoading(true);
    try {
      await apiRequest("/api/v1/auth/verify-email", { method: "POST", body: { email, otp: otpValue } });
      toast.success("Email verified successfully", { description: "Your email has been verified. You can now log in." });
      navigate("/login");
    } catch (error: any) {
      toast.error("Invalid OTP", { description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Verify Your Email</CardTitle>
        <CardDescription>
          Enter the 6-digit code sent to{" "}
          <span className="font-medium">{email || "your email"}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-center space-x-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <Input
                key={index}
                type="text"
                inputMode="numeric"
                maxLength={1}
                className="h-12 w-12 text-center text-xl"
                value={otp[index] || ""}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={index === 0 ? handlePaste : undefined}
                disabled={isLoading}
                ref={(el) => {
                  if (el) {
                    inputRefs.current[index] = el;
                  }
                }}
              />
            ))}
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying
              </>
            ) : (
              "Verify"
            )}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col items-center space-y-2">
        <p className="text-sm text-muted-foreground">
          Didn't receive a code?
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleResendOTP}
          disabled={resendDisabled}
        >
          {resendDisabled
            ? `Resend code in ${resendCountdown}s`
            : "Resend verification code"}
        </Button>
      </CardFooter>
    </Card>
  );
}