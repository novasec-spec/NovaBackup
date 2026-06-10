const express = require("express");
const multer = require("multer");
const path = require("path");

const verifyToken = require("../middleware/authMiddleware");

const { getDB, saveDatabase } = require("../database/db");

const router = express.Router();

const storage = multer.diskStorage({

  destination: (req, file, cb) => {
    cb(null, "uploads/files");
  },

  filename: (req, file, cb) => {

    const uniqueName =
      Date.now() + "-" + file.originalname;

    cb(null, uniqueName);

  }

});

const upload = multer({ storage });

router.get("/my-files", verifyToken, (req, res) => {

  const db = getDB();

  const result = db.exec(`
    SELECT * FROM files
    WHERE user_id='${req.user.id}'
  `);

  let files = [];

  if (result.length > 0) {

    files = result[0].values.map(file => ({
      id: file[0],
      user_id: file[1],
      filename: file[2],
      original_name: file[3],
      size: file[4],
      uploaded_at: file[5]
    }));

  }

  res.json({
    success: true,
    files
  });

});

router.post(
  "/upload",
  verifyToken,
  upload.single("file"),
  (req, res) => {

    if (!req.file) {
      return res.json({
        success: false,
        message: "No file uploaded"
      });
    }

    const db = getDB();

    db.run(`
      INSERT INTO files
      (
        user_id,
        filename,
        original_name,
        size,
        uploaded_at
      )
      VALUES
      (
        '${req.user.id}',
        '${req.file.filename}',
        '${req.file.originalname}',
        '${req.file.size}',
        '${new Date().toISOString()}'
      )
    `);

    saveDatabase();

    res.json({
      success: true,
      message: "File uploaded",
      file: req.file
    });

  }
);

module.exports = router;
