import { useRef, useState } from "react";
import { Input } from "./ui/input";
import Image from "next/image";

export default function CustomUpload() {
  const inputRef = useRef();
  const [image, setImage] = useState(null);
  // Handle the change event when a file is selected
  const handleOnChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      setImage(URL.createObjectURL(event.target.files[0]));
    }
  };
  const onChooseFile = () => {
    inputRef.current.click();
  };
  const removeFile = () => {
    setImage(null);
  };
  return (
    <div className="flex items-center gap-2">
      {image && (
        <div className="relative">
          <button
            onClick={removeFile}
            className="material-symbols-outlined text-default text-12 absolute bg-secondary rounded-full w-4 h-4 border border-soft right-1 top-1"
          >
            close
          </button>
          <Image
            alt="Contact Image"
            src={image}
            width={80}
            height={80}
            className="w-[80px] h-[80px] rounded-4 border border-soft object-cover"
          />
        </div>
      )}
      <Input
        ref={inputRef}
        onChange={handleOnChange}
        className="hidden"
        accept="image/png, image/jpeg, image/jpg"
        type="file"
      />
      <button
        onClick={onChooseFile}
        className="material-symbols-outlined flex items-center text-icon-icon justify-center cursor-pointer text-32 border border-border w-[80px] h-[80px] rounded-4"
      >
        add_a_photo
      </button>
    </div>
  );
}
