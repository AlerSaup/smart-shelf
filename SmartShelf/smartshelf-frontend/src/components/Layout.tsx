import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  AppBar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Divider,
  Tooltip,
  Select,
  MenuItem,
  FormControl,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  Inventory as InventoryIcon,
  Map as MapIcon,
  ChevronLeft as ChevronLeftIcon,
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
  Warehouse as WarehouseIcon,
  Business as BusinessIcon,
} from "@mui/icons-material";

const DRAWER_WIDTH = 240;
const DRAWER_COLLAPSED = 64;

interface LayoutProps {
  children: React.ReactNode;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  companyId: string;
  companies: { id: string; name: string }[];
  onCompanyChange: (id: string) => void;
}

const menuItems = [
  { label: "Analiz Paneli", icon: <DashboardIcon />, path: "/" },
  { label: "Raf Yönetimi", icon: <InventoryIcon />, path: "/shelves" },
  { label: "Depo Yerleşimi", icon: <MapIcon />, path: "/layout" },
];

const Layout: React.FC<LayoutProps> = ({ children, darkMode, onToggleDarkMode, companyId, companies, onCompanyChange }) => {
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const drawerWidth = open ? DRAWER_WIDTH : DRAWER_COLLAPSED;

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            transition: "width 0.2s ease-in-out",
            overflowX: "hidden",
            background: darkMode
              ? "linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)"
              : "linear-gradient(180deg, #1565c0 0%, #0d47a1 100%)",
            color: "#fff",
          },
        }}
      >
        {/* Logo / Başlık */}
        <Toolbar
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: open ? "space-between" : "center",
            px: open ? 2 : 0,
          }}
        >
          {open && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <WarehouseIcon />
              <Typography variant="h6" fontWeight="bold" noWrap>
                SmartShelf
              </Typography>
            </Box>
          )}
          <IconButton onClick={() => setOpen(!open)} sx={{ color: "#fff" }}>
            {open ? <ChevronLeftIcon /> : <MenuIcon />}
          </IconButton>
        </Toolbar>

        <Divider sx={{ borderColor: "rgba(255,255,255,0.15)" }} />

        {/* Şirket Seçici */}
        <Box sx={{ px: open ? 2 : 1, py: 1.5 }}>
          {open ? (
            <FormControl fullWidth size="small">
              <Select
                value={companyId}
                onChange={(e) => onCompanyChange(e.target.value)}
                sx={{
                  color: "#fff",
                  ".MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.3)" },
                  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.6)" },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#fff" },
                  ".MuiSvgIcon-root": { color: "#fff" },
                  fontSize: 13,
                }}
                renderValue={(val) => {
                  const c = companies.find((x) => x.id === val);
                  return c?.name || val;
                }}
              >
                {companies.map((c) => (
                  <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          ) : (
            <Tooltip title="Şirket Değiştir" placement="right" arrow>
              <IconButton
                onClick={() => {
                  const idx = companies.findIndex((c) => c.id === companyId);
                  const next = companies[(idx + 1) % companies.length];
                  onCompanyChange(next.id);
                }}
                sx={{ color: "#fff", width: "100%" }}
              >
                <BusinessIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>

        <Divider sx={{ borderColor: "rgba(255,255,255,0.15)" }} />

        {/* Menü */}
        <List sx={{ px: open ? 1 : 0, mt: 1 }}>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Tooltip
                key={item.path}
                title={open ? "" : item.label}
                placement="right"
                arrow
              >
                <ListItemButton
                  onClick={() => navigate(item.path)}
                  sx={{
                    borderRadius: open ? 2 : 0,
                    mb: 0.5,
                    minHeight: 48,
                    justifyContent: open ? "initial" : "center",
                    backgroundColor: isActive
                      ? "rgba(255,255,255,0.2)"
                      : "transparent",
                    "&:hover": {
                      backgroundColor: "rgba(255,255,255,0.12)",
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: "#fff",
                      minWidth: open ? 40 : "unset",
                      justifyContent: "center",
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  {open && (
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{ fontWeight: isActive ? "bold" : "normal" }}
                    />
                  )}
                </ListItemButton>
              </Tooltip>
            );
          })}
        </List>

        {/* Alt kısım - Dark mode toggle */}
        <Box sx={{ mt: "auto", p: 1 }}>
          <Divider sx={{ borderColor: "rgba(255,255,255,0.15)", mb: 1 }} />
          <Tooltip title={open ? "" : (darkMode ? "Aydınlık Mod" : "Karanlık Mod")} placement="right" arrow>
            <ListItemButton
              onClick={onToggleDarkMode}
              sx={{
                borderRadius: open ? 2 : 0,
                minHeight: 48,
                justifyContent: open ? "initial" : "center",
                "&:hover": { backgroundColor: "rgba(255,255,255,0.12)" },
              }}
            >
              <ListItemIcon
                sx={{ color: "#fff", minWidth: open ? 40 : "unset", justifyContent: "center" }}
              >
                {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
              </ListItemIcon>
              {open && (
                <ListItemText primary={darkMode ? "Aydınlık Mod" : "Karanlık Mod"} />
              )}
            </ListItemButton>
          </Tooltip>
        </Box>
      </Drawer>

      {/* Ana İçerik */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
        }}
      >
        {/* Üst bar */}
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            backgroundColor: darkMode ? "#1e1e1e" : "#fff",
            color: darkMode ? "#fff" : "#333",
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <Toolbar>
            <Typography variant="h6" fontWeight="bold" sx={{ flexGrow: 1 }}>
              {menuItems.find((m) => m.path === location.pathname)?.label || "SmartShelf"}
            </Typography>
          </Toolbar>
        </AppBar>

        {/* Sayfa İçeriği */}
        <Box sx={{ flexGrow: 1, p: 3 }}>{children}</Box>
      </Box>
    </Box>
  );
};

export default Layout;
