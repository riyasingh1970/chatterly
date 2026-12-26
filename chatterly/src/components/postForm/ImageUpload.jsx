import { useRef } from "react";

export default function ImageUpload({ image, setImage }) {
  const fileInputRef = useRef();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) setImage(file);
  };

  return (
    <>
      <i
        className={`fa-solid fa-image cursor-pointer transition-all duration-200
    ${
      image
        ? "text-blue-400 rounded-full p-2"
        : "text-white p-2 hover:bg-blue-500/10 rounded-full"
    }`}
        onClick={() => fileInputRef.current.click()}
      ></i>

      <input
        hidden
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleImageChange}
      />
    </>
  );
}
