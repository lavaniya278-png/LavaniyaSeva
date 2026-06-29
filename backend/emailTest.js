import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

async function testEmail() {
  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false, // TLS
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Verify SMTP connection
    await transporter.verify();
    console.log("✅ SMTP connection successful");

    const info = await transporter.sendMail({
      from: `"Email Test" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER, // khud ko hi bhejo
      subject: "Test Email from Nodemailer",
      text: "Agar ye email aa gaya, to Gmail config 100% sahi hai.",
    });

    console.log("✅ Email sent successfully");
    console.log("Message ID:", info.messageId);
  } catch (error) {
    console.error("❌ EMAIL TEST FAILED");
    console.error(error.message);
  }
}

testEmail();
