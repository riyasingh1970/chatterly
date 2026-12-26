import React from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { completeOnboarding, previousStep } from "./onboardingSlice";

function OnboardingComplete() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { loading, error } = useSelector((state) => state.onboarding);

  const finishOnboarding = async () => {
    try {
      await dispatch(completeOnboarding()).unwrap();

      navigate("/", { replace: true });
    } catch (err) {
      console.error("Onboarding completion error:", err);
    }
  };

  return (
    <div className="text-center py-12">
      <div className="text-7xl mb-6">🎉</div>

      <h1 className="text-3xl font-bold mb-3">You're all set!</h1>

      <p className="text-gray-400 mb-8">
        Your Chatterly journey starts now. Discover people, share thoughts and
        connect with the community.
      </p>

      {error && <p className="text-red-400 mb-4">{error}</p>}

      <button
        type="button"
        onClick={finishOnboarding}
        disabled={loading}
        className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 p-3 rounded-full font-bold"
      >
        {loading ? "Finishing..." : "Go to Chatterly"}
      </button>

      <button
        type="button"
        disabled={loading}
        onClick={() => dispatch(previousStep())}
        className="w-full mt-4 text-blue-400"
      >
        Back
      </button>
    </div>
  );
}

export default OnboardingComplete;
