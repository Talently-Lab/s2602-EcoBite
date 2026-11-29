import { useState } from "react";
import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

type props = {
  id: string;
  label: string;
  error?: string;
} & ComponentProps<"input">;

export const PasswordField = ({
  id,
  label,
  error,
  autoComplete = "current-password",
  placeholder = "Ingresá tu contraseña",
  className,
  ...inputProps
}: props) => {
  const [visible, setVisible] = useState<boolean>(false);

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-[#000000]">
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          className={cn("h-10 border-[#00733D]/50 bg-[#FFFFFF] pr-10 max-sm:pr-14!", className)}
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          className={cn(
            "absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:right-3 sm:w-auto",
            error ? "text-destructive" : "text-[#00733D]",
          )}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error ? (
        <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
};
