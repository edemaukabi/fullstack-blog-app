const User = require("../models/User");

exports.showRegister = (req, res) => res.render("register");
exports.showLogin = (req, res) => res.render("login");

exports.register = async (req, res) => {
  try {
    const { username, name = "", password } = req.body;
    if (!username || !password) {
      req.flash("error", "Username and password are required.");
      return res.redirect("/register");
    }
    const existing = await User.findOne({ username });
    if (existing) {
      req.flash("error", "Username already taken.");
      return res.redirect("/register");
    }
    const user = new User({ username, name, password });
    await user.save();
    req.flash("success", "Registration successful! Please login.");
    res.redirect("/login");
  } catch (err) {
    console.error(err);
    req.flash("error", "Unable to register.");
    res.redirect("/register");
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      req.flash("error", "Provide both username and password.");
      return res.redirect("/login");
    }
    const user = await User.findOne({ username });
    if (!user || !(await user.comparePassword(password))) {
      req.flash("error", "Invalid credentials.");
      return res.redirect("/login");
    }
    // store minimal user in session
    req.session.user = {
      _id: user._id.toString(),
      username: user.username,
      name: user.name,
    };
    req.flash("success", `Welcome back, ${user.name || user.username}!`);
    res.redirect("/");
  } catch (err) {
    console.error(err);
    req.flash("error", "Login failed.");
    res.redirect("/login");
  }
};

exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) console.error(err);
    res.clearCookie("connect.sid");
    res.redirect("/");
  });
};
