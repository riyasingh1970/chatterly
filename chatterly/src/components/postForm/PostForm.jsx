import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import EmojiPickerBox from "./EmojiPicker";
import ImageUpload from "./ImageUpload";
import API from "../../api";
import { useToast } from "../../context/useToast";

import { addPost } from "../post/postSlice";

export default function PostForm() {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // Current logged-in user from Redux
  const authUser = useSelector((state) => state.auth.authUser);

  const [formData, setFormData] = useState({
    text: "",
    image: null,
  });

  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);

  // Profile image URL
  const getImageUrl = (image) => {
    const url = typeof image === "string" ? image : image?.url;

    if (!url) return "/default-avatar.png";

    return url.startsWith("http") ? url : `http://localhost:5000${url}`;
  };

  // Generate image preview and clean up object URL
  useEffect(() => {
    if (!formData.image) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(formData.image);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [formData.image]);

  // Create post
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;
    if (!formData.text.trim() && !formData.image) return;

    const data = new FormData();
    data.append("text", formData.text);

    if (formData.image) {
      data.append("image", formData.image);
    }

    try {
      setLoading(true);

      const res = await API.post("/posts", data);

      // Add new post to Redux store
      dispatch(addPost(res.data));

      showToast("Post created successfully!", "success");

      setFormData({
        text: "",
        image: null,
      });
    } catch (err) {
      console.error("Post creation error:", err);

      showToast(
        err.response?.data?.message || "Failed to create post!",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border-b border-gray-700">
      <div className="flex p-3">
        {/* Current user avatar */}
        <img
          src={getImageUrl(authUser?.profileImg)}
          alt="Your profile"
          className="w-10 h-10 rounded-full mr-3 object-cover"
        />

        <form onSubmit={handleSubmit} className="flex-1 w-full">
          <div className="flex flex-col w-full">
            {/* Post text */}
            <input
              className="bg-transparent w-full outline-none text-white h-10"
              placeholder="What's happening?"
              value={formData.text}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  text: e.target.value,
                }))
              }
            />

            {/* Image preview */}
            {preview && (
              <div className="relative w-fit mt-3 mb-3">
                <img
                  src={preview}
                  alt="Post preview"
                  className="rounded-2xl max-w-md max-h-96 border border-gray-700"
                />

                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      image: null,
                    }))
                  }
                  className="absolute top-2 right-2 bg-black/60 w-8 h-8 rounded-full text-white"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Bottom toolbar */}
            <div className="flex items-center mt-3 w-full">
              <div className="flex items-center gap-4">
                <ImageUpload
                  image={formData.image}
                  setImage={(image) =>
                    setFormData((prev) => ({
                      ...prev,
                      image,
                    }))
                  }
                />

                <EmojiPickerBox setFormData={setFormData} position="bottom" />
              </div>

              <button
                type="submit"
                disabled={loading || (!formData.text.trim() && !formData.image)}
                className="ml-auto px-5 py-2 rounded-full font-semibold text-black bg-white disabled:bg-gray-500 disabled:cursor-not-allowed"
              >
                {loading ? "Posting..." : "Post"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
