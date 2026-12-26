import { Link } from "react-router-dom";

function ErrorPage({
  status = 404,
  title = "Page Not Found",
  message = "Sorry, the page you're looking for doesn't exist.",
}) {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <h1 className="text-8xl font-bold text-blue-500">{status}</h1>

        <h2 className="text-3xl font-semibold mt-4">{title}</h2>

        <p className="text-gray-400 mt-3">{message}</p>

        <Link
          to="/"
          className="inline-block mt-8 px-6 py-3 rounded-full bg-blue-500 hover:bg-blue-600 transition"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default ErrorPage;
