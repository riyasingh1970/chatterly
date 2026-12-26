import React from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  saveOnboardingInterests,
  setInterests,
  nextStep,
  previousStep,
} from "./onboardingSlice";

const interestOptions = [
  "Technology",
  "Programming",
  "Web Development",
  "Artificial Intelligence",
  "Gaming",
  "Education",
  "Science",
  "Business",
  "Startups",
  "Music",
  "Movies",
  "Photography",
  "Travel",
  "Sports",
  "Fitness",
  "Fashion",
  "Food",
  "Books",
  "Art",
  "Design",
];

function InterestSelection() {
  const dispatch = useDispatch();

  const { interests, loading, error } = useSelector(
    (state) => state.onboarding,
  );

  const toggleInterest = (interest) => {
    const updatedInterests = interests.includes(interest)
      ? interests.filter((item) => item !== interest)
      : [...interests, interest];

    dispatch(setInterests(updatedInterests));
  };

  const saveInterests = async (selectedInterests) => {
    try {
      await dispatch(saveOnboardingInterests(selectedInterests)).unwrap();

      dispatch(nextStep());
    } catch (err) {
      console.error("Interest error:", err);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">What are you interested in?</h1>

      <p className="text-gray-400 mb-6">
        Choose topics to personalize your Chatterly feed.
      </p>

      <p className="text-sm text-blue-400 mb-4">{interests.length} selected</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
        {interestOptions.map((interest) => {
          const selected = interests.includes(interest);

          return (
            <button
              type="button"
              key={interest}
              disabled={loading}
              onClick={() => toggleInterest(interest)}
              className={`border rounded-full p-3 text-sm transition ${
                selected
                  ? "bg-blue-500 border-blue-500 text-white"
                  : "border-gray-700 hover:bg-gray-800"
              }`}
            >
              {selected ? "✓ " : ""}
              {interest}
            </button>
          );
        })}
      </div>

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

      <button
        type="button"
        disabled={loading}
        onClick={() => saveInterests(interests)}
        className="w-full bg-blue-500 hover:bg-blue-600 p-3 rounded-full font-bold disabled:opacity-50"
      >
        {loading ? "Saving..." : "Continue"}
      </button>

      <button
        type="button"
        disabled={loading}
        onClick={() => saveInterests([])}
        className="w-full mt-4 text-gray-400 hover:text-white disabled:opacity-50"
      >
        Skip
      </button>

      <button
        type="button"
        disabled={loading}
        onClick={() => dispatch(previousStep())}
        className="w-full mt-3 text-blue-400"
      >
        Back
      </button>
    </div>
  );
}

export default InterestSelection;
