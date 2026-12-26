import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import API from "../api";
import ProfileHeader from "./ProfileHeader";
import Sections from "./Sections";
import PostList from "../components/post/PostList";

function Hero() {
  const { username } = useParams();
  const navigate = useNavigate();
  const authUser = useSelector((state) => state.auth.authUser);

  const [user, setUser] = useState(null);
  const [chatters, setChatters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [followLoading, setFollowLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await API.get(`/${username}`);

        if (!cancelled) {
          setUser(res.data.user);
          setChatters(res.data.posts || []);
        }
      } catch (err) {
        console.log("Username:", username);
        console.log("Status:", err.response?.status);
        console.log("Response:", err.response?.data);

        if (!cancelled) {
          setError(err.response?.data?.message || "Unable to load profile");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (username) {
      fetchProfile();
    }

    return () => {
      cancelled = true;
    };
  }, [username]);

  if (loading) {
    return <div className="p-5 text-center">Loading profile...</div>;
  }

  if (error || !user) {
    return (
      <div className="p-5 text-center text-red-500">
        {error || "User not found"}
      </div>
    );
  }

  const isMyProfile =
    authUser?._id === user._id || authUser?.username === user.username;

  const isFollowing = Boolean(user.isFollowing);

  const followersCount = Array.isArray(user.followers)
    ? user.followers.length
    : (user.followersCount ?? user.followers ?? 0);

  const followingCount = Array.isArray(user.following)
    ? user.following.length
    : (user.followingCount ?? user.following ?? 0);

  // FOLLOW / UNFOLLOW
  const handleFollowToggle = async () => {
    if (!authUser) {
      navigate("/login");
      return;
    }

    if (isMyProfile || followLoading) return;

    const wasFollowing = Boolean(user.isFollowing);

    setFollowLoading(true);

    // Optimistic update
    setUser((prev) => ({
      ...prev,
      isFollowing: !wasFollowing,
      followersCount: followersCount + (wasFollowing ? -1 : 1),
    }));

    try {
      const res = await API({
        method: wasFollowing ? "delete" : "post",
        url: `/users/${user._id}/follow`,
      });

      if (res.data.user) {
        setUser((prev) => ({
          ...prev,
          ...res.data.user,
        }));
      }
    } catch (err) {
      // Rollback
      setUser((prev) => ({
        ...prev,
        isFollowing: wasFollowing,
        followersCount,
      }));

      console.error("Follow error:", err);
    } finally {
      setFollowLoading(false);
    }
  };

  // MESSAGE
  const handleMessage = () => {
    navigate(`/messages/${user.username}`);
  };

  return (
    <div className="w-full text-white">
      <ProfileHeader
        name={user.name}
        username={user.username}
        profileImg={user.profileImg}
        backgroundImg={user.coverImg}
        bio={user.bio}
        location={user.location}
        createdAt={user.createdAt}
        followers={followersCount}
        following={followingCount}
        followersList={Array.isArray(user.followers) ? user.followers : []}
        followingList={Array.isArray(user.following) ? user.following : []}
        currentUser={authUser}
        isMyProfile={isMyProfile}
        isFollowing={isFollowing}
        onFollowToggle={handleFollowToggle}
        onMessage={handleMessage}
      />

      <Sections />

      <PostList
        chatters={chatters}
        setChatters={setChatters}
        profileMode={true}
      />
    </div>
  );
}

export default Hero;
