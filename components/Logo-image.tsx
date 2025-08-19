import React from "react";
import Image, { ImageProps } from "next/image";
import RegionImage from "./region-image";
import { region } from "@/config/region";

function LogoImage(props: Omit<ImageProps, "alt"> & { absolute: boolean }) {
  return <RegionImage alt={`Logo of ${region.appName}`} {...props} />;
}

export default LogoImage;
