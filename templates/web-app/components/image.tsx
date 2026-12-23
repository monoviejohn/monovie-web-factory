import type { ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

// Reusable image component that enforces the accessibility rule:
// informative images require alt text; decorative images may use an empty alt.
//
// Type-level enforcement: `alt` is required unless `decorative` is true.
type InformativeImageProps = {
  src: string;
  alt: string;
  decorative?: false;
} & Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt">;

type DecorativeImageProps = {
  src: string;
  alt?: string;
  decorative: true;
} & Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt">;

export type ImageProps = InformativeImageProps | DecorativeImageProps;

export function Image({ src, alt, decorative = false, className, ...props }: ImageProps) {
  const resolvedAlt = decorative ? "" : alt ?? "";

  if (process.env.NODE_ENV === "development" && !decorative && !resolvedAlt) {
    console.warn(
      "[Image] Informative images require an alt prop. Pass alt or set decorative={true}."
    );
  }

  return (
    <img
      src={src}
      alt={resolvedAlt}
      className={cn("block max-w-full h-auto rounded-md", className)}
      {...props}
    />
  );
}
