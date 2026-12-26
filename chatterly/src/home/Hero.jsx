import PostForm from "../components/postForm/PostForm.jsx";
import PostList from "../components/post/PostList.jsx";
import { useState } from "react";

function Hero() {
  const [chatters, setChatters] = useState([]);
  const [activeTab, setActiveTab] = useState("For you");

  return (
    <div className="w-full">
      {/* FEED TABS */}
      <div className="sticky top-0 z-20 bg-white dark:bg-black border-b border-gray-200 dark:border-gray-800">
        <div className="flex w-full">
          {["For you", "Following"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-4 text-[15px] font-semibold transition-colors
                ${
                  activeTab === tab
                    ? "text-black dark:text-white border-b-4 border-blue-500"
                    : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-900"
                }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* CREATE POST */}
      <PostForm setChatters={setChatters} />

      {/* POSTS LIST */}
      <div className="posts">
        <PostList chatters={chatters} setChatters={setChatters} />
      </div>
    </div>
  );
}

export default Hero;
