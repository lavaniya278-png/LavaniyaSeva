import { sendEmail } from "../utils/sendEmail.js";

export const sendContactMessage = async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    // Validation
    if (!name || !email || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Email Body
    const html = `
      <h2>New Contact Message - LavaniyaSeva</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Phone:</strong> ${phone}</p>
      <p><strong>Message:</strong></p>
      <p>${message}</p>
    `;

    // Email Send (using function)
    const result = await sendEmail(
      process.env.OWNER_EMAIL,
      `Contact Form Submission - ${name}`,
      html
    );

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: "Failed to send message",
      });
    }

    res.status(200).json({
      success: true,
      message: "Message sent successfully!",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};