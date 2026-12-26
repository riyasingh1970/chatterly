import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

import SidebarProfile from "./SidebarProfile";

function LeftSection() {
  // Auth user from Redux
  const authUser = useSelector((state) => state.auth.authUser);

  // Notification unread count from Redux
  const unreadCount = useSelector(
    (state) => state.notifications?.unreadCount || 0,
  );

  return (
    <div className="md:ml-12 sm:ml-12 ml-2.5">
      <div className="sidebar">
        {/* LOGO */}
        <Link to="/" className="block">
          <div className="logo w-fit mt-2 px-1.5 hover:bg-[rgba(231,233,234,0.1)] hover:cursor-pointer p-2 rounded-full">
            <div className="invert">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="w-8 hover:bg-[rgba(231,233,234,0.1)]"
              >
                <path d="M21.742 21.75l-7.563-11.179 7.056-8.321h-2.456l-5.691 6.714L10.54 2.25H2.359l7.29 10.776L2.25 21.75h2.456l6.035-7.118L13.559 21.75h6.191z" />
              </svg>
            </div>
          </div>
        </Link>

        {/* NAVIGATION */}
        <ul className="my-2 text-xl font-medium">
          {/* HOME */}
          <Link to="/" className="block">
            <li className="md:space-x-1.5 flex items-center p-3 md:py-2 md:px-3 hover:bg-[#E7E9EA1A] hover:cursor-pointer hover:rounded-full w-fit">
              <i className="fa-solid fa-house"></i>
              <span className="hidden md:block">Home</span>
            </li>
          </Link>

          {/* EXPLORE */}
          <Link to="/explore" className="block">
            <li className="md:space-x-1.5 flex items-center p-3 md:py-2 md:px-3 hover:bg-[#E7E9EA1A] hover:cursor-pointer hover:rounded-full w-fit">
              <i className="fa-solid fa-magnifying-glass"></i>
              <span className="hidden md:block">Explore</span>
            </li>
          </Link>

          {/* NOTIFICATIONS */}
          <Link to="/notifications" className="block">
            <li className="md:space-x-1.5 flex items-center p-3 md:py-2 md:px-3 hover:bg-[#E7E9EA1A] hover:cursor-pointer hover:rounded-full w-fit">
              <div className="relative">
                <i className="fa-regular fa-bell"></i>

                {unreadCount > 0 && (
                  <span className="absolute -top-2 -right-3 min-w-5 h-5 px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </div>

              <span className="hidden md:block">Notifications</span>
            </li>
          </Link>

          {/* FOLLOW */}
          <Link to="/follow" className="block">
            <li className="md:space-x-1.5 flex items-center p-3 md:py-2 md:px-3 hover:bg-[#E7E9EA1A] hover:cursor-pointer hover:rounded-full w-fit">
              <i className="fa-solid fa-user-plus"></i>
              <span className="hidden md:block">Follow</span>
            </li>
          </Link>

          {/* MESSAGE */}
          <li className="md:space-x-1.5 flex items-center p-3 md:py-2 md:px-3 hover:bg-[#E7E9EA1A] hover:cursor-pointer hover:rounded-full w-fit">
            <i className="fa-regular fa-envelope"></i>
            <span className="hidden md:block">Message</span>
          </li>

          {/* GROK */}
          <li className="md:space-x-1.5 flex items-center p-3 md:py-2 md:px-3 hover:bg-[#E7E9EA1A] hover:cursor-pointer hover:rounded-full w-fit">
            <i className="fa-solid fa-gear"></i>
            <span className="hidden md:block">Grok</span>
          </li>

          {/* BOOKMARKS */}
          <Link to="/bookmarks" className="block">
            <li className="md:space-x-1.5 flex items-center p-3 md:py-2 md:px-3 hover:bg-[#E7E9EA1A] hover:cursor-pointer hover:rounded-full w-fit">
              <i className="fa-regular fa-bookmark"></i>
              <span className="hidden md:block">Bookmarks</span>
            </li>
          </Link>

          {/* COMMUNITY */}
          <li className="md:space-x-1.5 flex items-center p-3 md:py-2 md:px-3 hover:bg-[#E7E9EA1A] hover:cursor-pointer hover:rounded-full w-fit">
            <i className="fa-solid fa-user-group"></i>
            <span className="hidden md:block">Community</span>
          </li>

          {/* PREMIUM */}
          <li className="md:space-x-1.5 flex items-center p-3 md:py-2 md:px-3 hover:bg-[#E7E9EA1A] hover:cursor-pointer hover:rounded-full w-fit">
            <i className="fa-brands fa-x-twitter"></i>
            <span className="hidden md:block">Premium</span>
          </li>

          {/* PROFILE */}
          <Link
            to={authUser?.username ? `/${authUser.username}` : "/login"}
            className="block"
          >
            <li className="md:space-x-1.5 flex items-center p-3 md:py-2 md:px-3 hover:bg-[#E7E9EA1A] hover:cursor-pointer hover:rounded-full w-fit">
              <i className="fa-solid fa-user"></i>
              <span className="hidden md:block">Profile</span>
            </li>
          </Link>

          {/* MORE */}
          <li className="md:space-x-1.5 flex items-center p-3 md:py-2 md:px-3 hover:bg-[#E7E9EA1A] hover:cursor-pointer hover:rounded-full w-fit">
            <i className="fa-solid fa-circle-chevron-down"></i>
            <span className="hidden md:block">More</span>
          </li>

          {/* POSTS */}
          <li className="md:space-x-1.5 flex items-center p-3 md:py-2 md:px-3 hover:bg-[#E7E9EA1A] hover:cursor-pointer hover:rounded-full w-fit">
            <i className="fa-solid fa-leaf"></i>
            <span className="hidden md:block">Posts</span>
          </li>
        </ul>

        {/* SIDEBAR PROFILE */}
        <SidebarProfile authUser={authUser} />
      </div>
    </div>
  );
}

export default LeftSection;
