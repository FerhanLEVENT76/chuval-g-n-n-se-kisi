import type { ComponentProps, ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Base = { id: string; label: string; error?: string | undefined; hint?: ReactNode; className?: string };

function Shell({ id, label, error, hint, className, children }: Base & { children: ReactNode }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Label htmlFor={id} className="eyebrow text-muted-foreground">
        {label}
      </Label>
      {children}
      {hint && !error ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const control = "h-11 rounded-none border-input bg-card text-sm shadow-none";

export function TextField({
  id,
  label,
  error,
  hint,
  className,
  ...input
}: Base & Omit<ComponentProps<typeof Input>, "id" | "className">) {
  return (
    <Shell id={id} label={label} error={error} hint={hint} {...(className ? { className } : {})}>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(control, error && "border-destructive")}
        {...input}
      />
    </Shell>
  );
}

export function TextAreaField({
  id,
  label,
  error,
  hint,
  className,
  ...input
}: Base & Omit<ComponentProps<typeof Textarea>, "id" | "className">) {
  return (
    <Shell id={id} label={label} error={error} hint={hint} {...(className ? { className } : {})}>
      <Textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn("min-h-24 rounded-none border-input bg-card text-sm shadow-none", error && "border-destructive")}
        {...input}
      />
    </Shell>
  );
}
