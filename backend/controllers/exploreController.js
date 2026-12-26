const Chatter = require("../models/chatter");

module.exports.getTrending = async (req, res) => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const posts = await Chatter.find({
      createdAt: { $gte: sevenDaysAgo },
    })
      .select("content")
      .lean();

    const counts = new Map();

    posts.forEach((post) => {
      const hashtags = post.content?.match(/#[\p{L}\p{N}_]+/gu) || [];

      // Same post mein repeated hashtag ek baar count hoga
      const uniqueTags = new Set(hashtags.map((tag) => tag.toLowerCase()));

      uniqueTags.forEach((tag) => {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      });
    });

    const trending = [...counts.entries()]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    res.json(trending);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to load trending topics",
    });
  }
};
