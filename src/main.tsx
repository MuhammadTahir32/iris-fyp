import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { watchForNewDeploy } from "./lib/fresh";
import "./index.css";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// The production build ships prerendered HTML (scripts/prerender.mjs): attach to it instead of re-rendering.
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);

watchForNewDeploy();
