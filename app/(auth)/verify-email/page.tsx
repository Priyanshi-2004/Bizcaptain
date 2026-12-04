import Link from "next/link";

export default function VerifyEmailPage() {
  return (
    <div className="animate-fade-in text-center space-y-5">
      <div className="h-16 w-16 rounded-full bg-blue-50 flex items-center justify-center mx-auto text-3xl">
        ✉️
      </div>
      <h1 className="text-2xl font-bold text-text-dark">Verify your email</h1>
      <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
        We&apos;ve sent a verification link to your email address. Click the link in the email to activate your account and get started.
      </p>
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-left space-y-1.5 text-sm">
        <p className="font-medium text-primary-blue">Didn&apos;t receive the email?</p>
        <ul className="text-muted-foreground space-y-1 text-xs list-disc list-inside">
          <li>Check your spam or junk folder</li>
          <li>Make sure you entered the correct email</li>
          <li>Wait a few minutes and check again</li>
        </ul>
      </div>
      <Link
        href="/login"
        className="inline-block text-sm text-primary-blue font-medium hover:underline"
      >
        ← Back to sign in
      </Link>
    </div>
  );
}
