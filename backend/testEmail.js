
import { Resend } from "resend";
import dotenv from "dotenv";

dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

const testEmail = async () => {
  try {
    const { data, error } = await resend.emails.send({
      from: "Todo App <onboarding@resend.dev>",
      to: ["reejaj143@gmail.com"],
      subject: "Todo App - Test Email",
      html: `
        <h2>Email notification working!</h2>
        <p>Your Todo application can now send emails.</p>
      `,
    });

    if (error) {
      console.error("Email failed:", error);
      return;
    }

    console.log("Email sent successfully:", data);
  } catch (error) {
    console.error("Error:", error);
  }
};

testEmail();
