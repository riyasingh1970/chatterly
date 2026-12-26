import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft } from "lucide-react";

import User from "./User";

import {
  fetchSuggestedUsers,
  followSuggestedUser,
} from "../onboarding/onboardingSlice";

function Hero() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [activeTab, setActiveTab] = useState("Who To Follow");

  const {
    suggestions,
    following,
    suggestionsLoading,
    followingLoadingId,
    error,
  } = useSelector((state) => state.onboarding);

  // Hide users who are already followed
  const users = useMemo(() => {
    return suggestions.filter((user) => !following.includes(user._id));
  }, [suggestions, following]);

  // Fetch suggested users
  useEffect(() => {
    dispatch(fetchSuggestedUsers());
  }, [dispatch]);

  // Follow user
  const handleFollow = async (userId) => {
    try {
      await dispatch(followSuggestedUser(userId)).unwrap();
    } catch (err) {
      console.error("Follow failed:", err);
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center gap-5 px-4 py-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800"
        >
          <ArrowLeft size={22} />
        </button>

        <h1 className="text-xl font-bold">Follow</h1>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-800">
        {["Who To Follow", "Creators For You"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-4 text-sm font-semibold transition ${
              activeTab === tab
                ? "text-black dark:text-white border-b-4 border-blue-500"
                : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-900"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Who To Follow */}
      {activeTab === "Who To Follow" && (
        <div className="mt-5">
          <h2 className="px-5 mb-3 text-xl font-extrabold">
            Suggested For You
          </h2>

          {suggestionsLoading && (
            <p className="text-center text-gray-400 py-5">Loading users...</p>
          )}

          {error && <p className="text-red-400 px-5 py-3">{error}</p>}

          {!suggestionsLoading && users.length === 0 && !error && (
            <p className="text-gray-400 text-center py-5">
              No more suggestions available.
            </p>
          )}

          {!suggestionsLoading &&
            users.map((user) => (
              <User
                key={user._id}
                userId={user._id}
                username={user.username}
                name={user.name}
                profileImg={user.profileImg}
                bio={user.bio}
                onFollow={handleFollow}
                disabled={followingLoadingId !== null}
                loading={followingLoadingId === user._id}
              />
            ))}
        </div>
      )}

      {/* Creators For You */}
      {activeTab === "Creators For You" && (
        <div className="text-center py-12 px-5">
          <h2 className="text-xl font-bold">Creators For You</h2>

          <p className="text-gray-500 mt-2">
            No creator suggestions available yet.
          </p>
        </div>
      )}
    </div>
  );
}

export default Hero;
