"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/input";
import { resetPasswordAction } from "@/lib/auth/actions";
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/validation/auth";

export function ResetPasswordForm() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema) });

  const onSubmit = handleSubmit((values) => {
    setError(null);
    startTransition(async () => {
      const result = await resetPasswordAction(values);
      if (result.ok) setDone(true);
      else setError(result.error);
    });
  });

  if (done) {
    return (
      <div className="space-y-4">
        <Alert tone="success">Your password has been updated. You can now sign in with your new password.</Alert>
        <Link href="/dashboard" className={buttonClasses("primary", "md", "w-full")}>
          Continue to dashboard
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {error && <Alert tone="error">{error}</Alert>}
      <div>
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="password">New password</Label>
          <button type="button" onClick={() => setShowPassword((v) => !v)} className="mb-1.5 inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline" aria-label={showPassword ? "Hide password" : "Show password"}>
            {showPassword ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        <Input
          id="password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
          {...register("password")}
        />
        <FieldError id="password-error" message={errors.password?.message} />
      </div>
      <div>
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="confirmPassword">Confirm new password</Label>
          <button type="button" onClick={() => setShowConfirmPassword((v) => !v)} className="mb-1.5 inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline" aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}>
            {showConfirmPassword ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
            {showConfirmPassword ? "Hide" : "Show"}
          </button>
        </div>
        <Input
          id="confirmPassword"
          type={showConfirmPassword ? "text" : "password"}
          autoComplete="new-password"
          aria-invalid={Boolean(errors.confirmPassword)}
          aria-describedby={errors.confirmPassword ? "confirm-error" : undefined}
          {...register("confirmPassword")}
        />
        <FieldError id="confirm-error" message={errors.confirmPassword?.message} />
      </div>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {pending ? "Saving…" : "Update Password"}
      </Button>
    </form>
  );
}
