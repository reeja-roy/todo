
import { Resend } from "resend";

if (!process.env.RESEND_API_KEY) {
  throw new Error("RESEND_API_KEY is missing");
}

const resend = new Resend(process.env.RESEND_API_KEY);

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

// Existing Todo email function
const sendEmail = async ({
  to,
  title,
  description,
  dueDate,
  type = "created",
}) => {
  if (!to || !title || !dueDate) {
    throw new Error("Recipient, title and due date are required");
  }

  const isDueReminder = type === "due";

  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(
    description || "No description provided"
  );

  const safeDueDate = escapeHtml(
    new Date(dueDate).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    })
  );

  const subject = isDueReminder
    ? `Todo Due Reminder: ${title}`
    : `New Todo Created: ${title}`;

  const heading = isDueReminder
    ? "Your Todo Is Due!"
    : "New Todo Created!";

  const message = isDueReminder
    ? "Your todo has reached its due date. Please complete it as soon as possible."
    : "Your todo has been successfully added.";

  const { data, error } = await resend.emails.send({
    from: process.env.EMAIL_FROM,
    to: [to],
    subject,

    text: `
${heading}

${message}

Title: ${title}
Description: ${description || "No description provided"}
Due Date: ${dueDate}
    `,

    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; color: #333;">
        <h2>${heading}</h2>
        <p>${message}</p>

        <div style="background: #f4f4f4; padding: 20px; border-radius: 8px;">
          <h3>${safeTitle}</h3>
          <p><strong>Description:</strong> ${safeDescription}</p>
          <p><strong>Due Date:</strong> ${safeDueDate}</p>
        </div>

        <p style="font-size: 12px; color: #888;">
          Automated notification from Todo App.
        </p>
      </div>
    `,
  });

  if (error) {
    console.error("Resend API error:", error);
    throw new Error(error.message);
  }

  return data;
};

// NEW: Password reset email function
export const sendPasswordResetEmail = async ({
  to,
  resetToken,
}) => {
  if (!to || !resetToken) {
    throw new Error("Recipient and reset token are required");
  }
const frontendUrl = process.env.CLIENT_URL?.split(",")[0]?.trim();

if (!frontendUrl) {
  throw new Error("CLIENT_URL is missing");
}

const resetLink = `${frontendUrl.replace(/\/$/, "")}/reset-password/${encodeURIComponent(resetToken)}`;

  const safeLink = escapeHtml(resetLink);

  const { data, error } = await resend.emails.send({
    from: process.env.EMAIL_FROM,
    to: [to],
    subject: "Todo App - Reset Your Password",

    text: `
You requested a password reset.

Click the following link to create a new password:

${resetLink}

This link expires in 15 minutes.

If you did not request this, please ignore this email.
    `,

    html: `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 600px;
        margin: auto;
        padding: 25px;
        color: #333;
      ">
        <h2>Reset Your Password</h2>

        <p>
          We received a request to reset your Todo App password.
        </p>

        <p>
          Click the button below to create a new password.
        </p>

        <div style="text-align: center; margin: 30px 0;">
          <a
            href="${safeLink}"
            style="
              background: #2563eb;
              color: white;
              padding: 14px 25px;
              text-decoration: none;
              border-radius: 6px;
              display: inline-block;
            "
          >
            Reset Password
          </a>
        </div>

        <p>
          This link expires in <strong>15 minutes</strong>.
        </p>

        <p>
          If you did not request a password reset,
          you can safely ignore this email.
        </p>

        <p style="font-size: 12px; color: #888;">
          Automated email from Todo App.
        </p>
      </div>
    `,
  });

  if (error) {
    console.error("Password reset email error:", error);
    throw new Error(error.message);
  }

  console.log("Password reset email accepted:", {
    id: data.id,
    recipient: to,
  });

  return data;
};

export default sendEmail;
