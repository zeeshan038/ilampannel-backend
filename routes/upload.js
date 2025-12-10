const router = require("express").Router();
const sharp = require("sharp");

// Utils
const { upload } = require("../utils/cloudinary");
const { sanitizeFileName } = require("../utils/method");

// Multer
const multer = require("multer");
const storage = multer.memoryStorage();
const uploadImage = multer({ storage: storage, fileFilter: imageFilter });

// Functions
function imageFilter(req, file, cb) {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb("Please upload a valid image file.", false);
  }
}

router.route("/images").post(uploadImage.single("image"), async (req, res) => {
  const file = req.file;
  
  try {
    const filename = `${Date.now()}_${sanitizeFileName(file.originalname)}`;
    const buffer = file.buffer;
    
    // Compress Image
    const compressedImageBuffer = await sharp(buffer)
      .toFormat("jpeg")
      .jpeg({ quality: 80, progressive: true })
      .toBuffer();

    // Upload To BackBlaze
    const response = await upload(compressedImageBuffer, filename);
    if (!response.status) {
      return res.status(500).json({ errors: response.error });
    }
  
    // Response
    return res.status(200).json({
      success: true,
      url: filename,
      msg: "Image Uploaded and Compressed successfully",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ errors: error.message });
  }
});

module.exports = router;
