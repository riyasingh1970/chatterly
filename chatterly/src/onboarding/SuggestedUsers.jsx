import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchSuggestedUsers,
  followSuggestedUser,
  unfollowSuggestedUser,
  nextStep,
  previousStep,
} from "./onboardingSlice";

function SuggestedUsers() {
  const dispatch = useDispatch();
  const getProfileImage = (profileImg) => {
    const fallback = "/default-avatar.png";

    const url =
      typeof profileImg === "string"
        ? profileImg
        : profileImg?.url || profileImg?.secure_url;

    if (typeof url !== "string" || !url.trim()) {
      return fallback;
    }

    if (url.startsWith("https://") || url.startsWith("http://")) {
      return url;
    }

    return `http://localhost:5000/${url.replace(/^\/+/, "")}`;
  };
  const {
    suggestions,
    following,
    suggestionsLoading,
    followingLoadingId,
    error,
  } = useSelector((state) => state.onboarding);

  useEffect(() => {
    dispatch(fetchSuggestedUsers());
  }, [dispatch]);

  const handleFollow = async (userId) => {
    try {
      await dispatch(followSuggestedUser(userId)).unwrap();
    } catch (err) {
      console.error("Follow error:", err);
    }
  };

  const handleUnfollow = async (userId) => {
    try {
      await dispatch(unfollowSuggestedUser(userId)).unwrap();
    } catch (err) {
      console.error("Unfollow error:", err);
    }
  };

  if (suggestionsLoading) {
    return <p className="text-center text-gray-400">Loading suggestions...</p>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Who to follow</h1>

      <p className="text-gray-400 mb-6">
        Follow people to see their posts in your feed.
      </p>

      {error && <p className="text-red-400 mb-3 text-sm">{error}</p>}

      <div className="space-y-4 mb-8">
        {suggestions.map((user) => {
          const isFollowing = following.includes(user._id);

          return (
            <div
              key={user._id}
              className="flex items-center justify-between gap-3 border border-gray-800 rounded-xl p-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={getProfileImage(user.profileImg)}
                  alt={user.username}
                  className="w-12 h-12 rounded-full object-cover"
                />

                <div className="min-w-0">
                  <h3 className="font-bold truncate">{user.name}</h3>

                  <p className="text-gray-400 text-sm truncate">
                    @{user.username}
                  </p>

                  {user.bio && (
                    <p className="text-gray-500 text-xs truncate">{user.bio}</p>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={followingLoadingId !== null}
                onClick={() =>
                  isFollowing
                    ? handleUnfollow(user._id)
                    : handleFollow(user._id)
                }
                className={`px-4 py-2 rounded-full text-sm font-bold disabled:opacity-50 ${
                  isFollowing ? "border border-gray-600" : "bg-white text-black"
                }`}
              >
                {followingLoadingId === user._id
                  ? "..."
                  : isFollowing
                    ? "Following"
                    : "Follow"}
              </button>
            </div>
          );
        })}

        {suggestions.length === 0 && (
          <p className="text-gray-400 text-center py-8">
            No suggestions available right now.
          </p>
        )}
      </div>

      <button
        type="button"
        disabled={followingLoadingId !== null}
        onClick={() => dispatch(nextStep())}
        className="w-full bg-blue-500 hover:bg-blue-600 p-3 rounded-full font-bold disabled:opacity-50"
      >
        Continue
      </button>

      <button
        type="button"
        disabled={followingLoadingId !== null}
        onClick={() => dispatch(nextStep())}
        className="w-full mt-4 text-gray-400 hover:text-white"
      >
        Skip
      </button>

      <button
        type="button"
        disabled={followingLoadingId !== null}
        onClick={() => dispatch(previousStep())}
        className="w-full mt-3 text-blue-400"
      >
        Back
      </button>
    </div>
  );
}

export default SuggestedUsers;
