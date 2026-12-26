import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Camera, MapPin, Link, ImagePlus } from "lucide-react";

import {
  setProfile,
  saveOnboardingProfile,
  saveOnboardingImages,
  nextStep,
} from "./onboardingSlice";

function ProfileSetup() {
  const dispatch = useDispatch();

  const { profile, loading, error } = useSelector((state) => state.onboarding);

  const [profileImg, setProfileImg] = useState(null);
  const [coverImg, setCoverImg] = useState(null);

  const [profilePreview, setProfilePreview] = useState(
    "https://cdn-icons-png.flaticon.com/512/149/149071.png",
  );
  const [coverPreview, setCoverPreview] = useState("");

  // Profile image preview
  useEffect(() => {
    if (!profileImg) return;

    const url = URL.createObjectURL(profileImg);
    setProfilePreview(url);

    return () => URL.revokeObjectURL(url);
  }, [profileImg]);

  // Cover image preview
  useEffect(() => {
    if (!coverImg) return;

    const url = URL.createObjectURL(coverImg);
    setCoverPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [coverImg]);

  const handleChange = (e) => {
    dispatch(
      setProfile({
        [e.target.name]: e.target.value,
      }),
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await dispatch(saveOnboardingProfile(profile)).unwrap();

      if (profileImg || coverImg) {
        await dispatch(
          saveOnboardingImages({
            profileImg,
            coverImg,
          }),
        ).unwrap();
      }

      dispatch(nextStep());
    } catch (err) {
      console.error("Profile setup error:", err);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto text-white">
      {/* Heading */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Set up your profile</h1>

        <p className="text-gray-400 mt-2">
          Personalize your Chatterly profile.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Cover photo */}
        <div className="relative h-40 sm:h-48 rounded-2xl overflow-hidden bg-gray-900">
          {coverPreview && (
            <img
              src={coverPreview}
              alt="Cover preview"
              className="w-full h-full object-cover"
            />
          )}

          <label
            htmlFor="coverImg"
            className="absolute inset-0 flex items-center justify-center cursor-pointer"
          >
            <span className="flex items-center gap-2 bg-black/50 hover:bg-black/70 px-4 py-2 rounded-full backdrop-blur-sm transition">
              <ImagePlus size={20} />
              <span className="text-sm font-medium">Add cover</span>
            </span>
          </label>

          <input
            id="coverImg"
            type="file"
            accept="image/*"
            className="hidden"
            disabled={loading}
            onChange={(e) => setCoverImg(e.target.files[0] || null)}
          />
        </div>

        {/* Profile photo */}
        <div className="relative -mt-12 ml-5 w-fit">
          <div className="w-24 h-24 rounded-full border-4 border-black overflow-hidden bg-gray-800">
            <img
              src={profilePreview}
              alt="Profile preview"
              className="w-full h-full object-cover"
            />
          </div>

          <label
            htmlFor="profileImg"
            className="absolute bottom-0 right-0 bg-blue-500 hover:bg-blue-600 rounded-full p-2 cursor-pointer border-2 border-black"
          >
            <Camera size={17} />
          </label>

          <input
            id="profileImg"
            type="file"
            accept="image/*"
            className="hidden"
            disabled={loading}
            onChange={(e) => setProfileImg(e.target.files[0] || null)}
          />
        </div>

        <div className="space-y-5 mt-6">
          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Bio
            </label>

            <textarea
              name="bio"
              value={profile.bio || ""}
              onChange={handleChange}
              maxLength={160}
              rows={3}
              placeholder="Write a little about yourself..."
              className="w-full bg-gray-900 border border-gray-700 focus:border-blue-500 rounded-xl p-3 outline-none resize-none transition"
            />

            <p className="text-right text-xs text-gray-500">
              {(profile.bio || "").length}/160
            </p>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Location
            </label>

            <div className="flex items-center gap-3 bg-gray-900 border border-gray-700 focus-within:border-blue-500 rounded-xl px-4">
              <MapPin size={20} className="text-gray-400" />

              <input
                type="text"
                name="location"
                value={profile.location || ""}
                onChange={handleChange}
                placeholder="Add your location"
                className="w-full py-3 bg-transparent outline-none"
              />
            </div>
          </div>

          {/* Website */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Website
            </label>

            <div className="flex items-center gap-3 bg-gray-900 border border-gray-700 focus-within:border-blue-500 rounded-xl px-4">
              <Link size={20} className="text-gray-400" />

              <input
                type="url"
                name="url"
                value={profile.url || ""}
                onChange={handleChange}
                placeholder="https://yourwebsite.com"
                className="w-full py-3 bg-transparent outline-none"
              />
            </div>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 py-3.5 rounded-full font-bold transition"
          >
            {loading ? "Saving..." : "Save & Continue"}
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => dispatch(nextStep())}
            className="w-full text-gray-400 hover:text-white py-2"
          >
            Skip for now
          </button>
        </div>
      </form>
    </div>
  );
}

export default ProfileSetup;
