"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

import { AuthForm } from "~/app/_components/auth-form";
import { afterAuthPath } from "~/lib/paths";
import { api } from "~/trpc/react";

async function signInWith(values: { username: string; password: string }) {
  const result = await signIn("credentials", { ...values, redirect: false });
  return result?.error ? "Wrong username or password" : null;
}

export function LoginClient({ pendingUrl }: { pendingUrl?: string }) {
  const router = useRouter();
  return (
    <AuthForm
      mode="login"
      onSubmit={async (values) => {
        const error = await signInWith(values);
        if (!error) {
          router.push(afterAuthPath(pendingUrl));
          router.refresh();
        }
        return error;
      }}
    />
  );
}

export function SignupClient({ pendingUrl }: { pendingUrl?: string }) {
  const router = useRouter();
  const register = api.auth.register.useMutation();
  return (
    <AuthForm
      mode="signup"
      onSubmit={async (values) => {
        try {
          await register.mutateAsync(values);
        } catch (e) {
          return e instanceof Error
            ? e.message
            : "Could not create the account";
        }
        const error = await signInWith(values);
        if (!error) {
          router.push(afterAuthPath(pendingUrl));
          router.refresh();
        }
        return error;
      }}
    />
  );
}
