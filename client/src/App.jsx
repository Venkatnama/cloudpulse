import { Routes, Route, Navigate } from "react-router-dom";

import Layout from "./components/layout/Layout";

import Dashboard from "./pages/Dashboard";
import Incidents from "./pages/Incidents";
import Analytics from "./pages/Analytics";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Dashboard */}

        <Route path="/" element={<Dashboard />} />

        {/* Incident Management */}

        <Route path="/incidents" element={<Incidents />} />

        {/* Advanced Analytics */}

        <Route path="/analytics" element={<Analytics />} />

        {/* Fallback route */}

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
