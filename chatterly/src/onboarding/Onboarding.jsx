import React from "react";
import { useSelector } from "react-redux";

import ProfileSetup from "./ProfileSetup";
import InterestSelection from "./InterestSelection";
import SuggestedUsers from "./SuggestedUsers";
import OnboardingComplete from "./OnboardingComplete";

function Onboarding() {
  const step = useSelector((state) => state.onboarding.step);

  return (
    <div className="min-h-screen bg-black text-white flex justify-center items-center p-4">
      <div className="w-full max-w-xl">
        {/* Progress bar */}
        <div className="flex gap-2 mb-8">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className={`h-1 flex-1 rounded-full ${
                item <= step ? "bg-blue-500" : "bg-gray-700"
              }`}
            />
          ))}
        </div>

        {step === 0 && <ProfileSetup />}

        {step === 1 && <InterestSelection />}

        {step === 2 && <SuggestedUsers />}

        {step === 3 && <OnboardingComplete />}
      </div>
    </div>
  );
}

export default Onboarding;
