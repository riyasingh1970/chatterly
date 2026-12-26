import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useDispatch } from "react-redux";

import { setAuthUser } from "./authSlice";
import API from "../../api";
import { useToast } from "../../context/useToast";

function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // 1. Validation rules
  const validateField = (name, value) => {
    switch (name) {
      case "username":
        if (!value.trim()) return "Username is required";

        if (!/^[a-zA-Z0-9_]{3,20}$/.test(value)) {
          return "Enter a valid username";
        }

        return "";

      case "password":
        if (!value) return "Password is required";

        if (value.length < 8) {
          return "Password must be at least 8 characters";
        }

        return "";

      default:
        return "";
    }
  };

  // 2. Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // 3. Handle blur
  const handleBlur = (e) => {
    const { name } = e.target;

    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));
  };

  // 4. Get field validation status
  const getFieldStatus = (name) => {
    const value = formData[name];
    const showStatus = touched[name] || submitted;

    if (!showStatus) {
      return { valid: false, error: "" };
    }

    const fieldError = validateField(name, value);

    return {
      valid: Boolean(value) && !fieldError,
      error: fieldError,
    };
  };

  // 5. Reusable input styling
  const inputClass = (name) => {
    const status = getFieldStatus(name);

    return `w-full bg-black border rounded-lg p-4 pr-12
      text-white outline-none transition
      ${
        status.error
          ? "border-red-500 focus:border-red-500"
          : status.valid
            ? "border-green-500 focus:border-green-500"
            : "border-gray-700 focus:border-blue-500"
      }`;
  };

  // 6. Error message
  const ErrorMessage = ({ name }) => {
    const status = getFieldStatus(name);

    return status.error ? (
      <p className="text-red-400 text-sm mt-2">{status.error}</p>
    ) : null;
  };

  // 7. Submit login form
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitted(true);
    setError("");

    const fields = Object.keys(formData);

    const hasErrors = fields.some((field) =>
      validateField(field, formData[field]),
    );

    if (hasErrors) return;

    try {
      setLoading(true);

      const res = await API.post("/login", formData);

      // Save current user in Redux
      dispatch(setAuthUser(res.data.user));

      // Save user for page refresh
      localStorage.setItem("user", JSON.stringify(res.data.user));

      showToast("Logged in successfully!", "success");

      navigate("/", { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Invalid username or password. Please try again.";

      setError(message);
      showToast(message, "error", 5000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex justify-center items-center px-4 py-8">
      <div className="w-full max-w-[600px] bg-black border border-gray-800 rounded-2xl p-8 sm:p-12">
        {/* Logo */}
        <div className="text-white text-4xl font-bold mb-8">𝕏</div>

        {/* Heading */}
        <h1 className="text-white text-3xl sm:text-4xl font-bold mb-3">
          Welcome back!
        </h1>

        <p className="text-gray-500 mb-8">Login to your Chatterly account</p>

        {/* Backend Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-400 p-3 rounded-lg mb-5 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Username */}
          <div>
            <div className="relative">
              <input
                type="text"
                name="username"
                placeholder="Username"
                value={formData.username}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="username"
                className={inputClass("username")}
              />
            </div>

            <ErrorMessage name="username" />
          </div>

          {/* Password */}
          <div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="current-password"
                className={inputClass("password")}
              />

              {/* Show / Hide Password */}
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-gray-400 hover:text-white transition"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <ErrorMessage name="password" />
          </div>

          {/* Forgot Password */}
          <div className="text-right">
            <Link
              to="/forgot-password"
              className="text-blue-500 text-sm hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-black font-bold rounded-full py-3 mt-5 hover:bg-gray-200 transition disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        {/* Signup */}
        <p className="text-gray-500 mt-8 text-center">
          Don't have an account?{" "}
          <Link to="/signup" className="text-blue-500 hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
