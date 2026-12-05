"use client";

import { startTransition, useActionState, useTransition, useState, type ReactNode } from "react";
import type { ActionState } from "@/lib/types";

export function Notice({ state }: { state: ActionState }) {
  if (state.error) return <p role="alert" className="notice notice-error">{state.error}</p>;
  if (state.ok) return <p role="status" className="notice notice-ok">{state.ok}</p>;
  return null;
}

type Props = {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  submit: string;
  pendingLabel?: string;
  className?: string;
  confirm?: string;
  children: ReactNode;
};

/** Form yang tidak mengosongkan isian saat server mengembalikan kesalahan. */
export function ActionForm({ action, submit, pendingLabel = "Memproses…", className = "space-y-4", confirm, children }: Props) {
  const [state, dispatch, pending] = useActionState(action, {});
  return (
    <form
      method="post"
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        if (confirm && !window.confirm(confirm)) return;
        const data = new FormData(event.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      {children}
      <Notice state={state} />
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? pendingLabel : submit}
      </button>
    </form>
  );
}

export function ActionButton({ action, label, confirm, danger }: { action: () => Promise<ActionState>; label: string; confirm?: string; danger?: boolean }) {
  const [state, setState] = useState<ActionState>({});
  const [pending, start] = useTransition();
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        className={`btn ${danger ? "btn-danger" : ""}`}
        disabled={pending}
        onClick={() => {
          if (confirm && !window.confirm(confirm)) return;
          start(async () => setState((await action()) ?? {}));
        }}
      >
        {label}
      </button>
      {state.error && <Notice state={state} />}
    </span>
  );
}
