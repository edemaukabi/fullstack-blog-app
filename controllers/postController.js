const Post = require("../models/Post");
const path = require("path");

exports.showCreate = (req, res) => res.render("create-post");

exports.create = async (req, res) => {
  try {
    const { title, content } = req.body;
    let thumbnail = "";
    if (req.file) {
      // store relative path to static folder
      thumbnail = `/uploads/${req.file.filename}`;
    } else if (req.body.thumbnailUrl) {
      thumbnail = req.body.thumbnailUrl.trim();
    }
    if (!title || !content) {
      req.flash("error", "Title and content are required.");
      return res.redirect("/posts/new");
    }
    await Post.create({
      title,
      content,
      thumbnail,
      author: req.session.user._id,
    });
    req.flash("success", "Post created successfully.");
    res.redirect("/");
  } catch (err) {
    console.error(err);
    req.flash("error", "Could not create post.");
    res.redirect("/posts/new");
  }
};

exports.dashboard = async (req, res) => {
  const posts = await Post.find({ author: req.session.user._id })
    .sort({ createdAt: -1 })
    .lean();
  res.render("dashboard", { posts });
};

exports.view = async (req, res) => {
  const post = await Post.findById(req.params.id)
    .populate("author", "username name")
    .lean();
  if (!post) {
    req.flash("error", "Post not found.");
    return res.redirect("/");
  }
  res.render("view-post", { post });
};

exports.showEdit = async (req, res) => {
  const post = await Post.findById(req.params.id).lean();
  if (!post) {
    req.flash("error", "Post not found.");
    return res.redirect("/dashboard");
  }
  if (post.author.toString() !== req.session.user._id) {
    req.flash("error", "Unauthorized.");
    return res.redirect("/");
  }
  res.render("edit-post", { post });
};

exports.update = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      req.flash("error", "Post not found.");
      return res.redirect("/dashboard");
    }
    if (post.author.toString() !== req.session.user._id) {
      req.flash("error", "Unauthorized.");
      return res.redirect("/");
    }

    post.title = req.body.title || post.title;
    post.content = req.body.content || post.content;

    if (req.file) {
      post.thumbnail = `/uploads/${req.file.filename}`;
    } else if (req.body.thumbnailUrl) {
      post.thumbnail = req.body.thumbnailUrl.trim();
    }

    await post.save();
    req.flash("success", "Post updated.");
    res.redirect("/posts/dashboard");
  } catch (err) {
    console.error(err);
    req.flash("error", "Update failed.");
    res.redirect("/posts/dashboard");
  }
};

exports.delete = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      req.flash("error", "Post not found.");
      return res.redirect("/posts/dashboard");
    }
    if (post.author.toString() !== req.session.user._id) {
      req.flash("error", "Unauthorized.");
      return res.redirect("/");
    }
    await post.deleteOne();
    req.flash("success", "Post deleted.");
    res.redirect("/posts/dashboard");
  } catch (err) {
    console.error(err);
    req.flash("error", "Delete failed.");
    res.redirect("/posts/dashboard");
  }
};
