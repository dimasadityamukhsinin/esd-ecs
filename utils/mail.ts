import nodemailer from "nodemailer"

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
})

export const sendMail = (to: string, subject: string, text: string) =>
  transporter.sendMail({
    from: `"ESD in ECS" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    text,
  })
