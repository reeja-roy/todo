import { useState } from "react";

const TodoItem = ({ todo, onEdit, onDelete, onToggle }) => {
  const [busy, setBusy] = useState(false);

  const handleAction = async (action) => {
    if (busy) return;
    try {
      setBusy(true);
      await action();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`bg-white rounded-xl border border-gray-200 p-5 shadow-sm mb-4 ${
        todo.completed
          ? "border-l-4 border-l-green-500"
          : "border-l-4 border-l-orange-400"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3
            className={`text-lg font-semibold ${
              todo.completed ? "text-gray-400 line-through" : "text-gray-800"
            }`}
          >
            {todo.title}
          </h3>

          <p className="text-sm text-gray-500 mt-2">
            {todo.description || "No description"}
          </p>

          <p className="text-sm text-gray-500 mt-3">
            Due Date:{" "}
            {new Date(todo.dueDate).toLocaleDateString(undefined, {
              timeZone: "UTC",
            })}
          </p>

          <span
            className={`inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold ${
              todo.completed
                ? "bg-green-100 text-green-700"
                : "bg-orange-100 text-orange-700"
            }`}
          >
            {todo.completed ? "Completed" : "Pending"}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => handleAction(() => onToggle(todo))}
            className="px-3 py-2 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 text-sm font-medium"
          >
            {todo.completed ? "Undo" : "Complete"}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => onEdit(todo)}
            className="px-3 py-2 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 text-sm font-medium"
          >
            Edit
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => handleAction(() => onDelete(todo._id))}
            className="px-3 py-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 text-sm font-medium"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default TodoItem;
