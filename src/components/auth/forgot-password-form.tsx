"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, MailCheck } from "lucide-react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/input";
import { forgotPasswordAction } from "@/lib/auth/actions";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/validation/auth";

export function ForgotPasswordForm() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = handleSubmit((values) => {
    setError(null);
    startTransition(async () => {
      const result = await forgotPasswordAction(values);
      if (result.ok) setSuccess(result.message ?? "Check your email.");
      else setError(result.error);
    });
  });

  if (success) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center rounded-2xl border border-brand-200 bg-brand-50/70 px-5 py-6 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-700 shadow-sm">
            <MailCheck className="h-6 w-6" aria-hidden />
          </span>
          <h2 className="mt-3 text-lg font-bold text-forest-950">Check your email</h2>
          <p className="mt-1 text-sm leading-6 text-forest-700">{success}</p>
          <p className="mt-2 text-xs leading-5 text-forest-600">Open the password reset link on this device. If it is not in your inbox, check your spam or junk folder.</p>
        </div>
        <Link href="/sign-in" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-sage-300 bg-white px-5 py-3 text-sm font-semibold text-forest-900 transition hover:bg-sage-50">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to sign in
        </Link>
        <button type="button" onClick={() => setSuccess(null)} className="min-h-10 w-full text-sm font-medium text-brand-700 hover:underline">
          Try another email address
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {error && <Alert tone="error">{error}</Alert>}
      <div>
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          type="email"
          autoFocus
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
        />
        <FieldError id="email-error" message={errors.email?.message} />
      </div>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {pending ? "Sending…" : "Send Reset Link"}
      </Button>
    </form>
  );
}
