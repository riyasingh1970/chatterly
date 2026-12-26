import { useState, useEffect, useRef } from "react";
import API from "../../api";
import { useToast } from "../../context/useToast";
function PostEllipse({
  _id,
  content,
  media,
  setShowEdit,
  setEditPost,
  onDelete,
  refreshPosts,
}) {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);
  const { showToast } = useToast();
  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleEdit = async () => {
    try {
      setEditPost({
        _id,
        content,
        media,
      });

      setShowEdit(true);
      setShowMenu(false);
    } catch (err) {
      console.log(err);
    }
  };

  const handleDelete = async () => {
    try {
      await API.delete(`/posts/${_id}`);

      if (onDelete) {
        onDelete(_id);
      }

      if (refreshPosts) {
        await refreshPosts();
      }

      setShowMenu(false);
      showToast("Post deleted successfully!", "success");
    } catch (err) {
      console.log(err);
      showToast("Failed to delete post!", "error");
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      {/* Three dots button */}
      <button
        type="button"
        onClick={() => setShowMenu((prev) => !prev)}
        className="p-2 rounded-full hover:bg-gray-800 cursor-pointer"
      >
        <i className="fa-solid fa-ellipsis text-white"></i>
      </button>

      {/* Dropdown Menu */}
      {showMenu && (
        <div className="absolute right-0 mt-2 w-48 bg-black border border-gray-700 rounded-xl shadow-lg z-50 overflow-hidden">
          <button
            type="button"
            onClick={handleEdit}
            className="w-full px-4 py-3 text-left hover:bg-gray-900 flex items-center gap-3 transition cursor-pointer"
          >
            <i className="fa-solid fa-pen"></i>
            <span>Edit Post</span>
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="w-full px-4 py-3 text-left hover:bg-gray-900 text-red-500 flex items-center gap-3 transition cursor-pointer"
          >
            <i className="fa-solid fa-trash"></i>
            <span>Delete Post</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default PostEllipse;
