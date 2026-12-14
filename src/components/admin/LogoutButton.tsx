"use client";

import { useFormStatus } from "react-dom";
import { logoutAction } from "@/app/admin/actions";

function LogoutSubmit() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-9 cursor-pointer items-center justify-center rounded-[8px] border border-cms-line bg-cms-surface-2 px-3.5 text-[13px] font-medium text-cms-ink transition-colors hover:border-cms-accent disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Signing out..." : "Log out"}
    </button>
  );
}

export default function LogoutButton() {
  return (
    <form action={logoutAction}>
      <LogoutSubmit />
    </form>
  );
}
