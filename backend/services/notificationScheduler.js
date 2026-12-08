import cron from "node-cron";
import Todo from "../model/Todo.js";
import User from "../model/User.js";
import sendEmail from "../utilities/sendEmail.js"; 

const startNotificationScheduler = () => {
  cron.schedule("* * * * *", async () => {
    try {
      const now = new Date();
      const todos = await Todo.find({
        dueDate: { $lte: now },
        completed: false,
        notificationSent: false,
      });

      for (const todo of todos) {
        const user = await User.findById(todo.userId);

        if (!user) continue;

        await sendEmail({
          to: user.email,
          title: todo.title,
          description: todo.description,
          dueDate: todo.dueDate,
          type: "due",
        });

        todo.notificationSent = true;
        await todo.save();

        console.log(`Notification sent: ${todo.title}`);
      }
    } catch (error) {
      console.error("Notification scheduler error:", error);
    }
  });

  console.log("Todo notification scheduler started");
};

export default startNotificationScheduler;
