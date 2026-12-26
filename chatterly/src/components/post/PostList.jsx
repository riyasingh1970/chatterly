import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import API from "../../api";
import Post from "./Post";
import ErrorPage from "../ErrorPage";

import {
  setPosts,
  updatePost as updatePostAction,
  deletePost as deletePostAction,
} from "./postSlice";

import { setAuthUser } from "../auth/authSlice";

function PostList({
  chatters = [],
  setChatters,
  searchMode = false,
  profileMode = false,
}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Current logged-in user from Redux
  const currentUser = useSelector((state) => state.auth.authUser);

  // Home feed from Redux
  const homePosts = useSelector((state) => state.posts.posts);

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // Explore and Profile use their own posts
  const externalMode = searchMode || profileMode;

  const posts = externalMode ? chatters : homePosts;

  // Fetch Home feed and verify current user
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [postsRes, userRes] = await Promise.all([
        API.get("/home"),
        API.get("/me"),
      ]);

      dispatch(setPosts(postsRes.data));
      dispatch(setAuthUser(userRes.data.user));
    } catch (err) {
      console.error("PostList Error:", err.response?.data || err.message);

      if (err.response?.status === 401) {
        navigate("/login", { replace: true });
        return;
      }

      setError({
        status: err.response?.status || 500,
        message: err.response?.data?.message || "Something went wrong!",
      });
    } finally {
      setLoading(false);
    }
  }, [dispatch, navigate]);

  useEffect(() => {
    // Do not fetch Home posts on Profile or Explore
    if (externalMode) {
      setLoading(false);
      setError(null);
      return;
    }

    fetchData();
  }, [fetchData, externalMode]);

  // Update post after like or edit
  const updatePost = (updatedPost) => {
    if (externalMode) {
      setChatters?.((prev) =>
        prev.map((post) =>
          post._id === updatedPost._id ? { ...post, ...updatedPost } : post,
        ),
      );
    } else {
      dispatch(updatePostAction(updatedPost));
    }
  };

  // Remove post after deletion
  const deletePost = (postId) => {
    if (externalMode) {
      setChatters?.((prev) => prev.filter((post) => post._id !== postId));
    } else {
      dispatch(deletePostAction(postId));
    }
  };

  // Compatibility with existing Post component
  const handleSetChatters = (value) => {
    if (externalMode) {
      setChatters?.(value);
    } else {
      const nextPosts = typeof value === "function" ? value(homePosts) : value;

      dispatch(setPosts(nextPosts));
    }
  };

  if (loading) {
    return <p className="text-center text-gray-400 py-5">Loading posts...</p>;
  }

  if (error) {
    return (
      <ErrorPage status={error.status} title="Oops!" message={error.message} />
    );
  }

  if (posts.length === 0) {
    return (
      <p className="text-center text-gray-400 py-5">No posts available.</p>
    );
  }

  return (
    <div className="posts">
      {posts.map((p) => {
        let mediaUrl = "";

        if (typeof p.media === "string") {
          mediaUrl = p.media.startsWith("http")
            ? p.media
            : `http://localhost:5000${p.media}`;
        } else {
          mediaUrl = p.media?.url || "";
        }
        return (
          <Post
            key={p._id}
            _id={p._id}
            profileImg={p.profileImg}
            name={p.name}
            username={p.username}
            content={p.content}
            media={mediaUrl}
            createdAt={p.createdAt}
            createdBy={p.createdBy}
            currentUser={currentUser}
            likes={p.likes}
            updatePost={updatePost}
            deletePost={deletePost}
            refreshPosts={externalMode ? undefined : fetchData}
            post={p}
            setChatters={handleSetChatters}
          />
        );
      })}
    </div>
  );
}

export default PostList;
