import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/authContext";
import TodoForm from "../components/TodoForm";
import TodoItem from "../components/TodoItem";

const TodoList = () => {
  const { user, logout } = useAuth();

  const [todos, setTodos] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadTodos = async () => {
      try {
        const response = await api.get("/todos");
        if (!ignore) {
          setError("");
          setTodos(response.data.todos);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.response?.data?.message || "Failed to fetch todos");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadTodos();

    return () => {
      ignore = true;
    };
  }, []);

  const handleSubmit = async (todoData) => {
    try {
      if (editingTodo) {
        const response = await api.put(
          `/todos/${editingTodo._id}`,
          todoData
        );

        setTodos((prev) =>
          prev.map((todo) =>
            todo._id === editingTodo._id ? response.data.todo : todo
          )
        );
      } else {
        const response = await api.post("/todos", todoData);
        setTodos((prev) => [...prev, response.data.todo]);
      }

      setShowForm(false);
      setEditingTodo(null);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save todo");
      throw err;
    }
  };

  const handleEdit = (todo) => {
    setEditingTodo(todo);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this todo?")) {
      return;
    }

    try {
      await api.delete(`/todos/${id}`);
      setTodos((prev) => prev.filter((todo) => todo._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete todo");
    }
  };

  const handleToggle = async (todo) => {
    try {
      const response = await api.put(`/todos/${todo._id}`, {
        completed: !todo.completed,
      });

      setTodos((prev) =>
        prev.map((item) =>
          item._id === todo._id ? response.data.todo : item
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingTodo(null);
  };

  const pendingTodos = todos.filter((todo) => !todo.completed);
  const completedTodos = todos.filter((todo) => todo.completed);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-5 py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
              My Todos
            </h1>
            <p className="text-gray-500 mt-1">
              {user?.name
                ? `Welcome, ${user.name}`
                : "Manage your daily tasks"}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setEditingTodo(null);
                setShowForm(true);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-semibold"
            >
              + Add Todo
            </button>

            <button
              onClick={logout}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-5 py-3 rounded-lg font-semibold"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-8">
        {showForm && (
          <div className="mb-8">
            <TodoForm
              key={editingTodo?._id || "new"}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              editingTodo={editingTodo}
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-gray-500 text-sm">Total Todos</p>
            <h2 className="text-3xl font-bold text-blue-600 mt-2">
              {todos.length}
            </h2>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-gray-500 text-sm">Pending</p>
            <h2 className="text-3xl font-bold text-orange-500 mt-2">
              {pendingTodos.length}
            </h2>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-gray-500 text-sm">Completed</p>
            <h2 className="text-3xl font-bold text-green-600 mt-2">
              {completedTodos.length}
            </h2>
          </div>
        </div>

        {loading ? (
          <p className="text-center text-gray-500 py-12">Loading todos...</p>
        ) : error ? (
          <p className="bg-red-100 text-red-700 p-4 rounded-lg">{error}</p>
        ) : todos.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm">
            <h2 className="text-xl font-bold text-gray-800">No todos yet!</h2>
            <p className="text-gray-500 mt-2">
              Click Add Todo to create your first task.
            </p>
          </div>
        ) : (
          <>
            <section className="mb-10">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Pending Tasks ({pendingTodos.length})
              </h2>

              {pendingTodos.length === 0 ? (
                <p className="text-gray-500">No pending tasks.</p>
              ) : (
                pendingTodos.map((todo) => (
                  <TodoItem
                    key={todo._id}
                    todo={todo}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onToggle={handleToggle}
                  />
                ))
              )}
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Completed Tasks ({completedTodos.length})
              </h2>

              {completedTodos.length === 0 ? (
                <p className="text-gray-500">No completed tasks.</p>
              ) : (
                completedTodos.map((todo) => (
                  <TodoItem
                    key={todo._id}
                    todo={todo}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onToggle={handleToggle}
                  />
                ))
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default TodoList;
