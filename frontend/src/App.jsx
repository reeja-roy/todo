import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/authContext";

import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import TodoList from "./pages/TodoList";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate to={isAuthenticated ? "/todos" : "/login"} replace />
        }
      />

      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/todos" replace /> : <Login />}
      />

      <Route
        path="/register"
        element={
          isAuthenticated ? <Navigate to="/todos" replace /> : <Register />
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route path="/todos" element={<TodoList />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />

      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route path="/reset-password/:token" element={<ResetPassword />} />
    </Routes>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
