const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const sendStaffInviteEmail = async ({ toEmail, staffName, tempPassword, role, staffId }) => {
    const staffAppUrl = process.env.STAFF_APP_URL || 'http://localhost:3001';

    const mailOptions = {
        from: `"Humblx Housekeeping" <${process.env.EMAIL_USER}>`,
        to: toEmail,
        subject: '🏥 Welcome to Humblx Staff App — Your Login Details',
        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Welcome to Humblx</title>
        </head>
        <body style="margin:0;padding:0;font-family:'Segoe UI',Arial,sans-serif;background:#f8fafc;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 0;">
                <tr>
                    <td align="center">
                        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
                            
                            <!-- Header -->
                            <tr>
                                <td style="background:#0f172a;padding:32px 40px;text-align:center;">
                                    <div style="display:inline-block;background:#ef4444;width:40px;height:40px;border-radius:10px;line-height:40px;text-align:center;margin-bottom:12px;">
                                        <span style="color:white;font-weight:900;font-size:20px;">H</span>
                                    </div>
                                    <h1 style="color:#ffffff;margin:8px 0 4px;font-size:24px;font-weight:900;letter-spacing:-0.5px;">
                                        Humbl<span style="color:#ef4444;">x</span> <span style="color:#60a5fa;">Housekeeping</span>
                                    </h1>
                                    <p style="color:#64748b;margin:0;font-size:13px;">Staff Operations Platform</p>
                                </td>
                            </tr>

                            <!-- Body -->
                            <tr>
                                <td style="padding:40px;">
                                    <p style="font-size:16px;color:#64748b;margin:0 0 8px;">Hello,</p>
                                    <h2 style="font-size:28px;font-weight:900;color:#0f172a;margin:0 0 16px;letter-spacing:-0.5px;">Welcome, ${staffName}! 👋</h2>
                                    <p style="font-size:15px;color:#475569;line-height:1.6;margin:0 0 32px;">
                                        You've been added to the <strong>Humblx Staff App</strong> as a <strong style="color:#0f172a;">${role}</strong>. 
                                        Your account has been created — here are your login details:
                                    </p>

                                    <!-- Credentials Box -->
                                    <div style="background:#f1f5f9;border-radius:16px;padding:24px;margin:0 0 32px;border:1px solid #e2e8f0;">
                                        <p style="margin:0 0 4px;font-size:10px;font-weight:800;color:#94a3b8;text-transform:uppercase;letter-spacing:2px;">Your Credentials</p>
                                        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;">
                                            <tr>
                                                <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;">
                                                    <span style="font-size:12px;color:#64748b;font-weight:700;text-transform:uppercase;letter-spacing:1px;">Staff ID</span><br>
                                                    <span style="font-size:16px;color:#0f172a;font-weight:700;font-family:monospace;">${staffId}</span>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;">
                                                    <span style="font-size:12px;color:#64748b;font-weight:700;text-transform:uppercase;letter-spacing:1px;">Email</span><br>
                                                    <span style="font-size:16px;color:#0f172a;font-weight:700;font-family:monospace;">${toEmail}</span>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="padding:10px 0;">
                                                    <span style="font-size:12px;color:#64748b;font-weight:700;text-transform:uppercase;letter-spacing:1px;">Temporary Password</span><br>
                                                    <span style="font-size:20px;color:#ef4444;font-weight:900;font-family:monospace;letter-spacing:2px;">${tempPassword}</span>
                                                </td>
                                            </tr>
                                        </table>
                                    </div>

                                    <!-- Warning -->
                                    <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:16px;margin:0 0 32px;">
                                        <p style="margin:0;font-size:14px;color:#c2410c;">
                                            ⚠️ <strong>Please change your password</strong> after your first login for security.
                                        </p>
                                    </div>

                                    <p style="font-size:14px;color:#64748b;text-align:center;margin:0;">
                                        If you have any issues, contact your Housekeeping Admin.
                                    </p>
                                </td>
                            </tr>

                            <!-- Footer -->
                            <tr>
                                <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:24px 40px;text-align:center;">
                                    <p style="margin:0;font-size:12px;color:#94a3b8;">© 2025 Humblx Housekeeping. All rights reserved.</p>
                                </td>
                            </tr>

                        </table>
                    </td>
                </tr>
            </table>
        </body>
        </html>
        `,
    };

    return transporter.sendMail(mailOptions);
};

const sendOTPEmail = async (toEmail, otp) => {
    const mailOptions = {
        from: `"Humblx Support" <${process.env.EMAIL_USER}>`,
        to: toEmail,
        subject: '🔒 Your Humblx Verification Code',
        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin:0;padding:20px;font-family:'Segoe UI',Arial,sans-serif;background:#f8fafc;color:#1e293b;">
            <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:24px;padding:40px;box-shadow:0 4px 20px rgba(0,0,0,0.05);border:1px solid #e2e8f0;">
                <div style="text-align:center;margin-bottom:32px;">
                    <div style="display:inline-block;background:#10b981;width:48px;height:48px;border-radius:14px;line-height:48px;color:white;font-weight:900;font-size:24px;margin-bottom:16px;">H</div>
                    <h1 style="font-size:20px;font-weight:900;color:#0f172a;letter-spacing:-0.5px;margin:0;">Verify Your Email</h1>
                    <p style="color:#64748b;font-size:14px;margin:8px 0 0;">Use the code below to complete your registration.</p>
                </div>

                <div style="background:#f1f5f9;border-radius:20px;padding:32px;text-align:center;border:1px solid #e2e8f0;">
                    <span style="font-size:10px;font-weight:800;color:#94a3b8;text-transform:uppercase;letter-spacing:3px;">Your 6-Digit Code</span>
                    <div style="font-size:48px;font-weight:900;color:#10b981;letter-spacing:8px;margin:16px 0;font-family:monospace;">${otp}</div>
                    <p style="color:#64748b;font-size:12px;margin:0;">Valid for 10 minutes only.</p>
                </div>

                <div style="margin-top:32px;padding-top:24px;border-top:1px solid #f1f5f9;text-align:center;">
                    <p style="font-size:12px;color:#94a3b8;line-height:1.6;margin:0;">
                        If you didn't request this code, you can safely ignore this email. Someone may have entered your email address by mistake.
                    </p>
                </div>
            </div>
            <div style="text-align:center;margin-top:24px;">
                <p style="font-size:11px;color:#cbd5e1;">© 2026 Humblx Suite. All rights reserved.</p>
            </div>
        </body>
        </html>
        `,
    };

    return transporter.sendMail(mailOptions);
};

module.exports = { sendStaffInviteEmail, sendOTPEmail };
