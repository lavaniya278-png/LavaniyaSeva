import twilio from "twilio";

// Function to get Twilio client with validation
const getTwilioClient = () => {
    if (
        !process.env.TWILIO_ACCOUNT_SID ||
        !process.env.TWILIO_AUTH_TOKEN ||
        !process.env.TWILIO_VERIFY_SID
    ) {
        throw new Error("Missing Twilio environment variables");
    }

    return twilio(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN
    );
};

export const sendOTP = async (phone) => {
    try {
        if (!phone) {
            throw new Error("Phone number is required");
        }

        if (!process.env.TWILIO_VERIFY_SID) {
            throw new Error("TWILIO_VERIFY_SID is not configured");
        }

        const client = getTwilioClient();

        const verification = await client.verify.v2
            .services(process.env.TWILIO_VERIFY_SID)
            .verifications.create({
                to: `+91${phone}`,
                channel: "sms",
            });

        return {
            success: true,
            sid: verification.sid,
            status: verification.status,
        };

    } catch (error) {
        return {
            success: false,
            message: error.message || "Failed to send OTP",
        };
    }
};

export const verifyOTP = async (phone, code) => {
    try {
        if (!phone || !code) {
            throw new Error("Phone number and OTP code are required");
        }

        if (!process.env.TWILIO_VERIFY_SID) {
            throw new Error("TWILIO_VERIFY_SID is not configured");
        }

        const client = getTwilioClient();

        const verificationCheck = await client.verify.v2
            .services(process.env.TWILIO_VERIFY_SID)
            .verificationChecks.create({
                to: `+91${phone}`,
                code: code,
            });

        return {
            success: verificationCheck.status === "approved",
            status: verificationCheck.status,
            sid: verificationCheck.sid,
        };

    } catch (error) {
        return {
            success: false,
            message: error.message || "Failed to verify OTP",
        };
    }
};
