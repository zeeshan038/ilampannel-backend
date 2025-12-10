const cloudinary = require("cloudinary").v2;


cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

module.exports.upload = (fileBuffer, filename) => {
  return new Promise((resolve) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "image",
        public_id: filename,
      },
      (error, result) => {
        if (error) {
          return resolve({ status: false, error });
        }
        resolve({ status: true, result });
      }
    ); 

    uploadStream.end(fileBuffer);
  });
};