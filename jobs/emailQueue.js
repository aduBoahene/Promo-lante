require('dotenv').config();

const Queue = require('bull');
const nodemailer = require('nodemailer');

const emailQueue = new Queue('emailQueue', {
    redis: { 
        host: process.env.REDIS_HOST, 
        port: process.env.REDIS_PORT,
        retryStrategy: (times) => Math.min(times * 50, 2000),
        maxRetriesPerRequest: null,
    },
});


// Updated sendEmail function to handle HTML
async function sendEmail({ to, subject, body, html }) {
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD,
        },
    });

    const mailOptions = {
        from: "boahenepatrick2@gmail.com",
        to,
        subject,
        text: body,    // Plain text version
        html: html     // HTML version
    };

    return transporter.sendMail(mailOptions);
}

// Updated process to handle HTML
emailQueue.process(async (job) => {
    try {
        const { to, subject, body, html } = job.data;  // Added html to destructuring
        console.log(`📧 Sending email to ${to}: ${subject}`);

        const response = await sendEmail({ to, subject, body, html });

        console.log('✅ Email sent successfully:', response);
        return response;
    } catch (error) {
        console.error('❌ Email sending failed, retrying...', error);
        throw new Error('Email sending failed');
    }
});

module.exports = emailQueue;