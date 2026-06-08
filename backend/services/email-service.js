// const nodemailer = require('nodemailer');

// const transporter = nodemailer.createTransport({
//     service: 'gmail',
//     auth: {
//         user: 'YOUR_EMAIL@gmail.com',
//         pass: 'ukyy vmsu tleb mwnf'
//     }
// });

// class EmailService {
//     async sendOtp(email, otp) {

//         await transporter.sendMail({
//             from: 'YOUR_EMAIL@gmail.com',
//             to: email,
//             subject: 'CodersHouse OTP Verification',
//             html: `
//                 <h2>Your OTP</h2>
//                 <p>Your OTP is: <b>${otp}</b></p>
//             `
//         });
//     }
// }

// module.exports = new EmailService();

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

class EmailService {

    async sendOtp(email, otp) {

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'CodersHouse OTP Verification',

            html: `
                <div style="font-family: Arial; padding:20px;">
                    <h2>CodersHouse Verification</h2>
                    <p>Your OTP is:</p>

                    <h1 style="color:#4f46e5;">
                        ${otp}
                    </h1>

                    <p>This OTP will expire soon.</p>
                </div>
            `
        });
    }
}

module.exports = new EmailService();