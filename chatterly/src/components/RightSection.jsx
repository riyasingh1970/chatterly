function RightSection() {
  return (
    <div className="w-full pl-8 mt-2">
      <div className="subcribe border border-gray-600 p-2 w-[85%] rounded-2xl my-4">
        <h1 className=" font-bold text-[1.1rem] p-1">Subscribe to Premium</h1>
        <p className="p-1 pr-4 text-[0.9rem]">
          Subscribe to unlock new features and if eligible, receive a share of
          revenue.
        </p>
        <button
          className="w-fit py-1.5 my-1 px-4 bg-blue-400 text-white text-[0.9rem] rounded-full font-medium cursor-not-allowed"
          disabled
        >
          Subscribe
        </button>
      </div>
    </div>
  );
}

export default RightSection;
