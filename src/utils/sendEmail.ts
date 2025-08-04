import * as nodemailer from "nodemailer"
import {generateOtpEmail} from "../emailTemplates/otpTemplates"



const EMAIL = process.env.EMAIL;
const EMAIL_APP_PASSWORD = process.env.EMAIL_APP_PASSWORD;

if (!EMAIL) {
  throw new Error('ADMIN_EMAIL environment variable is not defined');
}

export const nodemailerOtp = async (toemailaddress, otp, expires) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      host: "smtp.gmail.com",
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: EMAIL,
        pass: EMAIL_APP_PASSWORD,
      },
    });

    const info = await transporter.sendMail({
      from: { name: "Admin", address: EMAIL },
      to: toemailaddress,
      subject: "OTP Verification",
      html: generateOtpEmail("user", otp, expires), // HTML body
    });
  } catch (e) {
    console.log(e);
    throw e;
  }
};
