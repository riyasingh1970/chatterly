import { useSelector } from "react-redux";

function Comment({
  name,
  username,
  profileImg,
  content,
  onEdit,
  comment,
  isEditing,
  onDelete,
}) {
  const currentUser = useSelector((state) => state.auth.authUser);
  // Profile image URL
  const getImageUrl = (image) => {
    if (!image) return "";

    let value = image;

    while (value && typeof value === "object") {
      value = value.url;
    }

    if (typeof value !== "string" || !value) return "";

    // Extract Cloudinary URL from an object-like string
    const cloudinaryMatch = value.match(
      /https:\/\/res\.cloudinary\.com\/[^\s'"}]+/,
    );

    if (cloudinaryMatch) {
      return cloudinaryMatch[0];
    }

    // Already a complete URL
    if (value.startsWith("http://") || value.startsWith("https://")) {
      return value;
    }

    // Local backend image
    return `http://localhost:5000/${value.replace(/^\/+/, "")}`;
  };

  const ownerId =
    typeof comment.createdBy === "object"
      ? comment.createdBy?._id
      : comment.createdBy;

  const isCommentOwner =
    currentUser?._id && ownerId && String(ownerId) === String(currentUser._id);

  return (
    <div
      className={`flex justify-between p-3 transition-all duration-200 ${
        isEditing
          ? "bg-gray-800/60 border-l-2 border-blue-500"
          : "hover:bg-gray-900/50"
      }`}
    >
      <div className="flex gap-3">
        <img
          src={getImageUrl(profileImg)}
          alt="Comment user"
          className="w-9 h-9 rounded-full object-cover"
        />

        <div>
          <b>{name}</b>

          <span className="text-gray-500 text-sm pl-1">@{username}</span>

          <p>{content}</p>
        </div>
      </div>

      {isCommentOwner && (
        <div className="text-sm flex gap-3">
          {/* Edit button */}
          <button
            type="button"
            title="Edit comment"
            onClick={() => onEdit(comment)}
            className={`cursor-pointer transition-all duration-200 ${
              isEditing ? "text-blue-500 scale-110" : "hover:text-blue-500"
            }`}
          >
            <i className="fa-solid fa-pen"></i>
          </button>

          {/* Delete button */}
          <button
            type="button"
            title="Delete comment"
            onClick={() => onDelete(comment._id)}
            className="cursor-pointer hover:text-red-500 transition-colors"
          >
            <i className="fa-solid fa-trash"></i>
          </button>
        </div>
      )}
    </div>
  );
}

export default Comment;
