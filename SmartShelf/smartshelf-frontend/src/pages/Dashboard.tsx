import React, { useCallback, useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  LinearProgress,
  Chip,
  Alert,
} from "@mui/material";
import {
  Inventory as InventoryIcon,
  CheckCircle as ActiveIcon,
  BarChart as ChartIcon,
  Warning as WarningIcon,
} from "@mui/icons-material";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { warehouseShelfService } from "../services/warehouseShelfService";
import {
  ShelfSummary,
  WarehouseShelf,
  ZoneDistribution,
  getZoneTypeLabel,
} from "../types/warehouseShelf";

const ZONE_COLORS: Record<string, string> = {
  COLD_STORAGE: "#2196f3",
  DRY_STORAGE: "#ff9800",
  SHELF: "#4caf50",
  DISPLAY: "#9c27b0",
};

const Dashboard: React.FC<{ companyId: string }> = ({ companyId }) => {
  const [summary, setSummary] = useState<ShelfSummary>({
    totalCount: 0,
    activeCount: 0,
    averageOccupancyRate: 0,
  });
  const [zoneDist, setZoneDist] = useState<ZoneDistribution[]>([]);
  const [allShelves, setAllShelves] = useState<WarehouseShelf[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [summaryRes, zoneRes, shelvesRes] = await Promise.all([
        warehouseShelfService.getSummary(companyId),
        warehouseShelfService.getZoneDistribution(companyId),
        warehouseShelfService.getAllActive(companyId),
      ]);
      setSummary(summaryRes.data);
      setZoneDist(zoneRes.data);
      setAllShelves(shelvesRes.data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const criticalShelves = allShelves.filter(
    (s) => s.capacity > 0 && (s.currentOccupancy / s.capacity) * 100 >= 85
  );

  const occupancyData = allShelves
    .filter((s) => s.capacity > 0)
    .slice(0, 15)
    .map((s) => ({
      name: s.shelfCode,
      doluluk: Math.round((s.currentOccupancy / s.capacity) * 100),
      kapasite: Number(s.capacity),
      mevcut: Number(s.currentOccupancy),
    }));

  const pieData = zoneDist.map((z) => ({
    name: getZoneTypeLabel(z.zoneType),
    value: z.count,
    color: ZONE_COLORS[z.zoneType] || "#757575",
  }));

  const corridorData = allShelves.reduce<Record<string, { assigned: number; unassigned: number }>>((acc, s) => {
    if (s.corridorCode) {
      if (!acc[s.corridorCode]) acc[s.corridorCode] = { assigned: 0, unassigned: 0 };
      acc[s.corridorCode].assigned++;
    }
    return acc;
  }, {});
  const unassigned = allShelves.filter((s) => !s.corridorCode).length;

  if (loading) return <LinearProgress />;

  return (
    <Box>
      {/* KPI Kartları */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              bgcolor: "background.paper",
              borderLeft: 4,
              borderColor: "#667eea",
            }}
          >
            <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <InventoryIcon sx={{ fontSize: 48, color: "#667eea" }} />
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Toplam Raf
                </Typography>
                <Typography variant="h3" fontWeight="bold">
                  {summary.totalCount}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              bgcolor: "background.paper",
              borderLeft: 4,
              borderColor: "#43e97b",
            }}
          >
            <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <ActiveIcon sx={{ fontSize: 48, color: "#43e97b" }} />
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Aktif Raf
                </Typography>
                <Typography variant="h3" fontWeight="bold">
                  {summary.activeCount}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              bgcolor: "background.paper",
              borderLeft: 4,
              borderColor: "#fa709a",
            }}
          >
            <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <ChartIcon sx={{ fontSize: 48, color: "#fa709a" }} />
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Ort. Doluluk
                </Typography>
                <Typography variant="h3" fontWeight="bold">
                  %{summary.averageOccupancyRate}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              bgcolor: "background.paper",
              borderLeft: 4,
              borderColor: "#f5576c",
            }}
          >
            <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <WarningIcon sx={{ fontSize: 48, color: "#f5576c" }} />
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Kritik Raf
                </Typography>
                <Typography variant="h3" fontWeight="bold">
                  {criticalShelves.length}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Grafikler */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Bölge Dağılımı - Pie Chart */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Bölge Dağılımı
              </Typography>
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={110}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {pieData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: 300 }}>
                  <Typography color="text.secondary">Henüz veri yok</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Raf Doluluk Oranları - Bar Chart */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Raf Doluluk Oranları (%)
              </Typography>
              {occupancyData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={occupancyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" fontSize={11} angle={-30} textAnchor="end" height={60} />
                    <YAxis domain={[0, 100]} />
                    <Tooltip
                      formatter={(value: any, name: any) => [
                        name === "doluluk" ? `%${value}` : value,
                        name === "doluluk" ? "Doluluk" : String(name),
                      ] as any}
                    />
                    <Bar dataKey="doluluk" fill="#1976d2" radius={[4, 4, 0, 0]}>
                      {occupancyData.map((entry, idx) => (
                        <Cell
                          key={idx}
                          fill={
                            entry.doluluk >= 85
                              ? "#f44336"
                              : entry.doluluk >= 60
                              ? "#ff9800"
                              : "#4caf50"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: 300 }}>
                  <Typography color="text.secondary">Henüz veri yok</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Koridor Özet + Kritik Raflar */}
      <Grid container spacing={3}>
        {/* Koridor Özeti */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Koridor Özeti
              </Typography>
              {Object.keys(corridorData).length > 0 ? (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  {Object.entries(corridorData).map(([code, data]) => (
                    <Box
                      key={code}
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        p: 1.5,
                        borderRadius: 1,
                        backgroundColor: "action.hover",
                      }}
                    >
                      <Typography fontWeight="bold">{code} Koridoru</Typography>
                      <Chip
                        label={`${data.assigned} raf`}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                    </Box>
                  ))}
                  {unassigned > 0 && (
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        p: 1.5,
                        borderRadius: 1,
                        backgroundColor: "warning.light",
                        color: "warning.contrastText",
                      }}
                    >
                      <Typography fontWeight="bold">Atanmamış</Typography>
                      <Chip label={`${unassigned} raf`} size="small" color="warning" />
                    </Box>
                  )}
                </Box>
              ) : (
                <Typography color="text.secondary">
                  Henüz koridora atanmış raf yok. Depo Yerleşimi sayfasından rafları koridorlara atayabilirsiniz.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Kapasite Uyarıları */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Kapasite Uyarıları (%85+)
              </Typography>
              {criticalShelves.length > 0 ? (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  {criticalShelves.map((shelf) => {
                    const rate = Math.round(
                      (shelf.currentOccupancy / shelf.capacity) * 100
                    );
                    return (
                      <Alert
                        key={shelf.id}
                        severity={rate >= 95 ? "error" : "warning"}
                        sx={{ alignItems: "center" }}
                      >
                        <Box sx={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                          <Typography variant="body2" fontWeight="bold">
                            {shelf.shelfCode} - {shelf.shelfName}
                          </Typography>
                          <Typography variant="body2">
                            %{rate} dolu ({shelf.currentOccupancy}/{shelf.capacity})
                          </Typography>
                        </Box>
                      </Alert>
                    );
                  })}
                </Box>
              ) : (
                <Alert severity="success">
                  Tüm raflar güvenli doluluk seviyesinde.
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
