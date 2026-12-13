import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import MainLayout from "./layouts/MainLayout";

import Dashboard from "./pages/Dashboard";
import Services from "./pages/Service";
import Monitoring from "./pages/monitoring";
import Incidents from "./pages/incidents";
import Analytics from "./pages/analytics";
import Settings from "./pages/Settings";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route
          path="/dashboard"
          element={<MainLayout><Dashboard /></MainLayout>}
        />

        <Route
          path="/services"
          element={<MainLayout><Services /></MainLayout>}
        />

        <Route
          path="/monitoring"
          element={<MainLayout><Monitoring /></MainLayout>}
        />

        <Route
          path="/incidents"
          element={<MainLayout><Incidents /></MainLayout>}
        />

        <Route
          path="/analytics"
          element={<MainLayout><Analytics /></MainLayout>}
        />

        <Route
          path="/settings"
          element={<MainLayout><Settings /></MainLayout>}
        />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
