import PostIcon from "./PostIcon";
import PostEllipse from "./PostEllipse";
import { useState } from "react";
import EditPost from "./EditPost";
import CommentPage from "../comment/CommentPage";
import { Link } from "react-router-dom";

function Post({
  _id,
  post,
  currentUser,
  profileImg,
  name,
  username,
  content,
  media,
  createdAt,
  createdBy,
  setChatters,
  updatePost,
  deletePost,
  refreshPosts,
}) {
  // Handle Cloudinary URLs and nested image objects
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

  const profileImageUrl = getImageUrl(profileImg) || "/default-avatar.png";

  const postImageUrl = getImageUrl(media);

  const timeAgo = (date) => {
    if (!date) return "";

    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);

    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;

    return `${Math.floor(seconds / 86400)}d`;
  };

  const [showEdit, setShowEdit] = useState(false);
  const [editPost, setEditPost] = useState(null);
  const [showComment, setShowComment] = useState(false);

  const ownerId = typeof createdBy === "object" ? createdBy?._id : createdBy;

  return (
    <div className="post border-b border-gray-600 p-3">
      <div className="flex">
        {/* Profile Image */}
        <div className="profile-img w-10 h-10 rounded-full overflow-hidden mr-3 mt-1 shrink-0">
          <img
            src={profileImageUrl}
            alt={username || "Profile"}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/default-avatar.png";
            }}
          />
        </div>

        <div className="post-container flex-1 min-w-0">
          {/* User Details */}
          <div className="user-detail flex justify-between items-center">
            <div className="flex items-center flex-wrap">
              <Link
                to={`/${username}`}
                className="font-bold text-black dark:text-white hover:underline"
              >
                <span className="font-bold text-[0.93rem]">{name}</span>
              </Link>

              <span className="text-gray-400 text-sm px-2">@{username}</span>

              <span className="text-gray-400 text-sm">
                • {timeAgo(createdAt)}
              </span>
            </div>

            <div>
              {/* Edit and Delete */}
              {currentUser &&
                ownerId &&
                String(ownerId) === String(currentUser._id) && (
                  <PostEllipse
                    _id={_id}
                    content={content}
                    media={postImageUrl}
                    setShowEdit={setShowEdit}
                    setEditPost={setEditPost}
                    onDelete={deletePost}
                    refreshPosts={refreshPosts}
                  />
                )}

              {/* Edit Post */}
              {showEdit && editPost && (
                <EditPost
                  _id={editPost._id || _id}
                  content={editPost.content ?? content}
                  media={getImageUrl(editPost.media ?? media)}
                  onClose={() => {
                    setShowEdit(false);
                    setEditPost(null);
                  }}
                  onUpdate={updatePost}
                  refreshPosts={refreshPosts}
                />
              )}
            </div>
          </div>

          {/* Post Content */}
          <div className="content text-[0.93rem] mt-1">
            <p>{content}</p>
          </div>

          {/* Post Media */}
          {postImageUrl && (
            <div className="media my-2 w-full border border-gray-600 overflow-hidden rounded-xl">
              <img
                src={postImageUrl}
                alt="Post media"
                className="w-full h-64 sm:h-72 md:h-76 lg:h-80 object-cover"
                onError={(e) => {
                  console.error("Post image failed:", e.currentTarget.src);
                  e.currentTarget.onerror = null;
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          )}

          {/* Like, Comment, Share, Bookmark */}
          <PostIcon
            setShowComment={setShowComment}
            currentUser={currentUser}
            setChatters={setChatters}
            post={post}
          />

          {/* Comments */}
          {showComment && (
            <CommentPage onClose={() => setShowComment(false)} postId={_id} />
          )}
        </div>
      </div>
    </div>
  );
}

export default Post;
