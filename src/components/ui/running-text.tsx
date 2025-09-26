
"use client";

import { cn } from "@/lib/utils";
import { Info } from "lucide-react";

export function RunningText({ text, className }: { text: string; className?: string }) {
  return (
    <div
      className={cn(
        "relative flex w-full h-10 items-center overflow-hidden rounded-md border bg-background px-4",
        className
      )}
    >
      <Info className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-primary flex-shrink-0" />
      <div className="ml-8 w-full h-full flex items-center overflow-hidden">
         <p className="whitespace-nowrap animate-marquee text-sm font-semibold text-primary">
            {text}
        </p>
      </div>
    </div>
  );
}

// Add the marquee animation to your tailwind.config.ts
// keyframes: {
//   marquee: {
//     '0%': { transform: 'translateX(100%)' },
//     '100%': { transform: 'translateX(-100%)' },
//   },
// },
// animation: {
//   marquee: 'marquee 15s linear infinite',
// },

    