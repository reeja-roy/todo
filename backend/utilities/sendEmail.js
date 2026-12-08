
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

This is an automated notification from Todo App.
    `,

    html: `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 600px;
        margin: auto;
        padding: 25px;
        color: #333;
      ">
        <h2>${heading}</h2>

        <p>${message}</p>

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

  console.log("Email accepted by Resend:", {
    id: data.id,
    recipient: to,
    type,
  });

  return data;
};

export default sendEmail;
