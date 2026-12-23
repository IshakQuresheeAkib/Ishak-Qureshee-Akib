import Image from "next/image";
import "./AnimatedAvatar.css";

interface AnimatedAvatarProps {
  src: string;
  alt: string;
  priority?: boolean;
}

export default function AnimatedAvatar({
  src,
  alt,
  priority = false,
}: AnimatedAvatarProps): React.ReactElement {
  return (
    <div className="animated-avatar-wrapper flex shrink-0 items-center justify-center">
      <div className="animated-avatar relative h-[clamp(13rem,62vw,17.5rem)] w-[clamp(13rem,62vw,17.5rem)] overflow-hidden rounded-full sm:h-80 sm:w-80 xl:h-96 xl:w-96 3xl:h-112.5 3xl:w-112.5">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 335px) 208px, (max-width: 639px) 62vw, (max-width: 1279px) 320px, (max-width: 1935px) 384px, 450px"
          className="object-cover"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          quality={75}
        />
      </div>
    </div>
  );
}
