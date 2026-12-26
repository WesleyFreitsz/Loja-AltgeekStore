"use client";

import { createContext, use, useActionState, useId, type ComponentProps, type FormEventHandler, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/form-state";

const FormContext = createContext<FormState>({});

interface ActionFormProps {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  onSubmit?: FormEventHandler<HTMLFormElement>;
  className?: string;
  children: ReactNode;
}

export function ActionForm({ action, onSubmit, className, children }: ActionFormProps) {
  const [state, formAction] = useActionState(action, {});
  return (
    <FormContext value={state}>
      <form action={formAction} onSubmit={onSubmit} className={className}>
        {children}
        <div aria-live="polite" className="col-span-full empty:hidden">
          {state.message && <p className="font-bold text-error">{state.message}</p>}
          {state.success && <p className="font-bold text-green">{state.success}</p>}
        </div>
      </form>
    </FormContext>
  );
}

function useField(name: string, fallback: string | number | undefined) {
  const { fields, values } = use(FormContext);
  const id = useId();
  const error = fields?.[name]?.[0];
  return {
    error,
    errorId: `${id}-error`,
    control: {
      id,
      name,
      defaultValue: values?.[name] ?? fallback,
      "aria-invalid": Boolean(error),
      "aria-describedby": error ? `${id}-error` : undefined,
    },
  };
}

interface FieldShellProps {
  id: string;
  label: string;
  error?: string;
  errorId: string;
  className?: string;
  children: ReactNode;
}

function FieldShell({ id, label, error, errorId, className, children }: FieldShellProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-bold">
        {label}
      </label>
      {children}
      {error && (
        <p id={errorId} className="mt-1 text-sm font-bold text-error">
          {error}
        </p>
      )}
    </div>
  );
}

interface FieldProps {
  name: string;
  label: string;
  className?: string;
  defaultValue?: string | number;
}

export function Field({ name, label, className, defaultValue, ...input }: FieldProps & Omit<ComponentProps<"input">, keyof FieldProps>) {
  const { control, error, errorId } = useField(name, defaultValue);
  return (
    <FieldShell id={control.id} label={label} error={error} errorId={errorId} className={className}>
      <input className="input" {...input} {...control} />
    </FieldShell>
  );
}

export function TextArea({ name, label, className, defaultValue, ...input }: FieldProps & Omit<ComponentProps<"textarea">, keyof FieldProps>) {
  const { control, error, errorId } = useField(name, defaultValue);
  return (
    <FieldShell id={control.id} label={label} error={error} errorId={errorId} className={className}>
      <textarea className="input" {...input} {...control} />
    </FieldShell>
  );
}

export function Select({ name, label, className, defaultValue, children }: FieldProps & { children: ReactNode }) {
  const { control, error, errorId } = useField(name, defaultValue);
  return (
    <FieldShell id={control.id} label={label} error={error} errorId={errorId} className={className}>
      <select className="input" key={control.defaultValue} {...control}>
        {children}
      </select>
    </FieldShell>
  );
}

export function Checkbox({ name, label, defaultChecked }: { name: string; label: string; defaultChecked: boolean }) {
  const { values } = use(FormContext);
  const checked = values ? values[name] === "on" : defaultChecked;
  return (
    <label className="flex min-h-11 items-center gap-3 font-bold">
      <input type="checkbox" name={name} defaultChecked={checked} key={String(checked)} className="size-5 accent-magenta" />
      {label}
    </label>
  );
}

interface SubmitButtonProps extends Omit<ComponentProps<"button">, "type"> {
  pendingLabel?: string;
}

export function SubmitButton({ pendingLabel, children, disabled, className = "btn", ...button }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button {...button} type="submit" disabled={disabled || pending} aria-busy={pending} className={className}>
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}
