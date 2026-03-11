import React, { useMemo, useState } from "react";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import SmartShelfManagement from "./pages/SmartShelfManagement";
import WarehouseLayout from "./pages/WarehouseLayout";

const COMPANIES = [
  { id: "default-company", name: "Varsayılan Şirket" },
  { id: "abc-lojistik", name: "ABC Lojistik" },
  { id: "xyz-depo", name: "XYZ Depo A.Ş." },
];

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [companyId, setCompanyId] = useState(COMPANIES[0].id);

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? "dark" : "light",
          primary: { main: "#1976d2" },
          secondary: { main: "#9c27b0" },
        },
        typography: {
          fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
        },
      }),
    [darkMode]
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Layout
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
          companyId={companyId}
          companies={COMPANIES}
          onCompanyChange={setCompanyId}
        >
          <Routes>
            <Route path="/" element={<Dashboard companyId={companyId} />} />
            <Route path="/shelves" element={<SmartShelfManagement companyId={companyId} />} />
            <Route path="/layout" element={<WarehouseLayout companyId={companyId} />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
