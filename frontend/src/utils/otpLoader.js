// src/utils/otpLoader.js

let scriptLoaded = false;

export const loadOtpScript = (configuration) => {
  return new Promise((resolve, reject) => {

    // already loaded (no duplicate network request)
    if (scriptLoaded && window.initSendOTP) {
      resolve("OTP Script Already Loaded");
      return;
    }

    const script = document.createElement("script");
    script.src = "https://verify.msg91.com/otp-provider.js";
    script.async = true;

    script.onload = () => {
      scriptLoaded = true;
      if (window.initSendOTP) {
        window.initSendOTP(configuration);
        resolve("OTP Script Loaded");
      } else {
        reject("initSendOTP not found");
      }
    };

    script.onerror = (err) => reject(err);

    document.body.appendChild(script);
  });
};
