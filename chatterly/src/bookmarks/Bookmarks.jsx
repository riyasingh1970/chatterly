import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import API from "../api";
import Post from "../components/post/Post";
import { setBookmarks } from "./bookmarkSlice";

function Bookmarks() {
  const dispatch = useDispatch();

  const savedPosts = useSelector((state) => state.bookmarks.bookmarks);

  const currentUser = useSelector((state) => state.auth.authUser);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSavedPosts = async () => {
      try {
        const res = await API.get("/posts/saved");

        console.log("Bookmark response:", res.data);

        dispatch(setBookmarks(res.data.savedPosts || []));
      } catch (err) {
        console.error("Error:", err.response?.data || err.message);
        setError("Unable to load saved posts.");
      } finally {
        setLoading(false);
      }
    };

    fetchSavedPosts();
  }, [dispatch]);

  if (loading) return <p className="p-4">Loading...</p>;

  if (error) return <p className="p-4 text-red-500">{error}</p>;

  return (
    <div>
      <h2 className="text-xl font-bold p-4">Saved Posts</h2>

      {savedPosts.length === 0 ? (
        <p className="p-4 text-gray-500">You haven't saved any posts yet.</p>
      ) : (
        savedPosts.map((post) => (
          <Post
            key={post._id}
            _id={post._id}
            post={post}
            currentUser={currentUser}
            profileImg={post.profileImg}
            name={post.name}
            username={post.username}
            content={post.content}
            media={post.media}
            createdAt={post.createdAt}
            createdBy={post.createdBy}
          />
        ))
      )}
    </div>
  );
}

export default Bookmarks;
