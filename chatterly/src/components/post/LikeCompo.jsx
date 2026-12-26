import { useState } from "react";
import API from "../../api";

function LikeCompo({ post, currentUser, setChatters }) {
  const [likedUsers, setLikedUsers] = useState([]);
  const [showLikedUsers, setShowLikedUsers] = useState(false);

  // Profile image URL
  const getImageUrl = (image) => {
    const url = typeof image === "string" ? image : image?.url;

    if (!url) return "/default-avatar.png";

    return url.startsWith("http") ? url : `http://localhost:5000${url}`;
  };

  if (!post) return null;

  const isLiked = post.likedBy?.some(
    (user) => String(user._id || user) === String(currentUser?._id),
  );

  // Like or unlike chatters
  const handleLike = async () => {
    try {
      const res = await API.post(`/posts/${post._id}/like`);

      setChatters((prev) =>
        prev.map((item) => {
          if (item._id !== post._id) return item;

          const updatedLikedBy = res.data.liked
            ? [...(item.likedBy || []), currentUser]
            : (item.likedBy || []).filter(
                (user) => String(user._id || user) !== String(currentUser._id),
              );

          return {
            ...item,
            likes: res.data.likes,
            likedBy: updatedLikedBy,
          };
        }),
      );
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  // Show users who liked
  const handleShowLikes = async () => {
    try {
      const res = await API.get(`/posts/${post._id}/likes`);
      setLikedUsers(res.data.likedBy);
      setShowLikedUsers(true);
    } catch (err) {
      console.error("Error fetching liked users:", err);
    }
  };

  return (
    <div className="relative flex flex-col sm:flex-row items-center gap-2 flex-1 py-2">
      <button onClick={handleLike}>{isLiked ? "❤️" : "🤍"}</button>

      <button onClick={handleShowLikes}>{post.likes || 0} Likes</button>

      {showLikedUsers && (
        <div className="absolute top-full left-0 z-20 bg-black border rounded-lg p-4 shadow-lg w-64">
          <div className="flex justify-between mb-3">
            <h3 className="font-bold text-white">Liked by</h3>
            <button onClick={() => setShowLikedUsers(false)}>✕</button>
          </div>

          {likedUsers.length === 0 ? (
            <p className="text-gray-400">No likes yet.</p>
          ) : (
            likedUsers.map((user) => (
              <div key={user._id} className="flex gap-2 mb-3">
                <img
                  src={getImageUrl(user.profileImg)}
                  alt={user.name}
                  className="w-8 h-8 rounded-full"
                />
                <div>
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-gray-500 text-sm">@{user.username}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default LikeCompo;
