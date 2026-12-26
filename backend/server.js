if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require("express");
const app = express();
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");

const User = require("./models/user");
const Chatter = require("./models/chatter");

const wrapAsync = require("./utils/wrapAsync");
const ExpressError = require("./utils/ExpressError");

const commentRoutes = require("./routes/comment");
const chatterRoutes = require("./routes/chatter");
const userRoutes = require("./routes/user");
const onboardingRoutes = require("./routes/onboarding");
const notificationRoutes = require("./routes/notifications");
const searchRoutes = require("./routes/search");
const exploreRoutes = require("./routes/explore");

const session = require("express-session");
const { MongoStore } = require("connect-mongo");

const passport = require("passport");
const passportLocal = require("passport-local");

const { isLoggedIn } = require("./middleware");

const dbUrl = process.env.ATLASDB_URL;

// CORS - before session and routes
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://chatterly-frontend-my0u.onrender.com",
    ],
    credentials: true,
  }),
);
// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Session store
const store = MongoStore.create({
  mongoUrl: dbUrl,
  collectionName: "sessions",
  crypto: {
    secret: process.env.SESSION_SECRET,
  },
  touchAfter: 24 * 3600,
});

store.on("error", (error) => {
  console.error("Session Store Error:", error);
});

// Session configuration
const sessionOptions = {
  store,
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
  },
};

app.use(session(sessionOptions));

// Passport
app.use(passport.initialize());
app.use(passport.session());

passport.use(new passportLocal(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Home
app.get(
  "/home",
  isLoggedIn,
  wrapAsync(async (req, res) => {
    const chatters = await Chatter.find().populate("createdBy", "_id");

    res.json(chatters);
  }),
);

// Logged-in user
app.get(
  "/me",
  isLoggedIn,
  wrapAsync(async (req, res) => {
    const user = await User.findById(req.user._id).select("-hash -salt");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({ user });
  }),
);

// Routes
app.use("/notifications", notificationRoutes);
app.use("/comments", commentRoutes);
app.use("/posts", chatterRoutes);
app.use("/onboarding", onboardingRoutes);
app.use("/search", searchRoutes);
app.use("/explore", exploreRoutes);

app.get(
  "/user",
  wrapAsync(async (req, res) => {
    const users = await User.find().select("-hash -salt");
    res.json(users);
  }),
);

app.get(
  "/news",
  wrapAsync(async (req, res) => {
    const newsChatters = await Chatter.find({
      category: "news",
    });

    res.json(newsChatters);
  }),
);

// User routes - dynamic routes last
app.use("/", userRoutes);

// Page not found
app.use((req, res, next) => {
  next(new ExpressError("Page Not Found", 404));
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);

  const { statusCode = 500, message = "Something went wrong!" } = err;

  res.status(statusCode).json({
    status: statusCode,
    message,
  });
});

// Connect database first, then start server
async function main() {
  try {
    await mongoose.connect(dbUrl);

    console.log("MongoDB Atlas connected successfully");

    app.listen(5000, () => {
      console.log("Server running on port 5000");
    });
  } catch (err) {
    console.error("Database connection error:", err);
    process.exit(1);
  }
}

main();
