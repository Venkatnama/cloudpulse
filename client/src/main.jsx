import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import App from "./App.jsx";

import "./index.css";
import "./App.css";
import "./styles/layout.css";
import "./styles/dashboard.css";
import "./styles/incidents.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,

          style: {
            background: "#111B2E",
            color: "#F8FAFC",
            border: "1px solid #233149",
            borderRadius: "12px",
            fontSize: "14px",
            padding: "14px 18px",
          },

          success: {
            iconTheme: {
              primary: "#10B981",
              secondary: "#111B2E",
            },
          },

          error: {
            iconTheme: {
              primary: "#EF4444",
              secondary: "#111B2E",
            },
          },
        }}
      />
    </BrowserRouter>
  </StrictMode>,
);
