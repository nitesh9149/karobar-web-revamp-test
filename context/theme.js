import React from "react";
import { ThemeProvider as T } from "next-themes";

export function ThemeProvider(props) {
  return (
    <T
      disableTransitionOnChange
      enableSystem={true}
      themes={["light", "dark", "classic"]}
      {...props}
    />
  );
}
