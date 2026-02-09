exports.ensureAuth = (req, res, next) => {
  if (!req.session.user) {
    req.flash("error", "You must be logged in to view that page.");
    return res.redirect("/login");
  }
  next();
};

exports.ensureGuest = (req, res, next) => {
  if (req.session.user) {
    req.flash("error", "You are already logged in.");
    return res.redirect("/");
  }
  next();
};

// module.exports.isLoggedIn = (req, res, next) => {
// if (req.session.user) return next();
// req.flash('error', 'You must be logged in');
// return res.redirect('/login');
// };

// module.exports.isAuthor = async (req, res, next) => {
// const Post = require('../models/Post');
// try {
// const post = await Post.findById(req.params.id);
// if (!post) {
// req.flash('error', 'Post not found');
// return res.redirect('/');
// }
// if (post.author.equals(req.session.user?._id)) return next();
// req.flash('error', 'You do not have permission');
// return res.redirect(`/posts/${post._id}`);
// } catch (err) {
// next(err);
// }
// };
