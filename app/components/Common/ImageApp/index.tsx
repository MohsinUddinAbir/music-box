import React from "react";
import Image, { ImageLoaderProps } from "next/image";
import cn from "classnames";

interface PageProps {
  className?: string;
  imageClass?: string;
  src: string;
  alt: string;
  width?: number | string;
  height?: number | string;
  priority?: boolean;
  objectFit?: any;
}

const imageLoader = ({ src }: ImageLoaderProps) => {
  return src;
};

const ImageApp = ({ className, imageClass, src, alt, width, height, priority, objectFit }: PageProps) => {
  return (
    <div className={cn(className, "relative")} style={{ width: width, height: height, minHeight: height }}>
      <Image
        loader={src.startsWith("http") ? imageLoader : undefined}
        src={src}
        alt={alt}
        fill={true}
        style={{ objectFit: objectFit }}
        quality={60}
        priority={priority}
        className={imageClass}
        placeholder="blur"
        unoptimized={true}
        blurDataURL={`${src}?auto=format,compress&q=1&blur=500&w=2`}
      />
    </div>
  );
};

export default ImageApp;
