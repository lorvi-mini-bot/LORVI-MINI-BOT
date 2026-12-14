const mega = require("megajs");

// Set MEGA_EMAIL and MEGA_PASSWORD in your hosting environment.
// Never place your real MEGA credentials in this file or upload them publicly.
const auth = {
  email: process.env.thiefunkown@gmail.com,
  password: process.env.Asheni@0428,
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
};

const upload = (data, name) =>
  new Promise((resolve, reject) => {
    if (!auth.email || !auth.password) {
      return reject(new Error("MEGA_EMAIL and MEGA_PASSWORD environment variables are required."));
    }

    const storage = new mega.Storage(auth);
    let settled = false;
    const fail = (error) => {
      if (settled) return;
      settled = true;
      storage.close();
      reject(error);
    };

    storage.on("ready", () => {
      const uploadStream = storage.upload({ name, allowUploadBuffering: true });
      uploadStream.on("complete", (file) => {
        file.link((err, url) => {
          if (err) return fail(err);
          if (settled) return;
          settled = true;
          storage.close();
          resolve(url);
        });
      });
      uploadStream.on("error", fail);
      data.on("error", fail);
      data.pipe(uploadStream);
    });

    storage.on("error", fail);
  });

module.exports = { upload };
