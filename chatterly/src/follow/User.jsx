import { useState } from "react";
import { Link } from "react-router-dom";
function User({ userId, username, name, profileImg, bio, onFollow }) {
  const getImageUrl = (image) => {
    const url = typeof image === "string" ? image : image?.url;

    if (!url) return "/default-avatar.png";

    return url.startsWith("http") ? url : `http://localhost:5000${url}`;
  };

  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    try {
      setLoading(true);
      await onFollow(userId);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-3 flex hover:bg-[rgba(231,233,234,0.1)] px-5">
      <div className="flex gap-3 min-w-0">
        {/* Profile image */}
        <div className="rounded-full w-11 h-11 mt-1 overflow-hidden shrink-0">
          <img
            src={getImageUrl(profileImg)}
            alt={name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* User information */}
        <div className="text-[0.9rem] flex flex-col min-w-0">
          <Link
            to={`/${username}`}
            className="font-bold text-black dark:text-white hover:underline"
          >
            <h1 className="text-white font-bold">{name}</h1>
          </Link>
          <p className="text-gray-400">@{username}</p>

          {bio && <p className="text-gray-300 mt-1 break-words">{bio}</p>}
        </div>
      </div>

      {/* Follow button */}
      <div className="ml-auto pl-2 shrink-0">
        <button
          onClick={handleClick}
          disabled={loading}
          className="bg-white text-black text-sm font-bold px-4 py-1.5 rounded-full hover:bg-gray-200 disabled:opacity-50"
        >
          {loading ? "Following..." : "Follow"}
        </button>
      </div>
    </div>
  );
}

export default User;
