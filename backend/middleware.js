const Chatter = require("./models/chatter");
const Comment = require("./models/comment");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadDir = path.join(__dirname, "../uploads");
// Authentication
// Authentication
module.exports.isLoggedIn = (req, res, next) => {
  console.log("Authenticated:", req.isAuthenticated());
  console.log("Session user:", req.user?._id);

  if (!req.isAuthenticated()) {
    return res.status(401).json({
      message: "Please login first",
    });
  }

  next();
};
// Authorization
module.exports.isOwner = async (req, res, next) => {
  const { id } = req.params;

  const post = await Chatter.findById(id);

  if (!post) {
    return res.status(404).json({
      message: "Post not found",
    });
  }

  if (!post.createdBy.equals(req.user._id)) {
    return res.status(403).json({
      message: "You are not authorized to modify this post",
    });
  }

  req.post = post;

  next();
};

module.exports.isCommentOwner = async (req, res, next) => {
  const comment = await Comment.findById(req.params.commentId);

  if (!comment) {
    return res.status(404).json({
      message: "Comment not found",
    });
  }

  if (!comment.createdBy || !comment.createdBy.equals(req.user._id)) {
    return res.status(403).json({
      message: "You are not authorized to modify this comment",
    });
  }

  req.comment = comment;
  next();
};

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname);

    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mime = allowedTypes.test(file.mimetype);

  if (ext && mime) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG and WEBP images are allowed"));
  }
};

module.exports.upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});
