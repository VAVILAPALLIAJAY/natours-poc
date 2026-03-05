const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

exports.sendEmail = async ({ to, subject, text, html }) => {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'Natours <no-reply@natours.io>',
    to,
    subject,
    text,
    html,
  });
};

exports.sendWelcomeEmail = async (user) => {
  const text = `Welcome to Natours, ${user.name}! You are all set.`;
  const html = `<p>Welcome to Natours, <strong>${user.name}</strong>! You are all set.</p>`;
  await exports.sendEmail({
    to: user.email,
    subject: 'Welcome to Natours',
    text,
    html,
  });
};
