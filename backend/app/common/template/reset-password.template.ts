export const getResetPasswordTemplate = (resetLink: string): string => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Password</title>
  <style>
    body {
      font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background-color: #f3f4f6;
      margin: 0;
      padding: 0;
      color: #1f2937;
    }
    .container {
      max-width: 600px;
      margin: 40px auto;
      background-color: #ffffff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    }
    .header {
      background-color: #4f46e5;
      padding: 30px 40px;
      text-align: center;
    }
    .header h1 {
      color: #ffffff;
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      letter-spacing: -0.025em;
    }
    .content {
      padding: 40px;
    }
    .content p {
      margin: 0 0 20px;
      line-height: 1.6;
      font-size: 16px;
      color: #4b5563;
    }
    .button-container {
      margin: 35px 0;
      text-align: center;
    }
    .button {
      background-color: #4f46e5;
      color: #ffffff !important;
      padding: 14px 32px;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 500;
      font-size: 16px;
      display: inline-block;
      transition: background-color 0.2s ease;
    }
    .button:hover {
      background-color: #4338ca;
    }
    .footer {
      background-color: #f9fafb;
      padding: 24px 40px;
      text-align: center;
      border-top: 1px solid #e5e7eb;
    }
    .footer p {
      margin: 0 0 10px;
      font-size: 14px;
      color: #6b7280;
    }
    .link-fallback {
      font-size: 14px;
      color: #6b7280;
      word-break: break-all;
      margin-top: 30px;
      padding: 16px;
      background-color: #f3f4f6;
      border-radius: 8px;
    }
    .link-fallback a {
      color: #4f46e5;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>CloudVault</h1>
    </div>
    <div class="content">
      <p>Hello,</p>
      <p>We received a request to reset your password for your CloudVault account. If you didn't make this request, you can safely ignore this email.</p>
      <p>Click the button below to choose a new password:</p>
      
      <div class="button-container">
        <a href="${resetLink}" class="button">Reset Password</a>
      </div>
      
      <p>This link will expire in 15 minutes for your security.</p>
      
      <div class="link-fallback">
        <p style="margin-bottom: 8px;">If the button doesn't work, copy and paste this link into your web browser:</p>
        <a href="${resetLink}">${resetLink}</a>
      </div>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} CloudVault. All rights reserved.</p>
      <p>If you have any questions, please contact our support team.</p>
    </div>
  </div>
</body>
</html>
  `;
};
