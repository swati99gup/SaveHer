import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "leaflet/dist/leaflet.css";

import App from "./App";
import "./index.css";

import { ThemeProvider }
from "./context/ThemeContext";
import { SharingProvider } from "./context/SharingContext";

ReactDOM.createRoot(
  document.getElementById("root")
).render(

  <BrowserRouter>

    <ThemeProvider>
      <SharingProvider>
        <App />
      </SharingProvider>
    </ThemeProvider>

  </BrowserRouter>

);