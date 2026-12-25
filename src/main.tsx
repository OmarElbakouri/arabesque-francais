import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./styles/brand.css";
import "./lib/install";
import { applyTheme } from "./lib/theme";
import { startAppUpdates } from "./lib/appUpdate";
import { startPlanRefresh } from "./lib/planRefresh";

startAppUpdates();
applyTheme();
startPlanRefresh();
createRoot(document.getElementById("root")!).render(<App />);
