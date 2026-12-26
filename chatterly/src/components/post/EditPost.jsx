import { useState } from "react";
import API from "../../api";
import ImageUpload from "../postForm/ImageUpload";
import EmojiPickerBox from "../postForm/EmojiPicker";
import { useToast } from "../../context/useToast";

function EditPost({ _id, content, media, onClose, onUpdate, refreshPosts }) {
  const [formData, setFormData] = useState({
    text: content || "",
    image: media || null,
  });
  const { showToast } = useToast();
  const [removeImage, setRemoveImage] = useState(false);

  const isDisabled = formData.text.trim() === "" && !formData.image;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isDisabled) return;

    const data = new FormData();

    data.append("content", formData.text);

    if (formData.image instanceof File) {
      data.append("media", formData.image);
    }
    data.append("removeImage", removeImage);
    try {
      const res = await API.put(`/posts/${_id}`, data);
      refreshPosts(); // refresh the post list after update

      showToast("Post updated successfully!", "success");
      onUpdate(res.data); // update parent state
      onClose();
    } catch (err) {
      console.log(err);
      showToast("Failed to update post!", "error");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-40">
      <div
        className="
            absolute
            top-[20%]
            left-[15%]
            xs:left-[5%]
            sm:left-[28%]
            md:left-[37%]
            lg:left-[28%]
            xl:left-[30%]
            2xl:left-[20%]
            w-[80%]
            sm:w-[400px]
            md:w-[400px]
            lg:w-[430px]
            xl:w-[500px]
          bg-black
            border border-gray-700
            rounded-2xl
            overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2 ">
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
          <button
            type="submit"
            form="editForm"
            disabled={isDisabled}
            className={`px-5 py-2 rounded-full font-bold ${
              isDisabled
                ? "bg-white/40 text-black cursor-row"
                : "bg-white text-black cursor-pointer"
            }`}
          >
            Save
          </button>
        </div>

        <div className="p-4 flex gap-3">
          <img
            src="/assets/Dl_SgL2i_normal.png"
            alt="avatar"
            className="w-10 h-10 rounded-full"
          />

          <form id="editForm" onSubmit={handleSubmit} className="flex-1">
            <input
              type="text"
              value={formData.text}
              placeholder="What's happening?"
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  text: e.target.value,
                }))
              }
              className="bg-transparent w-full text-white outline-none text-lg"
            />

            {formData.image && (
              <div className="relative mt-3">
                <img
                  src={
                    typeof formData.image === "string"
                      ? formData.image
                      : URL.createObjectURL(formData.image)
                  }
                  alt="preview"
                  className="rounded-2xl w-[90vw] h-70"
                />

                <button
                  type="button"
                  onClick={() => {
                    setFormData((prev) => ({
                      ...prev,
                      image: null,
                    }));
                    setRemoveImage(true);
                  }}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white"
                >
                  ✕
                </button>
              </div>
            )}

            <div className="flex justify-between items-center mt-4">
              <div className="flex items-center gap-4">
                <ImageUpload
                  image={formData.image}
                  setImage={(image) =>
                    setFormData({
                      ...formData,
                      image,
                    })
                  }
                />

                <EmojiPickerBox setFormData={setFormData} position="top" />
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
    //{" "}
  );
}

export default EditPost;
