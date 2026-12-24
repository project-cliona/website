"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input, type InputProps } from "@/components/ui/Input";

/** Password field with an eye toggle to show / hide what was typed. */
const PasswordInput = React.forwardRef<HTMLInputElement, Omit<InputProps, "type" | "trailingSlot">>(
  (props, ref) => {
    const [visible, setVisible] = React.useState(false);
    const Icon = visible ? EyeOff : Eye;

    return (
      <Input
        ref={ref}
        type={visible ? "text" : "password"}
        autoComplete={props.autoComplete ?? "current-password"}
        {...props}
        trailingSlot={
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <Icon className="h-4 w-4" />
          </button>
        }
      />
    );
  }
);

PasswordInput.displayName = "PasswordInput";

export { PasswordInput };
