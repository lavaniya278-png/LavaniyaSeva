export const sendOTP = (phone, onSuccess, onError) => {
  if (!phone || !phone.startsWith("+") || phone.length < 8) {
    onError("Invalid phone number");
    return;
  }

    window.sendOtp(
    phone,
    (data) => {
      console.log("OTP SENT:", data);
      onSuccess && onSuccess(data);
    },
    (error) => {
      console.error("SEND OTP ERROR:", error);
      onError && onError(error);
    }
  );
};


export const verifyOTP = (otp, onSuccess, onError) => {
  if (!otp || otp.length !== 6) {
    onError("Enter 6 digit OTP");
    return;
  }

 window.verifyOtp(
    otp,
    (data) => {
      console.log("OTP VERIFIED:", data);
      onSuccess && onSuccess(data);
    },
    (error) => {
      console.error("VERIFY OTP ERROR:", error);
      onError && onError(error);
    }
  );
};


export const resendOTP = (phone, onSuccess, onError) => {
  window.retryOtp(
    null,
    (data) => {
      console.log("OTP RESENT:", data);
      onSuccess && onSuccess(data);
    },
    (error) => {
      console.error("RESEND OTP ERROR:", error);
      onError && onError(error);
    }
  );
};