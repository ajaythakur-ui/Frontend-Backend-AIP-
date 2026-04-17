const nodemailer = require('nodemailer');

/**
 * Creates and configures the Nodemailer transporter.
 * Uses environment variables for security.
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for 587
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

/**
 * Base email sending function.
 * @param {Object} options - Email options (email, subject, message, html)
 */
const sendEmail = async (options) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"${process.env.EMAIL_FROM_NAME || 'Antigravity Events'}" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: options.email,
      subject: options.subject,
      text: options.message,
      html: options.html || options.message
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return info;
  } catch (error) {
    console.error('Email sending failed:', error);
    // In production, you might want to log this to a service like Sentry
    throw error;
  }
};

/**
 * Generates a premium HTML template for emails.
 * @param {string} content - The main body content of the email
 * @param {string} title - The title of the email
 */
const getHtmlTemplate = (content, title = 'Notification') => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <style>
        body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f9fafb; }
        .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05); }
        .header { background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); color: white; padding: 40px 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.025em; }
        .content { padding: 40px 30px; }
        .footer { background: #f3f4f6; color: #6b7280; padding: 20px; text-align: center; font-size: 12px; }
        .button { display: inline-block; padding: 12px 24px; background: #4f46e5; color: white; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
        .info-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .info-item { display: flex; justify-content: space-between; margin-bottom: 10px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px; }
        .info-item:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
        .info-label { font-weight: 600; color: #64748b; font-size: 14px; }
        .info-value { color: #1e293b; font-size: 14px; }
        .price { font-size: 20px; font-weight: 700; color: #4f46e5; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${title}</h1>
        </div>
        <div class="content">
          ${content}
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Antigravity Events. All rights reserved.</p>
          <p>Don't want to receive these emails? <a href="#">Unsubscribe here</a></p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Sends a premium booking confirmation email.
 */
const sendBookingConfirmationEmail = async (booking, event, user) => {
  const content = `
    <p>Hi <strong>${user.name}</strong>,</p>
    <p>Your booking has been successfully confirmed! Get ready for an amazing experience at ${event.title}.</p>
    
    <div class="info-box">
      <h3 style="margin-top: 0; color: #1e293b;">Event Details</h3>
      <div class="info-item">
        <span class="info-label">Event</span>
        <span class="info-value">${event.title}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Date</span>
        <span class="info-value">${new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Venue</span>
        <span class="info-value">${event.venue.name}, ${event.venue.city}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Booking ID</span>
        <span class="info-value">#${booking.bookingReference}</span>
      </div>
      <div class="info-item" style="border-top: 2px solid #e2e8f0; margin-top: 15px; padding-top: 15px;">
        <span class="info-label">Total Amount Paid</span>
        <span class="info-value price">$${booking.totalAmount.toFixed(2)}</span>
      </div>
    </div>
    
    <p>You can view your digital ticket and manage your booking in your dashboard.</p>
    
    <div style="text-align: center;">
      <a href="${process.env.CLIENT_URL}/dashboard" class="button">View My Tickets</a>
    </div>
    
    <p>Thank you for choosing Antigravity Events!</p>
    <p>Best regards,<br>The Antigravity Team</p>
  `;

  await sendEmail({
    email: user.email,
    subject: `Confirmed: Your Ticket to ${event.title}`,
    html: getHtmlTemplate(content, 'Booking Confirmed!')
  });
};

/**
 * Sends a password reset email.
 */
const sendPasswordResetEmail = async (user, resetToken) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  const content = `
    <p>Hi ${user.name},</p>
    <p>You requested a password reset for your account. Please click the button below to set a new password:</p>
    
    <div style="text-align: center;">
      <a href="${resetUrl}" class="button">Reset Password</a>
    </div>
    
    <p>This link will expire in 10 minutes for security reasons.</p>
    <p>If you didn't request this reset, you can safely ignore this email.</p>
  `;

  await sendEmail({
    email: user.email,
    subject: 'Password Reset Request',
    html: getHtmlTemplate(content, 'Reset Your Password')
  });
};

/**
 * Sends a welcome email to newly registered users.
 */
const sendWelcomeEmail = async (user) => {
  const content = `
    <p>Hi <strong>${user.name}</strong>,</p>
    <p>Welcome to Antigravity Events! We're thrilled to have you join our community of event lovers.</p>
    <p>You can now browse through hundreds of events, from concerts to workshops, and book your tickets with just a few clicks.</p>
    
    <div style="text-align: center;">
      <a href="${process.env.CLIENT_URL}/events" class="button">Explore Events</a>
    </div>
    
    <p>If you have any questions, our support team is always here to help.</p>
    <p>Happy exploring!</p>
  `;

  await sendEmail({
    email: user.email,
    subject: 'Welcome to Antigravity Events!',
    html: getHtmlTemplate(content, 'Welcome Aboard!')
  });
};

/**
 * Sends a booking cancellation email.
 */
const sendBookingCancellationEmail = async (booking, event, user) => {
  const content = `
    <p>Hi <strong>${user.name}</strong>,</p>
    <p>Your booking for <strong>${event.title}</strong> has been successfully cancelled.</p>
    
    <div class="info-box">
      <h3 style="margin-top: 0; color: #1e293b;">Cancellation Details</h3>
      <div class="info-item">
        <span class="info-label">Booking ID</span>
        <span class="info-value">#${booking.bookingReference}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Refund Amount</span>
        <span class="info-value price">$${booking.totalAmount.toFixed(2)}</span>
      </div>
    </div>
    
    <p>The refund has been initiated and should appear in your account within 5-7 business days depending on your bank.</p>
    <p>We hope to see you at another event soon!</p>
  `;

  await sendEmail({
    email: user.email,
    subject: `Cancelled: Your Booking for ${event.title}`,
    html: getHtmlTemplate(content, 'Booking Cancelled')
  });
};

/**
 * Sends a booking status update email.
 */
const sendBookingStatusUpdateEmail = async (booking, event, user, status, notes) => {
  const content = `
    <p>Hi <strong>${user.name}</strong>,</p>
    <p>The status of your booking for <strong>${event.title}</strong> has been updated to: <strong style="color: #4f46e5; text-transform: uppercase;">${status}</strong>.</p>
    
    ${notes ? `<div class="info-box"><p style="margin: 0;"><strong>Message from Organizer:</strong> ${notes}</p></div>` : ''}
    
    <div class="info-box">
      <h3 style="margin-top: 0; color: #1e293b;">Booking Details</h3>
      <div class="info-item">
        <span class="info-label">Booking ID</span>
        <span class="info-value">#${booking.bookingReference}</span>
      </div>
      <div class="info-item">
        <span class="info-label">New Status</span>
        <span class="info-value">${status}</span>
      </div>
    </div>
    
    <div style="text-align: center;">
      <a href="${process.env.CLIENT_URL}/dashboard" class="button">View My Booking</a>
    </div>
  `;

  await sendEmail({
    email: user.email,
    subject: `Update: Your Booking for ${event.title}`,
    html: getHtmlTemplate(content, 'Booking Status Update')
  });
};

/**
 * Sends a refund confirmation email.
 */
const sendRefundConfirmationEmail = async (booking, event, user, amount, reason) => {
  const content = `
    <p>Hi <strong>${user.name}</strong>,</p>
    <p>A refund has been processed for your booking at <strong>${event.title}</strong>.</p>
    
    <div class="info-box">
      <h3 style="margin-top: 0; color: #1e293b;">Refund Details</h3>
      <div class="info-item">
        <span class="info-label">Booking ID</span>
        <span class="info-value">#${booking.bookingReference}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Refund Amount</span>
        <span class="info-value price">$${amount.toFixed(2)}</span>
      </div>
      ${reason ? `
      <div class="info-item">
        <span class="info-label">Reason</span>
        <span class="info-value">${reason}</span>
      </div>` : ''}
    </div>
    
    <p>The funds should be available in your original payment method within 5-10 business days.</p>
    <p>We apologize for any inconvenience caused.</p>
  `;

  await sendEmail({
    email: user.email,
    subject: `Refund Processed: ${event.title}`,
    html: getHtmlTemplate(content, 'Refund Confirmation')
  });
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendBookingConfirmationEmail,
  sendBookingCancellationEmail,
  sendBookingStatusUpdateEmail,
  sendRefundConfirmationEmail,
  sendPasswordResetEmail
};