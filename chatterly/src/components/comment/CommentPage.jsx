import { useState } from "react";
import { useDispatch } from "react-redux";

import CommentList from "./CommentList";
import CommentForm from "./CommentForm";
import API from "../../api";
import { useToast } from "../../context/useToast";
import { deleteComment } from "./commentSlice";

function CommentPage({ onClose, postId }) {
  const dispatch = useDispatch();

  const [isEditing, setIsEditing] = useState(false);
  const [editComment, setEditComment] = useState(null);

  const { showToast } = useToast();

  // Edit comment
  const handleEdit = (comment) => {
    setEditComment(comment);
    setIsEditing(true);
  };

  // Delete comment
  const handleDelete = async (commentId) => {
    try {
      await API.delete(`/comments/${commentId}`);

      dispatch(
        deleteComment({
          postId,
          commentId,
        }),
      );

      if (editComment?._id === commentId) {
        setIsEditing(false);
        setEditComment(null);
      }

      showToast("Comment deleted successfully!", "success");
    } catch (err) {
      console.error("Delete comment error:", err);

      showToast("Failed to delete comment!", "error");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center">
      <div className="w-[90%] sm:w-[350px] md:w-[400px] lg:w-[430px] xl:w-[500px] bg-black border border-gray-700 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
          <h2 className="text-white font-semibold">Comments</h2>

          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>

        <div className="px-4">
          <CommentList
            postId={postId}
            onEdit={handleEdit}
            editComment={editComment}
            onDelete={handleDelete}
          />

          <CommentForm
            postId={postId}
            isEditing={isEditing}
            setIsEditing={setIsEditing}
            editComment={editComment}
            setEditComment={setEditComment}
          />
        </div>
      </div>
    </div>
  );
}

export default CommentPage;
