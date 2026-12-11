import Image from "next/image";
import groupeImage from "@/public/images/imageGroupePoncelet.jpeg";
import logo from "@/public/images/logo.jpeg";
import { cn } from "@/lib/utils";

export function GroupePonceletImage({ className }: { className?: string }) {
  return (
    <Image
      src={groupeImage}
      alt="Groupe Poncelet, Architectures et patrimoine"
      priority
      sizes="(min-width: 1024px) 58vw, 100vw"
      className={cn("h-auto w-full mix-blend-multiply", className)}
    />
  );
}

export function GroupePonceletLogo({
  className,
  surface = "light",
}: {
  className?: string;
  surface?: "light" | "dark";
}) {
  return (
    <Image
      src={logo}
      alt="Logo du Groupe Poncelet"
      priority
      sizes="16rem"
      className={cn(
        "h-auto w-full",
        surface === "dark" ? "invert mix-blend-screen" : "mix-blend-multiply",
        className,
      )}
    />
  );
}
