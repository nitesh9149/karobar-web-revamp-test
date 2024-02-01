import React from "react";
import { Avatar as A, AvatarImage, AvatarFallback } from "../ui/avatar";

export default function Avatar({ fallback, size = 3, src, alt, ...props }) {
  return (
    <A size={size} {...props}>
      <AvatarImage sr={src} alt={alt} />
      <AvatarFallback>{fallback}</AvatarFallback>
    </A>
  );
}
