import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

export const sendEmail = async (to, subject, html) => {
    try {

        const info = await transporter.sendMail({
            from: `"May your Journey" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html,
        });
        return {success: true, messageId: info.messageId};
    } catch (error) {
        throw error;
    }
};