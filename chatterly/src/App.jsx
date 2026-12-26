import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Pages
import HomePage from "./home/HomePage";
import ExplorePage from "./explore/ExplorePage";
import ProfilePage from "./profile/ProfilePage";
import FollowPage from "./follow/FollowPage";
import BookmarksPage from "./bookmarks/BookmarksPage";
import Onboarding from "./onboarding/Onboarding";
import ProfileEditPage from "./profileEdit/ProfileEditPage";
import NotificationPage from "./notification/NotificationPage";

// Auth Pages
import Signup from "./components/auth/Signup";
import Login from "./components/auth/Login";

// Components
import ErrorPage from "./components/ErrorPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Main Pages */}
        <Route path="/" element={<HomePage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/follow" element={<FollowPage />} />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* User Pages */}
        <Route path="/bookmarks" element={<BookmarksPage />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/settings/profile" element={<ProfileEditPage />} />
        <Route path="/notifications" element={<NotificationPage />} />

        {/* Dynamic Profile Route */}
        <Route path="/:username" element={<ProfilePage />} />

        {/* Error Page */}
        <Route path="*" element={<ErrorPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
