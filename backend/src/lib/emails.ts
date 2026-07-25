import { config } from "../config";

function getPasswordResetHtml(token: string): string {
  const resetUrl = `${config.frontendUrl}/auth/reset-password?token=${token}`;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background-color:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f5f5f5;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="480" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#10b981,#4f46e5);padding:32px;text-align:center;">
              <div style="width:48px;height:48px;background-color:rgba(255,255,255,0.2);border-radius:12px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px;">
                <span style="color:#ffffff;font-size:24px;font-weight:bold;">M</span>
              </div>
              <h1 style="color:#ffffff;font-size:20px;font-weight:600;margin:0;">Reset your password</h1>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 16px;">Hi there,</p>
              <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 16px;">
                We received a request to reset the password for your Mentora account. 
                Click the button below to set a new password.
              </p>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:8px 0 24px;">
                    <a href="${resetUrl}" style="display:inline-block;background:linear-gradient(135deg,#10b981,#059669);color:#ffffff;font-size:15px;font-weight:500;text-decoration:none;padding:12px 32px;border-radius:10px;">
                      Reset Password
                    </a>
                  </td>
                </tr>
              </table>
              <p style="color:#6b7280;font-size:13px;line-height:1.5;margin:0 0 8px;">
                Or copy and paste this link into your browser:
              </p>
              <p style="color:#6b7280;font-size:12px;line-height:1.4;margin:0 0 16px;word-break:break-all;">
                ${resetUrl}
              </p>
              <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />
              <p style="color:#9ca3af;font-size:12px;line-height:1.5;margin:0;">
                This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color:#f9fafb;padding:16px 32px;text-align:center;">
              <p style="color:#9ca3af;font-size:11px;margin:0;">
                &copy; ${new Date().getFullYear()} Mentora. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export const emailTemplates = {
  passwordReset: {
    subject: "Reset your Mentora password",
    html: getPasswordResetHtml,
  },
};
