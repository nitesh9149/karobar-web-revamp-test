import { useEffect, useRef, useState } from "react";
import { Input } from "./ui/input";
import Image from "next/image";

export default function CustomUpload() {
  const inputRef = useRef();
  const [selectedFile, setSelectedFile] = useState();
  const [preview, setPreview] = useState();

  useEffect(() => {
    if (!selectedFile) {
      setPreview(undefined);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);

    // free memory when ever this component is unmounted
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const onSelectFile = (e) => {
    if (!e.target.files || e.target.files.length === 0) {
      setSelectedFile(undefined);
      return;
    }
    setSelectedFile(e.target.files[0]);
  };
  const onChooseFile = (e) => {
    e.preventDefault();
    inputRef.current.click();
  };
  const removeFile = () => {
    setSelectedFile(null);
    setPreview(null);
  };
  console.log(selectedFile);
  return (
    <div className="flex items-center gap-2">
      {preview && (
        <div className="relative">
          <button
            onClick={removeFile}
            className="material-symbols-outlined filled-icon text-default text-12 absolute bg-secondary rounded-full w-4 h-4 border border-soft right-1 top-1"
          >
            close
          </button>
          <Image
            alt="Contact Image"
            src={preview}
            width={80}
            height={80}
            className="w-[80px] h-[80px] rounded-4 border border-soft object-cover"
          />
        </div>
      )}
      <Input
        ref={inputRef}
        onChange={onSelectFile}
        className="hidden"
        accept="image/png, image/jpeg, image/jpg"
        type="file"
      />
      <button
        onClick={onChooseFile}
        className="material-symbols-outlined filled-icon flex items-center text-icon-icon justify-center cursor-pointer text-32 border border-border w-[80px] h-[80px] rounded-4"
      >
        add_a_photo
      </button>
    </div>
  );
}
