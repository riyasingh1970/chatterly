import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ShowUsers from "./ShowUsers";

function ProfileHeader({
  username,
  name,
  profileImg,
  backgroundImg,
  bio,
  location,
  createdAt,
  followers,
  following,
  isMyProfile,
  isFollowing,
  onFollowToggle,
  onMessage,
  currentUser,
  followersList,
  followingList,
}) {
  const navigate = useNavigate();

  const [showUsers, setShowUsers] = useState(false);
  const [userType, setUserType] = useState("followers");
  const [followingLoading, setFollowingLoading] = useState(false);

  const getImageUrl = (image) => {
    const url = typeof image === "string" ? image : image?.url;

    if (!url) return "/default-avatar.png";

    return url.startsWith("http") ? url : `http://localhost:5000${url}`;
  };
  const profileImageUrl = getImageUrl(profileImg);

  const backgroundImageUrl = backgroundImg ? getImageUrl(backgroundImg) : "";

  const timeAgo = (date) => {
    if (!date) return "";

    const seconds = Math.floor((new Date() - new Date(date)) / 1000);

    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;

    return `${Math.floor(seconds / 86400)}d`;
  };

  const handleShowUsers = (type) => {
    setUserType(type);
    setShowUsers(true);
  };

  const handleFollow = async () => {
    if (followingLoading) return;

    try {
      setFollowingLoading(true);
      await onFollowToggle();
    } catch (error) {
      console.error("Follow error:", error);
    } finally {
      setFollowingLoading(false);
    }
  };

  return (
    <div className="mb-5">
      {/* Top Bar */}
      <div className="flex items-center p-3">
        <button onClick={() => navigate(-1)} className="text-xl">
          ←
        </button>

        <div className="ml-4">
          <h2 className="font-bold text-lg">{name}</h2>
          <p className="text-gray-400 text-sm">Posts</p>
        </div>
      </div>

      {/* Cover Image */}
      <div className="w-full h-48 bg-gray-800">
        {backgroundImageUrl && (
          <img
            src={backgroundImageUrl}
            alt="cover"
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Profile Image */}
      <div className="relative px-4">
        <div className="absolute -top-16 left-4">
          <img
            src={profileImageUrl}
            alt="profile"
            className="w-32 h-32 rounded-full border-4 border-black object-cover"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="text-right mr-5 my-3 flex justify-end gap-3">
        {isMyProfile ? (
          <button
            onClick={() => navigate("/settings/profile")}
            className="bg-white text-black px-6 py-2 rounded-full font-bold"
          >
            Edit profile
          </button>
        ) : (
          <>
            <button
              onClick={onMessage}
              className="border border-gray-500 px-5 py-2 rounded-full font-bold hover:bg-gray-800"
            >
              Message
            </button>

            <button
              onClick={handleFollow}
              disabled={followingLoading}
              className={`px-5 py-2 rounded-full font-bold ${
                isFollowing
                  ? "bg-black text-white border border-gray-500"
                  : "bg-white text-black"
              }`}
            >
              {followingLoading
                ? "Loading..."
                : isFollowing
                  ? "Following"
                  : "Follow"}
            </button>
          </>
        )}
      </div>

      {/* User Info */}
      <div className="px-6">
        <h3 className="text-xl font-extrabold">{name}</h3>

        <p className="text-gray-500">@{username}</p>

        <div className="mt-2">
          <p>{bio}</p>
        </div>

        <div className="text-gray-400 flex flex-wrap gap-3 text-sm mt-3">
          {location && <p>📍 {location}</p>}

          {createdAt && <p>Joined • {timeAgo(createdAt)} ago</p>}
        </div>

        {/* Followers and Following */}
        <div className="flex gap-5 mt-3 text-sm">
          <button
            onClick={() => handleShowUsers("followers")}
            className="flex gap-1 hover:underline"
          >
            <span className="text-white font-bold">{followers}</span>
            <span className="text-gray-500">Followers</span>
          </button>

          <button
            onClick={() => handleShowUsers("following")}
            className="flex gap-1 hover:underline"
          >
            <span className="text-white font-bold">{following}</span>
            <span className="text-gray-500">Following</span>
          </button>
        </div>
      </div>

      {/* Followers / Following Modal */}
      {showUsers && (
        <ShowUsers
          users={userType === "followers" ? followersList : followingList}
          type={userType}
          currentUser={currentUser}
          onClose={() => setShowUsers(false)}
        />
      )}
    </div>
  );
}

export default ProfileHeader;
