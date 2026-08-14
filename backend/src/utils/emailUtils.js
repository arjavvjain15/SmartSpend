const nodemailer = require('nodemailer');

const createTransporter = () => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendPasswordResetEmail = async (email, resetUrl) => {
  const transporter = createTransporter();

  if (!transporter) {
    // Dev fallback: log to console
    console.log('\n📧 Password Reset URL (dev mode — no SMTP configured):');
    console.log(resetUrl);
    console.log('\n');
    return;
  }

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #090a0f; color: #f3f4f6; margin: 0; padding: 40px 20px; }
        .container { max-width: 560px; margin: 0 auto; background: #12141d; border-radius: 16px; overflow: hidden; border: 1px solid #232636; }
        .header { background: linear-gradient(135deg, #10b981, #059669); padding: 32px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 700; color: #fff; }
        .body { padding: 32px; }
        .body p { line-height: 1.6; color: #9ca3af; margin: 0 0 16px; }
        .btn { display: inline-block; background: #10b981; color: #fff; text-decoration: none; padding: 14px 28px; border-radius: 10px; font-weight: 600; font-size: 15px; margin: 16px 0; }
        .footer { padding: 20px 32px; border-top: 1px solid #232636; color: #64748b; font-size: 13px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header"><h1>SmartSpend</h1></div>
        <div class="body">
          <p>Hi there,</p>
          <p>We received a request to reset your password. Click the button below to create a new password. This link expires in <strong>1 hour</strong>.</p>
          <a href="${resetUrl}" class="btn">Reset Password</a>
          <p>If you didn't request this, you can safely ignore this email — your account is secure.</p>
        </div>
        <div class="footer">SmartSpend · Your AI Financial Advisor</div>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Reset your SmartSpend password',
    html,
  });
};

module.exports = { sendPasswordResetEmail };
