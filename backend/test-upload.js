const cloudinary = require('./config/cloudinary');
const streamifier = require('streamifier');

const uploadToCloudinary = (buffer, folder, extension = 'pdf') => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: folder, resource_type: "raw", public_id: `doc_${Date.now()}.${extension}` },
            (error, result) => {
                if (result) {
                    resolve(result);
                } else {
                    reject(error);
                }
            }
        );
        streamifier.createReadStream(buffer).pipe(stream);
    });
};

module.exports = { uploadToCloudinary };
