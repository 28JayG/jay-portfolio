import Image from "next/image";
import type { Screenshot } from "@/data/types";
import { cn } from "@/lib/utils";

/**
 * A real product screenshot in a thin browser-style frame. Optimised by next/image
 * (responsive srcset, lazy-loaded) and sized from its intrinsic dimensions, so no layout shift.
 */
export const ProjectScreenshot = ({
  shot,
  caption,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  className,
}: {
  shot: Screenshot;
  caption?: string;
  sizes?: string;
  className?: string;
}) => {
  return (
    <figure className={cn("overflow-hidden rounded-md border border-line bg-bg", className)}>
      <div aria-hidden className="flex items-center gap-1.5 border-b border-line px-3 py-2">
        <span className="size-1.5 rounded-full bg-line" />
        <span className="size-1.5 rounded-full bg-line" />
        <span className="size-1.5 rounded-full bg-line" />
      </div>
      <Image
        src={shot.src}
        alt={shot.alt}
        width={shot.width}
        height={shot.height}
        sizes={sizes}
        className="h-auto w-full"
      />
      {caption ? (
        <figcaption className="border-t border-line px-4 py-3 text-sm text-muted">{caption}</figcaption>
      ) : null}
    </figure>
  );
};
