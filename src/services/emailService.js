// import nodemailer from 'nodemailer';

// // Configure your email service (example for Gmail)
// const transporter = nodemailer.createTransport({
//   service: 'gmail',
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASSWORD
//   }
// });

// export const sendVerificationEmail = async (email, token) => {
//   const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${token}`;
  
//   await transporter.sendMail({
//     from: `"Incident System" <${process.env.EMAIL_USER}>`,
//     to: email,
//     subject: 'Verify Your Email',
//     html: `
//       <p>Please click the link below to verify your email:</p>
//       <a href="${verificationUrl}">Verify Email</a>
//       <p>Link expires in 24 hours.</p>
//     `
//   });
// };

// export const sendApprovalNotification = async (userId) => {
//   // Implementation for notifying admins
//   console.log(`Approval requested for user ${userId}`);
//   // Add actual email sending logic for admins here
// };














// import nodemailer from 'nodemailer';
// import { config } from '../config.js'; // Create this config file

// // Email configuration
// const transporter = nodemailer.createTransport({
//   host: config.email.host,
//   port: config.email.port,
//   secure: config.email.secure, // true for 465, false for other ports
//   auth: {
//     user: config.email.user,
//     pass: config.email.pass
//   }
// });

// export const sendVerificationEmail = async (toEmail, verificationToken) => {
//   const verificationUrl = `${config.frontendUrl}/verify-email/${verificationToken}`;
  
//   try {
//     await transporter.sendMail({
//       from: `"Incident System" <${config.email.from}>`,
//       to: toEmail,
//       subject: 'Verify Your Email Address',
//       html: `
//         <h2>Email Verification</h2>
//         <p>Please click the button below to verify your email:</p>
//         <a href="${verificationUrl}" 
//            style="display: inline-block; padding: 10px 20px; background: #2563eb; color: white; text-decoration: none;">
//           Verify Email
//         </a>
//         <p>Or copy this link: ${verificationUrl}</p>
//         <p><small>This link expires in 24 hours.</small></p>
//       `
//     });
//   } catch (error) {
//     console.error('Email sending failed:', error);
//     throw new Error('Failed to send verification email');
//   }
// };

// export const sendApprovalNotification = async (adminEmail, newUserEmail) => {
//   try {
//     await transporter.sendMail({
//       from: `"Incident System" <${config.email.from}>`,
//       to: adminEmail,
//       subject: 'New User Approval Request',
//       html: `
//         <p>A new authority user (${newUserEmail}) requires approval.</p>
//         <p>Please review in the admin dashboard.</p>
//       `
//     });
//   } catch (error) {
//     console.error('Approval notification failed:', error);
//   }
// };


import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: false, //true for 465, false for 587
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  }
});

export const sendIncidentAssignmentEmail = async ({ to, full_name, incident }) => {
  const incidentLink = `${process.env.FRONTEND_URL}/login-authority`;

  const mailOptions = {
    from: process.env.FROM_EMAIL,
    to,
    subject: 'New Incident Assigned',
    html: `
      <p>Hello ${full_name},</p>
      <p>You have been assigned to a new incident.</p>
      <p><strong>Description:</strong> ${incident.description}</p>
      <p><strong>Severity:</strong> ${incident.severity}</p>
      <p><a href="${incidentLink}">Login to view the incident</a></p>
      <p>Regards,<br/>Incident Management System</p>
    `
  };

  await transporter.sendMail(mailOptions);
};
