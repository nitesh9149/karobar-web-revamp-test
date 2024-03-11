// These component's are defined so that
// switch image with theme work seamlessly

function LightModeImage(props) {
  return <div data-hide-on-theme="dark-classic" {...props} />;
}

function LightAndClassicModeImage(props) {
  return <div data-hide-on-theme="dark" {...props} />;
}

function DarkAndClassicModeImage(props) {
  return <div data-hide-on-theme="light" {...props} />;
}

function DarkModeImage(props) {
  return <div data-hide-on-theme="light-classic" {...props} />;
}

export {
  LightModeImage,
  DarkModeImage,
  LightAndClassicModeImage,
  DarkAndClassicModeImage,
};
