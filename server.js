const express = require('express');
const { createTransport } = require('nodemailer');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    // Allow localhost and vercel.app domains
    if (origin.indexOf('localhost') !== -1 || origin.indexOf('vercel.app') !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from the React app build directory
app.use(express.static(path.join(__dirname, 'build')));

// Serve public directory (including installers)
app.use(express.static(path.join(__dirname, 'public')));

// Serve React app for any other routes (except API)
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return next();
  }
  res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

// Export the app for Vercel
module.exports = app;

const emailUser = process.env.GMAIL_USER;
const emailPassword = process.env.GMAIL_APP_PASSWORD;
const transporter = emailUser && emailPassword
  ? createTransport({
      service: 'gmail',
      auth: {
        user: emailUser,
        pass: emailPassword
      }
    })
  : null;

// Start server only when not in Vercel environment
if (!process.env.VERCEL) {
  if (transporter) {
    transporter.verify(() => {});
  }

  // Email sending endpoint for local development
  app.post('/api/send-email', async (req, res) => {
    try {
      if (!transporter || !emailUser) {
        return res.status(503).json({
          success: false,
          message: 'Contact form is temporarily unavailable. Please try again later.'
        });
      }

      const { firstName, lastName, email, subject, message } = req.body;

      // Validate input
      if (!firstName || !lastName || !email || !subject || !message) {
        return res.status(400).json({
          success: false,
          message: 'All fields are required'
        });
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid email address'
        });
      }

      // Prepare email content
      const mailOptions = {
        from: emailUser,
        to: emailUser,
        replyTo: email,
        subject: `[Portfolio Contact] ${subject}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">New Contact Form Submission</h2>
            <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px;">
              <p><strong>Name:</strong> ${firstName} ${lastName}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Subject:</strong> ${subject}</p>
              <div style="margin-top: 20px;">
                <strong>Message:</strong>
                <p style="background-color: white; padding: 15px; border-left: 4px solid #007bff; margin-top: 10px;">${message}</p>
              </div>
            </div>
            <p style="margin-top: 20px; font-size: 12px; color: #777;">
              This message was sent from your portfolio website contact form.
            </p>
          </div>
        `
      };

      await transporter.sendMail(mailOptions);

      // Send confirmation email to the sender
      const confirmationMailOptions = {
        from: emailUser,
        to: email,
        subject: 'Thank you for contacting Devesh Samant',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Thank You for Reaching Out!</h2>
            <p>Hi ${firstName},</p>
            <p>Thank you for contacting me through my portfolio website. I've received your message and will get back to you as soon as possible.</p>
            <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <p><strong>Your Message Summary:</strong></p>
              <p><strong>Subject:</strong> ${subject}</p>
              <p><strong>Message:</strong></p>
              <p style="background-color: white; padding: 15px; border-left: 4px solid #007bff;">${message.substring(0, 100)}${message.length > 100 ? '...' : ''}</p>
            </div>
            <p>Best regards,<br>Devesh Samant</p>
            <hr>
            <p style="font-size: 12px; color: #777;">
              This is an automated confirmation email. Please do not reply to this email.
            </p>
          </div>
        `
      };

      await transporter.sendMail(confirmationMailOptions);

      res.status(200).json({
        success: true,
        message: 'Message sent successfully! You will receive a confirmation email shortly.'
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to send message. Please try again later.'
      });
    }
  });

  app.listen(PORT, () => {
    process.stdout.write(`Server is running on port ${PORT}\n`);
  });
}
