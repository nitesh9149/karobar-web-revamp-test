import React from "react";
import { Unprotected } from "./unprotected";

export default function LoginLayout({ children }) {
  return <Unprotected>{children}</Unprotected>;
}
