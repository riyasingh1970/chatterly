import { useState, useEffect, useRef } from "react";
import EmojiPicker, { Theme } from "emoji-picker-react";

export default function EmojiPickerBox({
  setFormData,
  setComment,
  position = "bottom",
}) {
  const [showEmoji, setShowEmoji] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowEmoji(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const onEmojiClick = (emojiData) => {
    if (setComment) {
      setComment((prev) => prev + emojiData.emoji);
    } else if (setFormData) {
      setFormData((prev) => ({
        ...prev,
        text: prev.text + emojiData.emoji,
      }));
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <i
        className={`fa-solid fa-face-smile cursor-pointer p-2 rounded-full transition-all duration-200 ${
          showEmoji ? "text-blue-400" : "text-white hover:bg-blue-500/10"
        }`}
        onClick={() => setShowEmoji((prev) => !prev)}
      ></i>

      {showEmoji && (
        <div
          className={`absolute right-0 z-[9999] ${
            position === "top" ? "bottom-10 mb-2" : "top-10 mt-2"
          }`}
        >
          <EmojiPicker
            width={320}
            height={320}
            theme={Theme.DARK}
            onEmojiClick={onEmojiClick}
          />
        </div>
      )}
    </div>
  );
}
