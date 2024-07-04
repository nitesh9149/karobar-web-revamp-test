"use client";
import { useState } from "react";

function IFrameWithFallback({ linkEmbed, title }) {
  const [showVideo, setShowVideo] = useState(false);
  return (
    <iframe
      className="w-full h-[580px] mt-8 rounded-5"
      onLoad={() => {
        setShowVideo(true);
      }}
      style={{ opacity: showVideo ? 1 : 0 }}
      src={linkEmbed}
      title={title}
      allowFullScreen
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    ></iframe>
  );
}
export { IFrameWithFallback };
