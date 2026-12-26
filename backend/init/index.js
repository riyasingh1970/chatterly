const { users, chatters, comments } = require("./data");
const mongoose = require("mongoose");
const User = require("../models/user");
const Chatter = require("../models/chatter");
const Comment = require("../models/comment");

main()
  .then(() => {
    console.log("Connection successful");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/chatterly");
}
// //DLT OLD DATA
// User.deleteMany({});
// Chatter.deleteMany({});
// console.log("old data deleted");

// //INSERT NEW DATA
// User.insertMany(users);
// Chatter.insertMany(chatters);
// console.log("new data inserted");

// DELETE COMMENTS
//  Comment.deleteMany({})

// INSERT COMMENTS
Comment.insertMany(comments)
  .then((result) => {
    console.log("Comments inserted:", result);
  })
  .catch((err) => {
    console.log(err);
  });
