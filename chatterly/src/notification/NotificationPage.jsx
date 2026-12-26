import LeftSection from "../components/LeftSection";
import RightSection from "../components/RightSection";
import Notifications from "./Notifications";

function NotificationPage() {
  return (
    <div className="flex container md:mx-auto bg-black text-white min-h-screen">
      {/* Left Sidebar */}
      <div className="w-[15%] sm:w-[20%] md:w-[30%] lg:w-1/4 h-screen sticky top-0">
        <LeftSection />
      </div>

      {/* Notification Section */}
      <div className="border-x border-gray-800 sm:w-3/4 w-[80%] lg:w-1/2 md:w-[70%]">
        <Notifications />
      </div>

      {/* Right Sidebar */}
      <div className="md:w-1/3 lg:block hidden h-screen sticky top-0">
        <RightSection />
      </div>
    </div>
  );
}

export default NotificationPage;
