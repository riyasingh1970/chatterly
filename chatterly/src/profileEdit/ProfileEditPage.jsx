import LeftSection from "../components/LeftSection";
import RightSection from "../components/RightSection";
import ProfileEdit from "./ProfileEdit";

function ProfileEditPage() {
  return (
    <div className="flex container md:mx-auto bg-black text-white min-h-screen">
      <div className="w-[15%] sm:w-[20%] md:w-[30%] lg:w-1/4 h-screen sticky top-0">
        <LeftSection />
      </div>

      <div className="border-x border-slate-600 sm:w-3/4 w-[80%] lg:w-1/2 md:w-[70%]">
        <ProfileEdit />
      </div>

      <div className="md:w-1/3 lg:block hidden h-screen sticky top-0">
        <RightSection />
      </div>
    </div>
  );
}

export default ProfileEditPage;
