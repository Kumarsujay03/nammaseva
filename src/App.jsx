import React from "react";
import { IconContext } from "react-icons";
import AllRoutes from "./routes";
import { LanguageProvider } from "./i18n/LanguageContext";

const iconDefaults = { attr: { "aria-hidden": "true", focusable: "false" }, className: "icon" };

export default function App() {
  return (
    <LanguageProvider>
      <IconContext.Provider value={iconDefaults}>
        <AllRoutes />
      </IconContext.Provider>
    </LanguageProvider>
  );
}
