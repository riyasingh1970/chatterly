const User = require("../models/user");
const Chatter = require("../models/chatter");

module.exports.searchExplore = async (req, res) => {
  try {
    const q = (req.query.q || "").trim().slice(0, 100);

    if (!q) {
      return res.json({ users: [], posts: [] });
    }

    // Treat special characters as text, not regex operators
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const [users, posts] = await Promise.all([
      User.find({
        $or: [{ name: regex }, { username: regex }],
      })
        .select("name username profileImg bio")
        .limit(20),

      Chatter.find({ content: regex }).sort({ createdAt: -1 }).limit(30),
    ]);

    res.json({ users, posts });
  } catch (error) {
    res.status(500).json({ message: "Search failed" });
  }
};
