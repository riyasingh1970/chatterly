import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";

function ProfileEdit() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [dob, setDob] = useState("");

  const [profileImg, setProfileImg] = useState(null);
  const [coverImg, setCoverImg] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Convert backend image path into display URL

  const getImageUrl = (image) => {
    const url = typeof image === "string" ? image : image?.url;

    if (!url) return "/default-avatar.png";

    return url.startsWith("http") ? url : `http://localhost:5000${url}`;
  };

  // Fetch existing profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await API.get("/onboarding/status");

        const data = res.data.user;

        setUser(data);
        setName(data.name || "");
        setUsername(data.username || "");
        setBio(data.bio || "");
        setLocation(data.location || "");

        setDob(data.dob ? new Date(data.dob).toISOString().split("T")[0] : "");
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load profile");
      }
    };

    fetchProfile();
  }, []);

  // Image previews
  const profilePreview = profileImg
    ? URL.createObjectURL(profileImg)
    : getImageUrl(user?.profileImg);

  const coverPreview = coverImg
    ? URL.createObjectURL(coverImg)
    : getImageUrl(user?.coverImg);

  // Save profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      // Update profile information
      await API.put("/onboarding/profile", {
        name,
        username,
        bio,
        location,
        dob,
      });

      // Update images
      if (profileImg || coverImg) {
        const formData = new FormData();

        if (profileImg) {
          formData.append("profileImg", profileImg);
        }

        if (coverImg) {
          formData.append("coverImg", coverImg);
        }

        await API.put("/onboarding/images", formData);
      }

      setSuccess("Profile updated successfully!");

      setTimeout(() => {
        navigate(`/${username}`);
      }, 1000);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update profile");
    } finally {
      setLoading(false);
    }
  };

  if (!user && !error) {
    return <div className="p-6 text-white">Loading profile...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto min-h-screen text-white border-x border-gray-700">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-black/90 backdrop-blur p-4 flex items-center gap-5 border-b border-gray-700">
        <button
          onClick={() => navigate(-1)}
          className="text-xl hover:bg-gray-800 rounded-full px-3 py-1"
        >
          ←
        </button>

        <div>
          <h1 className="text-xl font-bold">Edit Profile</h1>
          <p className="text-gray-400 text-xs">@{username}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-7">
        {/* Cover Image */}
        <div>
          <label className="block mb-3 font-semibold">Cover Photo</label>

          <label className="block relative h-48 rounded-xl overflow-hidden bg-gray-800 cursor-pointer">
            {coverPreview ? (
              <img
                src={coverPreview}
                alt="Cover"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                Add Cover Photo
              </div>
            )}

            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="bg-blue-500 px-5 py-2 rounded-full font-semibold">
                Change Cover Photo
              </span>
            </div>

            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => setCoverImg(e.target.files?.[0] || null)}
            />
          </label>
        </div>

        {/* Profile Image */}
        <div>
          <label className="block mb-3 font-semibold">Profile Picture</label>

          <div className="flex items-center gap-5">
            <img
              src={
                profilePreview ||
                "https://cdn-icons-png.flaticon.com/512/149/149071.png"
              }
              alt="Profile"
              className="w-24 h-24 rounded-full object-cover border-2 border-gray-600"
            />

            <label className="bg-blue-500 hover:bg-blue-600 px-5 py-2 rounded-full cursor-pointer font-semibold">
              Change Photo
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => setProfileImg(e.target.files?.[0] || null)}
              />
            </label>
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="block mb-2 font-semibold">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 outline-none focus:border-blue-500"
            required
          />
        </div>

        {/* Username */}
        <div>
          <label className="block mb-2 font-semibold">Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 outline-none focus:border-blue-500"
            required
          />
        </div>

        {/* Bio */}
        <div>
          <label className="block mb-2 font-semibold">Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={160}
            rows={4}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 outline-none focus:border-blue-500 resize-none"
            placeholder="Tell people about yourself..."
          />
          <p className="text-right text-gray-500 text-xs">{bio.length}/160</p>
        </div>

        {/* Location */}
        <div>
          <label className="block mb-2 font-semibold">Location</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 outline-none focus:border-blue-500"
            placeholder="Your location"
          />
        </div>

        {/* Date of Birth */}
        <div>
          <label className="block mb-2 font-semibold">Date of Birth</label>
          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 outline-none focus:border-blue-500"
          />
        </div>

        {/* Messages */}
        {error && <p className="text-red-400 text-sm">{error}</p>}

        {success && <p className="text-green-400 text-sm">{success}</p>}

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 border border-gray-600 rounded-full py-3 font-semibold hover:bg-gray-900"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 rounded-full py-3 font-bold"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ProfileEdit;
