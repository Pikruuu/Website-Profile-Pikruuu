"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/login/actions";

const initialState: LoginState = { error: "" };

const fieldClass =
    "w-full border border-line bg-surface-2 px-4 py-3.5 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-lime-600";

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
                    className="rounded-[14px] border border-error/40 bg-error/10 px-4 py-3 text-xs leading-relaxed text-error"
                >
                    {state.error}
                </p>
            ) : null}

            <label className="flex flex-col gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
                    Email
                </span>
                <input
                    className={fieldClass}
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    placeholder="name@email.com"
                />
            </label>

            <label className="flex flex-col gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
                    Password
                </span>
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
                className="mt-2 inline-flex min-h-12 items-center justify-center gap-2 bg-lime px-6 py-3 text-[13px] font-bold text-obsidian shadow-sm transition-colors duration-300 hover:bg-lime-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {pending ? "Processing..." : "Sign In"}
                <span aria-hidden="true">→</span>
            </button>
        </form>
    );
}
