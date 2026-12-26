import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useDispatch } from "react-redux";

import API from "../../api";
import { useToast } from "../../context/useToast";
import { setAuthUser } from "./authSlice";

function Signup() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    birthDate: "",
  });

  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // 1. Validation rules
  const validateField = (name, value) => {
    switch (name) {
      case "name":
        if (!value.trim()) return "Name is required";

        if (value.trim().length < 2)
          return "Name must be at least 2 characters";

        if (value.length > 50) return "Name cannot exceed 50 characters";

        return "";

      case "username":
        if (!value.trim()) return "Username is required";

        if (!/^[a-zA-Z0-9_]{3,20}$/.test(value))
          return "Use 3-20 letters, numbers or underscores";

        return "";

      case "email":
        if (!value.trim()) return "Email is required";

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          return "Enter a valid email address";

        return "";

      case "password":
        if (!value) return "Password is required";

        if (value.length < 8) return "Password must be at least 8 characters";

        return "";

      case "birthDate": {
        if (!value) return "Date of birth is required";

        const today = new Date();
        const dob = new Date(value + "T00:00:00");

        if (Number.isNaN(dob.getTime())) return "Enter a valid date of birth";

        if (dob > today) return "Date of birth cannot be in the future";

        const minAgeDate = new Date(
          today.getFullYear() - 13,
          today.getMonth(),
          today.getDate(),
        );

        if (dob > minAgeDate) return "You must be at least 13 years old";

        return "";
      }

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
  const renderError = (name) => {
    const status = getFieldStatus(name);

    return status.error ? (
      <p className="text-red-400 text-sm mt-2">{status.error}</p>
    ) : null;
  };

  // 7. Submit signup form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setSubmitted(true);
    setError("");

    const fields = Object.keys(formData);

    const hasErrors = fields.some((field) =>
      validateField(field, formData[field]),
    );

    if (hasErrors) return;

    try {
      setLoading(true);

      const res = await API.post("/signup", formData);

      // Save newly registered user in Redux
      dispatch(setAuthUser(res.data.user));

      console.log("New registered user:", res.data.user);

      showToast("Account created successfully!", "success");

      navigate("/onboarding", { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Something went wrong. Please try again.";

      setError(message);
      showToast(message, "error", 5000);
    } finally {
      setLoading(false);
    }
  };

  // Maximum allowed date: 13 years before today
  const maxBirthDate = () => {
    const date = new Date();
    date.setFullYear(date.getFullYear() - 13);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  return (
    <div className="min-h-screen bg-black flex justify-center items-center px-4 py-8">
      <div className="w-full max-w-[600px] bg-black border border-gray-800 rounded-2xl p-8 sm:p-12">
        {/* Logo */}
        <div className="text-white text-4xl font-bold mb-8">𝕏</div>

        {/* Heading */}
        <h1 className="text-white text-3xl sm:text-4xl font-bold mb-8">
          Create your account
        </h1>

        {/* Backend Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-400 p-3 rounded-lg mb-5 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Name */}
          <div>
            <input
              type="text"
              name="name"
              placeholder="Name"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              maxLength={50}
              className={inputClass("name")}
            />

            {renderError("name")}
          </div>

          {/* Username */}
          <div>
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

            {renderError("username")}
          </div>

          {/* Email */}
          <div>
            <input
              type="email"
              name="email"
              placeholder="Email address"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              autoComplete="email"
              className={inputClass("email")}
            />

            {renderError("email")}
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
                autoComplete="new-password"
                className={inputClass("password")}
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {renderError("password")}
          </div>

          {/* Date of Birth */}
          <div>
            <label
              htmlFor="birthDate"
              className="text-white font-bold block mb-2"
            >
              Date of birth
            </label>

            <p className="text-gray-500 text-sm mb-3">
              This will not be shown publicly. Confirm your own age.
            </p>

            <input
              id="birthDate"
              type="date"
              name="birthDate"
              value={formData.birthDate}
              onChange={handleChange}
              onBlur={handleBlur}
              max={maxBirthDate()}
              className={`${inputClass("birthDate")} text-gray-300 [color-scheme:dark]`}
            />

            {renderError("birthDate")}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-black font-bold rounded-full py-3 mt-5 hover:bg-gray-200 transition disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        {/* Login */}
        <p className="text-gray-500 mt-8 text-center">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-500 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;
