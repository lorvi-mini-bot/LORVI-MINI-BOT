// ==============================
// MEGA ACCOUNT SETTINGS
// ==============================
const mega = require("megajs");
const auth = {
  // මෙතැන ඔබගේ MEGA ගිණුමේ email ලිපිනය යොදන්න.
  email: "Enter your mega email",
  // මෙතැන MEGA ගිණුමේ password එක යොදන්න. එය කිසිවෙකුට යවන්න එපා.
  password: "Enter your mega password",
  // MEGA සම්බන්ධතාවයට භාවිතා කරන browser user-agent අගය (සාමාන්‍යයෙන් වෙනස් කිරීමට අවශ්‍ය නැත).
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/42.0.2311.135 Safari/537.36 Edge/12.246",
};

// Session ගොනුව MEGA වෙත upload කරන function එක.
const upload = (data, name) => {
  return new Promise((resolve, reject) => {
    const storage = new mega.Storage(auth);

    // Wait for storage to be ready
    storage.on("ready", () => {
      console.log("Storage is ready. Proceeding with upload.");

      const uploadStream = storage.upload({ name, allowUploadBuffering: true });

      uploadStream.on("complete", (file) => {
        file.link((err, url) => {
          if (err) {
            reject(err);
          } else {
            storage.close();
            resolve(url);
          }
        });
      });

      uploadStream.on("error", (err) => {
        reject(err);
      });

      data.pipe(uploadStream);
    });

    storage.on("error", (err) => {
      reject(err);
    });
  });
};

module.exports = { upload };
