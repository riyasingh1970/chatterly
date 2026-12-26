import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Search, X } from "lucide-react";
import { Link } from "react-router-dom";
import PostList from "../components/post/PostList";
import ExploreTopics from "./ExploreTopics";

import { searchExplore, clearSearchResults } from "./exploreSlice";

function Hero() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("Top");
  const [chatters, setChatters] = useState([]);

  const { users, posts, searchLoading, searchError } = useSelector(
    (state) => state.explore,
  );

  const query = search.trim();

  // Debounced search
  useEffect(() => {
    if (!query) {
      dispatch(clearSearchResults());
      return;
    }

    let request;

    const timer = setTimeout(() => {
      request = dispatch(searchExplore(query));
    }, 300);

    return () => {
      clearTimeout(timer);
      request?.abort();
    };
  }, [query, dispatch]);

  // Image URL
  const getImageUrl = (image) => {
    const url = typeof image === "string" ? image : image?.url;

    if (!url) return "/default-avatar.png";

    return url.startsWith("http") ? url : `http://localhost:5000${url}`;
  };
  const handleSearchChange = (value) => {
    setSearch(value);
    setActiveTab("Top");
  };

  return (
    <div>
      {/* Search Bar */}
      <div className="sticky top-0 z-20 bg-black px-4 py-3">
        <div className="flex items-center gap-3 border border-gray-600 rounded-full px-4 py-2.5 focus-within:border-blue-500">
          <Search size={19} className="text-gray-400" />

          <input
            type="text"
            placeholder="Search Chatterly"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="flex-1 bg-transparent outline-none text-white text-sm"
          />

          {search && (
            <button
              onClick={() => handleSearchChange("")}
              className="text-gray-400 hover:text-white"
              aria-label="Clear search"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {query ? (
        <>
          {/* Search Tabs */}
          <div className="flex border-b border-gray-700 mt-3">
            {["Top", "People", "Latest"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-4 text-sm hover:bg-white/10 ${
                  activeTab === tab
                    ? "font-bold border-b-4 border-blue-500"
                    : "text-gray-400"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Loading */}
          {searchLoading ? (
            <p className="p-4 text-gray-400">Searching...</p>
          ) : searchError ? (
            <p className="p-4 text-red-500">{searchError}</p>
          ) : (
            <>
              {/* People */}
              {activeTab !== "Latest" &&
                users.map((user) => (
                  <div
                    key={user._id}
                    onClick={() => navigate(`/${user.username}`)}
                    className="flex items-center gap-3 p-4 border-b border-gray-800 cursor-pointer hover:bg-white/5"
                  >
                    <img
                      src={getImageUrl(user.profileImg)}
                      alt={user.username}
                      className="w-12 h-12 rounded-full object-cover"
                    />

                    <div>
                      <Link
                        to={`/${user.username}`}
                        className="font-bold text-black dark:text-white hover:underline"
                      >
                        <h1 className="text-white font-bold">{user.name}</h1>
                      </Link>

                      <p className="text-sm text-gray-500">@{user.username}</p>

                      {user.bio && <p className="text-sm">{user.bio}</p>}
                    </div>
                  </div>
                ))}

              {/* Posts */}
              {activeTab !== "People" && <PostList posts={posts} />}

              {/* Empty State */}
              {((activeTab === "Top" &&
                users.length === 0 &&
                posts.length === 0) ||
                (activeTab === "People" && users.length === 0) ||
                (activeTab === "Latest" && posts.length === 0)) && (
                <p className="p-4 text-gray-400">
                  No results found for "{query}".
                </p>
              )}
            </>
          )}
        </>
      ) : (
        <>
          <ExploreTopics onSearch={handleSearchChange} />

          <PostList
            chatters={chatters}
            setChatters={setChatters}
            searchMode={false}
          />
        </>
      )}
    </div>
  );
}

export default Hero;
