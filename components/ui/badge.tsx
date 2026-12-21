import * as React from "react";

import { cn } from "@/lib/utils";

function Badge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "rounded-full bg-sky/12 px-3.5 py-2 text-[13px] font-semibold text-deep",
        className,
      )}
      {...props}
    />
  );
}

export { Badge };
