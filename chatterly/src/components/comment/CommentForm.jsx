import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import EmojiPickerBox from "../postForm/EmojiPicker";
import API from "../../api";
import { useToast } from "../../context/useToast";

import { addComment, updateComment } from "./commentSlice";

function CommentForm({
  postId,
  isEditing,
  editComment,
  setIsEditing,
  setEditComment,
}) {
  const dispatch = useDispatch();

  const authUser = useSelector((state) => state.auth.authUser);

  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const { showToast } = useToast();
  // Profile image URL
  const getImageUrl = (image) => {
    const url = typeof image === "string" ? image : image?.url;

    if (!url) return "/default-avatar.png";

    return url.startsWith("http") ? url : `http://localhost:5000${url}`;
  };

  // Edit button click hone par old comment show karo
  useEffect(() => {
    if (isEditing && editComment) {
      setComment(editComment.content);
    } else {
      setComment("");
    }
  }, [isEditing, editComment]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!comment.trim() || loading) return;

    try {
      setLoading(true);

      if (isEditing && editComment) {
        // UPDATE COMMENT
        const res = await API.put(`/comments/${editComment._id}`, {
          content: comment.trim(),
        });

        dispatch(
          updateComment({
            postId,
            comment: res.data,
          }),
        );

        setIsEditing(false);
        setEditComment(null);

        showToast("Comment updated successfully!", "success");
      } else {
        // CREATE COMMENT
        const res = await API.post(`/posts/${postId}/comments`, {
          content: comment.trim(),
        });

        dispatch(
          addComment({
            postId,
            comment: res.data,
          }),
        );

        showToast("Comment added successfully!", "success");
      }

      setComment("");
    } catch (err) {
      console.error("Comment error:", err);

      showToast(
        isEditing ? "Failed to update comment!" : "Failed to add comment!",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-3 p-3 border-b border-gray-700">
      <img
        src={getImageUrl(authUser?.profileImg)}
        alt="Current user"
        className="w-10 h-10 rounded-full object-cover"
      />

      <form onSubmit={handleSubmit} className="flex items-center w-full gap-2">
        <input
          className="bg-transparent flex-1 outline-none text-white h-10"
          placeholder={isEditing ? "Edit comment..." : "Add a comment..."}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />

        <EmojiPickerBox setComment={setComment} position="top" />

        <button
          type="submit"
          disabled={!comment.trim() || loading}
          className="text-white cursor-pointer disabled:opacity-40 px-2"
        >
          {loading ? (
            <i className="fa-solid fa-spinner fa-spin"></i>
          ) : isEditing ? (
            <i className="fa-solid fa-check"></i>
          ) : (
            <i className="fa-solid fa-paper-plane"></i>
          )}
        </button>
      </form>
    </div>
  );
}

export default CommentForm;
