import { OTPVerification } from "@/components/auth/OTPVerification";
// This page now verifies email via backend API

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-background to-muted/20 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <img src="/assets/logo.jpg" alt="Test School Logo" className="h-16 w-auto mx-auto mb-4 rounded" />
          <h1 className="text-3xl font-bold tracking-tight">Test School</h1>
          <p className="text-muted-foreground mt-2">
            Verify Your Email Address
          </p>
        </div>
        <OTPVerification />
      </div>
    </div>
  );
}