const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const { ensureAuth } = require("../middleware/authMiddleware");
const postController = require("../controllers/postController");

// Setup multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "..", "public", "uploads"));
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({
  storage,
  limits: { fileSize: parseInt(process.env.MAX_UPLOAD_FILE_SIZE || "2000000") },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/"))
      return cb(new Error("Only images allowed"), false);
    cb(null, true);
  },
});

// public pages / posts
router.get("/", (req, res) => res.redirect("/")); // fallback to homepage

router.get("/dashboard", ensureAuth, postController.dashboard);

router.get("/new", ensureAuth, postController.showCreate);
router.post("/", ensureAuth, upload.single("thumbnail"), postController.create);

// view single post
router.get("/:id", postController.view);

// edit
router.get("/:id/edit", ensureAuth, postController.showEdit);
router.put(
  "/:id",
  ensureAuth,
  upload.single("thumbnail"),
  postController.update
);

// delete
router.delete("/:id", ensureAuth, postController.delete);

module.exports = router;
