
import { Resend } from "resend";

// Initialize Resend once
if (!process.env.RESEND_API_KEY) {
  throw new Error("RESEND_API_KEY is missing");
}

const resend = new Resend(process.env.RESEND_API_KEY);

// Escape HTML to prevent HTML injection
const escapeHtml = (value = "") => {
  const entities = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  return String(value).replace(/[&<>"']/g, (char) => entities[char]);
};

const sendEmail = async ({ to, title, description, dueDate }) => {
  if (!to || !title || !dueDate) {
    throw new Error("Recipient, title and due date are required");
  }

  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(
    description || "No description provided"
  );
  const safeDueDate = escapeHtml(dueDate);

  const { data, error } = await resend.emails.send({
    from: process.env.EMAIL_FROM,
    to: [to],

    subject: `New Todo Created: ${title}`,

    // Plain-text version
    text: `
Your Todo has been successfully created!

Title: ${title}
Description: ${description || "No description provided"}
Due Date: ${dueDate}

Good luck completing your task!
    `,

    // HTML version
    html: `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 600px;
        margin: auto;
        padding: 25px;
        color: #333;
      ">
        <h2>New Todo Created!</h2>

        <p>Your Todo has been successfully added.</p>

        <div style="
          background: #f4f4f4;
          padding: 20px;
          border-radius: 8px;
        ">
          <h3>${safeTitle}</h3>

          <p>
            <strong>Description:</strong>
            ${safeDescription}
          </p>

          <p>
            <strong>Due Date:</strong>
            ${safeDueDate}
          </p>
        </div>

        <p>Good luck completing your task!</p>

        <p style="font-size: 12px; color: #888;">
          This is an automated notification from Todo App.
        </p>
      </div>
    `,
  });

  if (error) {
    console.error("Resend API error:", error);
    throw new Error(error.message);
  }

  console.log("Email accepted by Resend:", {
    id: data.id,
    recipient: to,
  });

  return data;
};

export default sendEmail;
