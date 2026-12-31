
import AllRoutes from './routes';
import { LanguageProvider } from "./i18n/LanguageContext";

function App() {
  return (
    <div className="App">
      <LanguageProvider>
        <AllRoutes />
      </LanguageProvider>
    </div>
  );
}

export default App;
