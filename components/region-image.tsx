import React from "react";
import Image, { ImageProps } from "next/image";

// Extends Image Component for seamless photo switch based on region
function RegionImage({
  src,
  alt,
  absolute,
  ...rest
}: ImageProps & { absolute: boolean }) {
  const region = process.env.NEXT_PUBLIC_REGION;
  return (
    <Image
      src={absolute ? src : `/region/${region}/img/${src}`}
      alt={alt}
      unoptimized
      {...rest}
    />
  );
}

export default RegionImage;
