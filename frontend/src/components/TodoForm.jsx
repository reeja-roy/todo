
import { useState } from "react";

const TodoForm = ({ onSubmit, onCancel, editingTodo }) => {
  const [title, setTitle] = useState(editingTodo?.title || "");
  const [description, setDescription] = useState(editingTodo?.description || "");
  const [dueDate, setDueDate] = useState(
    editingTodo?.dueDate?.slice(0, 10) || ""
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !dueDate || saving) return;

    try {
      setSaving(true);

      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        dueDate,
      });
    } finally {
      setSaving(false);
    }
  };

  const inputStyle =
    "w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500";

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
      <h2 className="text-xl font-bold text-gray-800 mb-5">
        {editingTodo ? "Update Todo" : "Add New Todo"}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Todo Title
          </label>

          <input
            type="text"
            placeholder="Enter todo title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputStyle}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Description
          </label>

          <textarea
            placeholder="Enter todo description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputStyle}
            rows="4"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Due Date
          </label>

          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={inputStyle}
            required
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : editingTodo
                ? "Update Todo"
                : "Save Todo"}
          </button>

          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300"
          >
            Cancel
          </button>
        </div>

      </form>
    </div>
  );
};

export default TodoForm;
