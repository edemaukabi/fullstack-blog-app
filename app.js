require("dotenv").config();
const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const methodOverride = require("method-override");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const flash = require("connect-flash");

const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");
const Post = require("./models/Post");

const app = express();

// --- DB ---
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// --- view engine ---
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "pug");

// --- static, parsing, logging ---
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(methodOverride("_method"));
app.use(morgan("dev"));

// --- sessions + flash ---
app.use(
  session({
    secret: process.env.SESSION_SECRET || "keyboard-cat",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 }, // 1 day
  })
);
app.use(flash());

// --- globals for views ---
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.success = req.flash("success") || [];
  res.locals.error = req.flash("error") || [];
  next();
});

// --- homepage route ---
app.get("/", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "username")
      .sort({ createdAt: -1 })
      .lean();

    res.render("index", { posts });
  } catch (err) {
    console.error(err);
    req.flash("error", "Failed to load posts.");
    res.render("index", { posts: [] });
  }
});

// --- routes ---
app.use("/", authRoutes);
app.use("/posts", postRoutes);

// --- error handler ---
app.use((err, req, res, next) => {
  console.error("⚠️ Error:", err);
  req.flash("error", "An unexpected error occurred.");
  res.status(500).redirect("/");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`🚀 Server listening on http://localhost:${PORT}`)
);
