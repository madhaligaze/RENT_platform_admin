// АВТОКОПИЯ из /shared основного репозитория — правьте там и запустите `pnpm sync:shared`.
import type { CSSProperties } from "react";
import type { MediaView } from "../contract";
import { cn } from "../cn";

/**
 * Адаптивная картинка из хранилища: srcset webp-вариантов, подложка из среднего цвета и размытого превью.
 * Без next/image — файлы уже нарезаны при загрузке и отдаются с CDN R2.
 */
export function Picture({
  media,
  alt,
  sizes = "100vw",
  className,
  imgClassName,
  priority = false,
  style,
}: {
  media: MediaView | null | undefined;
  alt: string;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  style?: CSSProperties;
}) {
  // Позиционирование задаёт вызывающий; без него — relative, чтобы img встал внутрь.
  const positioned = /\b(absolute|fixed|sticky)\b/.test(className ?? "");
  if (!media) {
    return <div className={cn("bg-concrete-deep", !positioned && "relative", className)} style={style} aria-hidden />;
  }
  return (
    <div
      className={cn("ph overflow-hidden", !positioned && "relative", className)}
      style={{ ...style, ["--tone" as string]: media.tone, ["--blur" as string]: `url(${media.blur})` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={media.src}
        srcSet={media.srcSet}
        sizes={sizes}
        alt={alt}
        width={media.w}
        height={media.h}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={cn("absolute inset-0 h-full w-full object-cover", imgClassName)}
      />
    </div>
  );
}
