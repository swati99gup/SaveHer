import { Routes, Route } from "react-router-dom";
import AIChat from "./pages/AIChat";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import TrackSOS from "./pages/TrackSOS";
import Dashboard from "./pages/Dashboard";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {

  return (

    <Routes>

      <Route
        path="/"
        element={<Login />}
      />

      <Route
        path="/signup"
        element={<Signup />}
      />

      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />
<Route

  path="/ai"

  element={
    <ProtectedRoute>
      <AIChat />
    </ProtectedRoute>
  }
/>
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/track/:id"
        element={
          <ProtectedRoute>
            <TrackSOS />
          </ProtectedRoute>
        }
      />

    </Routes>
  );
}

export default App;