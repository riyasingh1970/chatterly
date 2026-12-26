import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { fetchTrendingTopics } from "./exploreSlice";

function ExploreTopics({ onSearch }) {
  const dispatch = useDispatch();

  const { topics, topicsLoading, topicsError } = useSelector(
    (state) => state.explore,
  );

  useEffect(() => {
    dispatch(fetchTrendingTopics());
  }, [dispatch]);

  return (
    <div className="pb-4">
      <h2 className="text-xl font-bold px-4 py-3">What's happening</h2>

      {topicsLoading && <p className="px-4 text-gray-400">Loading...</p>}

      {topicsError && <p className="px-4 text-red-400">{topicsError}</p>}

      {!topicsLoading && !topicsError && topics.length === 0 && (
        <p className="px-4 text-gray-400">No trending topics yet.</p>
      )}

      {topics.map((topic) => (
        <button
          key={topic.tag}
          onClick={() => onSearch(topic.tag)}
          className="block w-full text-left px-4 py-3 hover:bg-white/5 border-b border-gray-800"
        >
          <p className="text-sm text-gray-500">Trending on Chatterly</p>

          <p className="font-bold">{topic.tag}</p>

          <p className="text-sm text-gray-500">{topic.count} posts</p>
        </button>
      ))}
    </div>
  );
}

export default ExploreTopics;
