import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import { useToast } from "../context/useToast";

function SidebarProfile({ authUser }) {
  const [showMenu, setShowMenu] = useState(false);
  const [loading, setLoading] = useState(false);

  const { showToast } = useToast();
  const navigate = useNavigate();

  const getImageUrl = (image) => {
    const url = typeof image === "string" ? image : image?.url;

    if (!url) return "/default-avatar.png";

    return url.startsWith("http") ? url : `http://localhost:5000${url}`;
  };

  const handleLogout = async () => {
    try {
      setLoading(true);

      const res = await API.post("/logout");

      showToast(res.data.message || "Logged out", "success");
      setShowMenu(false);
      navigate("/login", { replace: true });
    } catch (err) {
      showToast(err.response?.data?.message || "Logout failed", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!authUser) return null;

  return (
    <div className="relative mt-16 hover:bg-[#E7E9EA1A] p-2 mr-2 rounded-full">
      <div className="flex items-center">
        <img
          src={getImageUrl(authUser.profileImg)}
          alt="Profile"
          className="w-10 h-10 rounded-full mr-3 object-cover"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/default-avatar.png";
          }}
        />

        <div className="flex flex-col min-w-0">
          <span className="font-bold text-sm truncate">{authUser.name}</span>

          <span className="text-gray-500 text-sm truncate">
            @{authUser.username}
          </span>
        </div>

        <button
          onClick={() => setShowMenu(!showMenu)}
          className="ml-auto text-sm cursor-pointer"
          aria-label="Open account menu"
        >
          •••
        </button>
      </div>

      {showMenu && (
        <div className="absolute bottom-full right-0 mb-2 w-48 bg-black border border-gray-700 rounded-xl shadow-lg p-2 z-50">
          <button
            onClick={handleLogout}
            disabled={loading}
            className="w-full text-left px-4 py-3 text-red-500 cursor-pointer hover:bg-gray-800 rounded-lg disabled:opacity-50"
          >
            {loading ? "Logging out..." : "Log out"}
          </button>
        </div>
      )}
    </div>
  );
}

export default SidebarProfile;
