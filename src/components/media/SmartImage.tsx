import Image, { getImageProps } from "next/image";
import { getMedia } from "@/data/media";

export type SmartImageProps = {
  src: string; // key in mediaImages
  alt: string; // what is visible; "" only when a caption or adjacent text says the same
  sizes: string; // required; a SIZES preset or a justified custom value
  fill?: boolean; // default false: width and height come from the manifest
  priority?: boolean; // first-screen image: preload + loading="eager" + fetchPriority="high"
  quality?: 60 | 75 | 90; // default 75
  mobileSrc?: string; // art direction under 768px (renders <picture> through getImageProps)
  objectPosition?: string; // with fill; default "50% 50%"
  className?: string; // on the <img>
};

const MOBILE_MEDIA = "(max-width: 767px)";

export function SmartImage({
  src,
  alt,
  sizes,
  fill = false,
  priority = false,
  quality = 75,
  mobileSrc,
  objectPosition,
  className,
}: SmartImageProps): React.JSX.Element {
  const media = getMedia(src);
  const position = fill ? { objectPosition: objectPosition ?? "50% 50%" } : undefined;

  if (mobileSrc) {
    const mobile = getMedia(mobileSrc);
    const common = { alt, sizes, quality };
    const { props: desktopProps } = getImageProps({
      ...common,
      src,
      ...(fill ? { fill: true } : { width: media.width, height: media.height }),
    });
    const { props: mobileProps } = getImageProps({
      ...common,
      src: mobileSrc,
      ...(fill ? { fill: true } : { width: mobile.width, height: mobile.height }),
    });

    return (
      <picture>
        <source
          media={MOBILE_MEDIA}
          srcSet={mobileProps.srcSet}
          sizes={sizes}
          {...(fill ? {} : { width: mobile.width, height: mobile.height })}
        />
        {/* getImageProps cannot blur and a preload link would fetch both sources:
            the dominant colour is the placeholder and the <img> itself is prioritised. */}
        <img
          {...desktopProps}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          className={className}
          style={{ ...desktopProps.style, ...position, backgroundColor: media.color }}
        />
      </picture>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      sizes={sizes}
      quality={quality}
      placeholder="blur"
      blurDataURL={media.blurDataURL}
      {...(fill ? { fill: true } : { width: media.width, height: media.height })}
      {...(priority ? { preload: true, loading: "eager" as const, fetchPriority: "high" as const } : {})}
      className={className}
      style={position}
    />
  );
}
