import React from "react";
import Image, { ImageLoaderProps, ImageProps } from "next/image";

type PageProps = ImageProps & {
  src: string;
  alt: string;
};

const imageLoader = ({ src }: ImageLoaderProps) => {
  return src;
};

const DisplayImage = ({ src, alt, ...props }: PageProps) => {
  return <Image loader={src.startsWith("http") ? imageLoader : undefined} src={src.startsWith("/uploads") ? "/api" + src : src} alt={alt} {...props} />;
};

export default DisplayImage;
