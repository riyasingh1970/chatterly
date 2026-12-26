import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import Comment from "./Comment";
import API from "../../api";
import { setComments } from "./commentSlice";

function CommentList({ postId, onEdit, editComment, onDelete }) {
  const dispatch = useDispatch();

  const comments = useSelector(
    (state) => state.comments.commentsByPost[postId],
  );

  useEffect(() => {
    if (!postId) return;

    let cancelled = false;

    const fetchComments = async () => {
      try {
        const res = await API.get(`/posts/${postId}/comments`);

        if (!cancelled) {
          dispatch(
            setComments({
              postId,
              comments: res.data,
            }),
          );
        }
      } catch (err) {
        console.error("Fetch comments error:", err);
      }
    };

    fetchComments();

    return () => {
      cancelled = true;
    };
  }, [postId, dispatch]);

  return (
    <div className="max-h-[400px] overflow-y-auto">
      {!comments ? (
        <p className="text-gray-400 text-sm py-3">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-gray-500 text-sm py-3">No comments yet.</p>
      ) : (
        comments.map((comment) => (
          <Comment
            key={comment._id}
            name={comment.name}
            username={comment.username}
            profileImg={comment.profileImg}
            content={comment.content}
            comment={comment}
            onEdit={onEdit}
            onDelete={onDelete}
            isEditing={editComment?._id === comment._id}
          />
        ))
      )}
    </div>
  );
}

export default CommentList;
