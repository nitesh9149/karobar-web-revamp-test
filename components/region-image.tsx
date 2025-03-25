import React from "react";
import Image, { ImageProps } from "next/image";

// Extends Image Component for seamless photo switch based on region
function RegionImage({ src, alt, ...rest }: ImageProps) {
  const region = process.env.NEXT_PUBLIC_REGION;
  return <Image src={`/region/${region}/img/${src}`} alt={alt} {...rest} />;
}

export default RegionImage;
