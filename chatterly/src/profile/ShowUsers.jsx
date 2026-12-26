import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import API from "../api";

function ShowUsers({ users, type, onClose, currentUser: propUser }) {
  const reduxUser = useSelector((state) => state.auth.authUser);

  const currentUser = propUser || reduxUser;

  const [userList, setUserList] = useState(users || []);
  const [loadingId, setLoadingId] = useState(null);

  const navigate = useNavigate();

  const getImageUrl = (image) => {
    const url = typeof image === "string" ? image : image?.url;

    if (!url) return "/default-avatar.png";

    return url.startsWith("http") ? url : `http://localhost:5000${url}`;
  };
  useEffect(() => {
    const sortedUsers = [...(users || [])].sort((a, b) => {
      const aIsCurrent = a.username === currentUser?.username;
      const bIsCurrent = b.username === currentUser?.username;

      return Number(bIsCurrent) - Number(aIsCurrent);
    });

    setUserList(sortedUsers);
  }, [users, currentUser?.username]);

  const handleFollow = async (user) => {
    if (loadingId) return;

    try {
      setLoadingId(user._id);

      const isFollowing = Boolean(user.isFollowing);

      if (isFollowing) {
        await API.delete(`/onboarding/follow/${user._id}`);
      } else {
        await API.post(`/onboarding/follow/${user._id}`);
      }

      setUserList((prev) =>
        prev.map((u) =>
          u._id === user._id ? { ...u, isFollowing: !isFollowing } : u,
        ),
      );
    } catch (error) {
      console.error("Follow error:", error);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-black border border-gray-700 rounded-2xl w-full max-w-md max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center p-4 border-b border-gray-700">
          <button onClick={onClose} className="text-xl mr-5">
            ✕
          </button>

          <h2 className="font-bold text-lg capitalize">{type}</h2>
        </div>

        {/* Users */}
        <div className="overflow-y-auto max-h-[65vh]">
          {userList.length === 0 ? (
            <p className="text-gray-400 text-center py-10">No {type} yet.</p>
          ) : (
            userList.map((user) => {
              const targetUserId = user._id || user.id;

              const isMyAccount = Boolean(
                (currentUser?._id &&
                  String(currentUser._id) === String(targetUserId)) ||
                (currentUser?.username &&
                  currentUser.username === user.username),
              );

              return (
                <div
                  key={targetUserId}
                  className="flex items-center gap-3 p-4 hover:bg-gray-900 cursor-pointer"
                  onClick={() => {
                    onClose();
                    navigate(`/${user.username}`);
                  }}
                >
                  <img
                    src={getImageUrl(user.profileImg)}
                    alt={user.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold truncate">
                      {user.name}

                      {isMyAccount && (
                        <span className="ml-2 text-gray-400 text-sm font-normal">
                          (You)
                        </span>
                      )}
                    </h3>

                    <p className="text-gray-400 text-sm">@{user.username}</p>
                  </div>

                  {!isMyAccount && (
                    <button
                      disabled={loadingId === targetUserId}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFollow(user);
                      }}
                      className={`px-4 py-1.5 rounded-full text-sm font-bold ${
                        user.isFollowing
                          ? "bg-black text-white border border-gray-500"
                          : "bg-white text-black"
                      }`}
                    >
                      {loadingId === targetUserId
                        ? "Loading..."
                        : user.isFollowing
                          ? "Following"
                          : "Follow"}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default ShowUsers;
