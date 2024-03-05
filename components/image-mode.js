import React from "react";

// these component's are defined so that
// switch image with theme work seamlessly

function LightAndClassicModeImage(props) {
  return <div data-hide-on-theme="light" {...props} />;
}

function DarkModeImage(props) {
  return <div data-hide-on-theme="dark-and-classic" {...props} />;
}

export { LightAndClassicModeImage, DarkModeImage };
