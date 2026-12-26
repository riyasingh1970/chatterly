import React, { useState, useEffect } from "react";
import Like from "./LikeCompo";
import API from "../../api";

function PostIcon({ setShowComment, currentUser, setChatters, post }) {
  const [bookmarked, setBookmarked] = useState(false);

  const handleComment = () => {
    setShowComment(true);
  };

  // Check saved status when component loads
  useEffect(() => {
    const checkBookmark = async () => {
      try {
        const res = await API.get("/posts/saved");

        const isSaved = res.data.savedPosts.some(
          (savedPost) => String(savedPost._id) === String(post._id),
        );

        setBookmarked(isSaved);
      } catch (err) {
        console.error("Bookmark status error:", err);
      }
    };

    if (post?._id) {
      checkBookmark();
    }
  }, [post?._id]);

  // Save / Unsave post
  const handleBookmark = async () => {
    try {
      if (!post?._id) {
        console.log("Post ID is missing");
        return;
      }

      const res = await API.post(`/posts/${post._id}/save`);

      console.log("Backend response:", res.data);

      setBookmarked(res.data.saved);
    } catch (err) {
      console.error(
        "Bookmark error:",
        err.response?.status,
        err.response?.data || err.message,
      );
    }
  };

  return (
    <div className="flex justify-between items-center text-gray-400 mt-3 text-xs sm:text-sm">
      {/* Like */}
      <Like currentUser={currentUser} setChatters={setChatters} post={post} />

      {/* Comment */}
      <button
        onClick={handleComment}
        className="flex flex-col sm:flex-row items-center gap-1 flex-1 py-2 hover:text-white transition cursor-pointer"
      >
        <i className="fa-regular fa-comment text-white"></i>
        <span className="text-gray-400">Comments</span>
      </button>

      {/* Share */}
      <button className="flex flex-col sm:flex-row items-center gap-1 flex-1 py-2 hover:text-white transition cursor-pointer">
        <i className="fa-solid fa-arrow-up-from-bracket text-lg"></i>
        <span className="hidden sm:inline">Share</span>
      </button>

      {/* Bookmark */}
      <button
        onClick={handleBookmark}
        className="flex flex-col sm:flex-row items-center gap-1 flex-1 py-2 hover:text-white transition cursor-pointer"
      >
        {bookmarked ? (
          <i className="fa-solid fa-bookmark text-blue-500 text-lg"></i>
        ) : (
          <i className="fa-regular fa-bookmark text-lg"></i>
        )}

        <span className={bookmarked ? "text-blue-500" : "text-gray-400"}>
          Bookmark
        </span>
      </button>
    </div>
  );
}

export default PostIcon;
