
import { cn } from "@/lib/utils";
import Image from "next/image";

function AppLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("text-current", className)}
    >
      <path
        d="M12 4.5C7.30558 4.5 3.39086 7.82843 2 12C3.39086 16.1716 7.30558 19.5 12 19.5C16.6944 19.5 20.6091 16.1716 22 12C20.6091 7.82843 16.6944 4.5 12 4.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 17L9.5 14.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M17 17L14.5 14.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}


export function DynamicAppLogo({ className, logoUrl }: { className?: string, logoUrl?: string | null }) {
  if (logoUrl) {
    return (
      <div className={cn("relative", className)}>
        <Image
          src={logoUrl}
          alt="App Logo"
          fill
          className="object-contain"
        />
      </div>
    );
  }

  return <AppLogo className={className} />;
}
