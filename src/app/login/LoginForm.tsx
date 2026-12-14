"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/login/actions";
import { ArrowRightIcon } from "@/components/WayfarerPrimitives";

const initialState: LoginState = { error: "" };

const fieldClass =
  "w-full rounded-[8px] border border-line bg-surface-2 px-3.5 py-2.5 text-[14px] text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus:bg-surface";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState
  );

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-4">
      {state.error ? (
        <p
          role="alert"
          className="rounded-[8px] border border-error/40 bg-error/10 px-3.5 py-2.5 text-[13px] leading-relaxed text-error"
        >
          {state.error}
        </p>
      ) : null}

      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium text-ink-soft">Email</span>
        <input
          className={fieldClass}
          type="email"
          name="email"
          autoComplete="email"
          required
          placeholder="name@email.com"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium text-ink-soft">Password</span>
        <input
          className={fieldClass}
          type="password"
          name="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
        />
      </label>

      <button
        type="submit"
        disabled={pending}
        className="mt-2 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-ink px-6 text-[14px] font-medium text-canvas transition-opacity duration-200 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>{pending ? "Processing..." : "Sign in"}</span>
        <ArrowRightIcon size={15} />
      </button>
    </form>
  );
}
