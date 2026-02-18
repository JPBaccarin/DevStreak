"use client";

import * as React from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";

import { cn } from "@/lib/utils";

function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "bg-input focus-visible:ring-ring/50 data-checked:bg-primary data-checked:ring-primary focus-visible:ring-[3px] h-5 w-8 inline-flex items-center rounded-full border-transparen ring-offset-background transition-[background-color,box-shadow] hover:cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ring-1 outline-hidden",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "bg-background shadow-sm ring-0 size-4 block rounded-full transition-transform data-checked:translate-x-3 translate-x-0.5",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
