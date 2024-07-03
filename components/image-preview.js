import FsLightbox from "fslightbox-react";
import React, { useState } from "react";

export const ImagePreview = ({ src = [], children }) => {
  const [toggler, setToggler] = useState(false);
  return (
    <>
      <div
        onClick={(e) => {
          e.stopPropagation();
          setToggler(!toggler);
        }}
      >
        {children}
      </div>
      {src.some(
        (item) => item !== "" && item !== null && item !== undefined
      ) && <FsLightbox toggler={toggler} sources={src} />}
    </>
  );
};
