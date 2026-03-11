import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  FileDownload as ExportIcon,
  DeleteSweep as BulkDeleteIcon,
  Inventory2 as TotalIcon,
  Speed as OccupancyIcon,
  CheckCircle as ActiveIcon,
} from "@mui/icons-material";
import { saveAs } from "file-saver";
import { warehouseShelfService, corridorService } from "../services/warehouseShelfService";
import {
  CreateWarehouseShelfDto,
  UpdateWarehouseShelfDto,
  WarehouseShelf,
  ShelfSummary,
  ZONE_TYPES,
  getZoneTypeLabel,
} from "../types/warehouseShelf";

interface ShelfFormData {
  shelfCode: string;
  shelfName: string;
  zoneType: string;
  capacity: number;
  currentOccupancy: number;
  corridorCode: string;
  rackPosition: number | null;
  isActive: boolean;
}

const initialFormData: ShelfFormData = {
  shelfCode: "",
  shelfName: "",
  zoneType: "",
  capacity: 0,
  currentOccupancy: 0,
  corridorCode: "",
  rackPosition: null,
  isActive: true,
};

const SmartShelfManagement: React.FC<{ companyId: string }> = ({ companyId }) => {
  const [shelves, setShelves] = useState<WarehouseShelf[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [search, setSearch] = useState("");
  const [zoneTypeFilter, setZoneTypeFilter] = useState("");
  const [corridorFilter, setCorridorFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [corridorList, setCorridorList] = useState<string[]>([]);
  const [summary, setSummary] = useState<ShelfSummary>({ totalCount: 0, activeCount: 0, averageOccupancyRate: 0 });

  // Selected for bulk
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Modal states
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [editingShelf, setEditingShelf] = useState<WarehouseShelf | null>(null);
  const [deletingShelf, setDeletingShelf] = useState<WarehouseShelf | null>(null);
  const [formData, setFormData] = useState<ShelfFormData>(initialFormData);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  // Snackbar
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });

  const fetchShelves = useCallback(async () => {
    setLoading(true);
    try {
      const response = await warehouseShelfService.getByCompany(
        companyId,
        page + 1,
        pageSize,
        search || undefined,
        zoneTypeFilter || undefined,
        corridorFilter || undefined
      );
      setShelves(response.data);
      setTotalCount(response.totalCount);
    } catch {
      setSnackbar({ open: true, message: "Raflar yüklenirken hata oluştu.", severity: "error" });
    } finally {
      setLoading(false);
    }
  }, [companyId, page, pageSize, search, zoneTypeFilter, corridorFilter]);

  useEffect(() => {
    fetchShelves();
  }, [fetchShelves]);

  const fetchSummary = useCallback(async () => {
    try {
      const res = await warehouseShelfService.getSummary(companyId);
      setSummary(res.data);
    } catch {}
  }, [companyId]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const refreshData = useCallback(() => {
    fetchShelves();
    fetchSummary();
  }, [fetchShelves, fetchSummary]);

  useEffect(() => {
    corridorService.getByCompany(companyId).then((res) => {
      setCorridorList((res.data || []).map((c: any) => c.corridorCode || c));
    }).catch(() => {});
  }, [companyId]);

  // Bulk selection
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(shelves.map((s) => s.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(0);
  };

  const handleZoneTypeFilterChange = (value: string) => {
    setZoneTypeFilter(value);
    setPage(0);
  };

  const handleCorridorFilterChange = (value: string) => {
    setCorridorFilter(value);
    setPage(0);
  };

  const handlePageChange = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPageSize(parseInt(e.target.value, 10));
    setPage(0);
  };

  // Form handlers
  const openCreateModal = () => {
    setEditingShelf(null);
    setFormData(initialFormData);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditModal = (shelf: WarehouseShelf) => {
    setEditingShelf(shelf);
    setFormData({
      shelfCode: shelf.shelfCode,
      shelfName: shelf.shelfName,
      zoneType: shelf.zoneType,
      capacity: shelf.capacity,
      currentOccupancy: shelf.currentOccupancy,
      corridorCode: shelf.corridorCode || "",
      rackPosition: shelf.rackPosition,
      isActive: shelf.isActive,
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const openDeleteModal = (shelf: WarehouseShelf) => {
    setDeletingShelf(shelf);
    setDeleteOpen(true);
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.shelfCode.trim()) errors.shelfCode = "Raf kodu zorunludur.";
    if (!formData.shelfName.trim()) errors.shelfName = "Raf adı zorunludur.";
    if (!formData.zoneType) errors.zoneType = "Bölge tipi zorunludur.";
    if (formData.capacity < 0) errors.capacity = "Kapasite negatif olamaz.";
    if (formData.currentOccupancy < 0) errors.currentOccupancy = "Doluluk negatif olamaz.";
    if (formData.currentOccupancy > formData.capacity)
      errors.currentOccupancy = "Doluluk kapasiteden büyük olamaz.";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    setSaving(true);
    try {
      if (editingShelf) {
        const dto: UpdateWarehouseShelfDto = {
          Id: editingShelf.id,
          CompanyId: companyId,
          ShelfCode: formData.shelfCode,
          ShelfName: formData.shelfName,
          ZoneType: formData.zoneType,
          Capacity: formData.capacity,
          CurrentOccupancy: formData.currentOccupancy,
          CorridorCode: formData.corridorCode || null,
          RackPosition: formData.rackPosition,
          IsActive: formData.isActive,
        };
        await warehouseShelfService.update(dto);
        setSnackbar({ open: true, message: "Raf başarıyla güncellendi.", severity: "success" });
      } else {
        const dto: CreateWarehouseShelfDto = {
          CompanyId: companyId,
          ShelfCode: formData.shelfCode,
          ShelfName: formData.shelfName,
          ZoneType: formData.zoneType,
          Capacity: formData.capacity,
          CurrentOccupancy: formData.currentOccupancy,
          CorridorCode: formData.corridorCode || null,
          RackPosition: formData.rackPosition,
          IsActive: formData.isActive,
        };
        await warehouseShelfService.create(dto);
        setSnackbar({ open: true, message: "Raf başarıyla oluşturuldu.", severity: "success" });
      }
      setFormOpen(false);
      refreshData();
    } catch (err: any) {
      const message = err.response?.data?.Message || "İşlem sırasında hata oluştu.";
      setSnackbar({ open: true, message, severity: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingShelf) return;
    setSaving(true);
    try {
      await warehouseShelfService.delete({ Id: deletingShelf.id, CompanyId: companyId });
      setSnackbar({ open: true, message: "Raf başarıyla silindi.", severity: "success" });
      setDeleteOpen(false);
      setDeletingShelf(null);
      refreshData();
    } catch (err: any) {
      const message = err.response?.data?.Message || "Silme sırasında hata oluştu.";
      setSnackbar({ open: true, message, severity: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleBulkDelete = async () => {
    setSaving(true);
    let successCount = 0;
    const ids = Array.from(selectedIds);
    for (const id of ids) {
      try {
        await warehouseShelfService.delete({ Id: id, CompanyId: companyId });
        successCount++;
      } catch {
        // continue
      }
    }
    setSnackbar({
      open: true,
      message: `${successCount}/${selectedIds.size} raf başarıyla silindi.`,
      severity: successCount > 0 ? "success" : "error",
    });
    setSelectedIds(new Set());
    setBulkDeleteOpen(false);
    setSaving(false);
    refreshData();
  };

  // CSV Export
  const handleExportCSV = () => {
    const header = "Raf Kodu;Raf Adı;Bölge Tipi;Kapasite;Doluluk;Koridor;Pozisyon;Durum\n";
    const rows = shelves
      .map(
        (s) =>
          `${s.shelfCode};${s.shelfName};${getZoneTypeLabel(s.zoneType)};${s.capacity};${s.currentOccupancy};${s.corridorCode || "-"};${s.rackPosition || "-"};${s.isActive ? "Aktif" : "Pasif"}`
      )
      .join("\n");
    const bom = "\uFEFF";
    const blob = new Blob([bom + header + rows], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, `raflar_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const getOccupancyRate = (shelf: WarehouseShelf): number => {
    if (shelf.capacity <= 0) return 0;
    return Math.round((shelf.currentOccupancy / shelf.capacity) * 100);
  };

  const getOccupancyColor = (rate: number): "success" | "warning" | "error" => {
    if (rate < 60) return "success";
    if (rate < 85) return "warning";
    return "error";
  };

  const allSelected = shelves.length > 0 && shelves.every((s) => selectedIds.has(s.id));

  return (
    <Box>
      {/* Özet Kartları */}
      <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap" }}>
        <Paper sx={{ flex: 1, minWidth: 200, p: 2, display: "flex", alignItems: "center", gap: 2 }}>
          <TotalIcon color="primary" sx={{ fontSize: 40 }} />
          <Box>
            <Typography variant="body2" color="text.secondary">Toplam Raf</Typography>
            <Typography variant="h5" fontWeight="bold">{summary.totalCount}</Typography>
          </Box>
        </Paper>
        <Paper sx={{ flex: 1, minWidth: 200, p: 2, display: "flex", alignItems: "center", gap: 2 }}>
          <OccupancyIcon color="warning" sx={{ fontSize: 40 }} />
          <Box>
            <Typography variant="body2" color="text.secondary">Ortalama Doluluk</Typography>
            <Typography variant="h5" fontWeight="bold">%{summary.averageOccupancyRate.toFixed(1)}</Typography>
          </Box>
        </Paper>
        <Paper sx={{ flex: 1, minWidth: 200, p: 2, display: "flex", alignItems: "center", gap: 2 }}>
          <ActiveIcon color="success" sx={{ fontSize: 40 }} />
          <Box>
            <Typography variant="body2" color="text.secondary">Aktif Raf</Typography>
            <Typography variant="h5" fontWeight="bold">{summary.activeCount}</Typography>
          </Box>
        </Paper>
      </Box>

      {/* Filtreler */}
      <Paper sx={{ p: 2, mb: 2, display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
        <TextField
          label="Ara (Raf Kodu veya Adı)"
          variant="outlined"
          size="small"
          value={search}
          onChange={handleSearchChange}
          sx={{ minWidth: 250 }}
        />
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Bölge Tipi</InputLabel>
          <Select
            value={zoneTypeFilter}
            label="Bölge Tipi"
            onChange={(e) => handleZoneTypeFilterChange(e.target.value)}
          >
            <MenuItem value="">Tümü</MenuItem>
            {ZONE_TYPES.map((zt) => (
              <MenuItem key={zt.value} value={zt.value}>{zt.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Koridor</InputLabel>
          <Select
            value={corridorFilter}
            label="Koridor"
            onChange={(e) => handleCorridorFilterChange(e.target.value)}
          >
            <MenuItem value="">Tümü</MenuItem>
            <MenuItem value="__NONE__">Atanmamış</MenuItem>
            {corridorList.map((c) => (
              <MenuItem key={c} value={c}>{c} Koridoru</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Box sx={{ flexGrow: 1 }} />

        {selectedIds.size > 0 && (
          <Button
            variant="outlined"
            color="error"
            startIcon={<BulkDeleteIcon />}
            onClick={() => setBulkDeleteOpen(true)}
          >
            Seçilenleri Sil ({selectedIds.size})
          </Button>
        )}
        <Button variant="outlined" startIcon={<ExportIcon />} onClick={handleExportCSV}>
          CSV İndir
        </Button>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreateModal}>
          Yeni Raf Ekle
        </Button>
      </Paper>

      {/* Tablo */}
      <TableContainer component={Paper}>
        {loading && <LinearProgress />}
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: (theme) => theme.palette.mode === "dark" ? "grey.800" : "grey.100" }}>
              <TableCell padding="checkbox">
                <Checkbox checked={allSelected} onChange={(e) => handleSelectAll(e.target.checked)} />
              </TableCell>
              <TableCell><strong>Raf Kodu</strong></TableCell>
              <TableCell><strong>Raf Adı</strong></TableCell>
              <TableCell><strong>Bölge</strong></TableCell>
              <TableCell><strong>Koridor</strong></TableCell>
              <TableCell><strong>Kapasite</strong></TableCell>
              <TableCell><strong>Doluluk Oranı</strong></TableCell>
              <TableCell><strong>Durum</strong></TableCell>
              <TableCell align="center"><strong>İşlemler</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {shelves.length === 0 && !loading ? (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  <Typography color="text.secondary" sx={{ py: 4 }}>Kayıt bulunamadı.</Typography>
                </TableCell>
              </TableRow>
            ) : (
              shelves.map((shelf) => {
                const rate = getOccupancyRate(shelf);
                const color = getOccupancyColor(rate);
                return (
                  <TableRow key={shelf.id} hover selected={selectedIds.has(shelf.id)}>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedIds.has(shelf.id)}
                        onChange={(e) => handleSelectOne(shelf.id, e.target.checked)}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">{shelf.shelfCode}</Typography>
                    </TableCell>
                    <TableCell>{shelf.shelfName}</TableCell>
                    <TableCell>
                      <Chip label={getZoneTypeLabel(shelf.zoneType)} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>
                      {shelf.corridorCode ? (
                        <Chip
                          label={`${shelf.corridorCode} / Pos: ${shelf.rackPosition || "-"}`}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      ) : (
                        <Typography variant="caption" color="text.disabled">Atanmamış</Typography>
                      )}
                    </TableCell>
                    <TableCell>{shelf.currentOccupancy} / {shelf.capacity}</TableCell>
                    <TableCell sx={{ minWidth: 140 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={rate}
                          color={color}
                          sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                        />
                        <Typography variant="body2" fontWeight="bold">%{rate}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={shelf.isActive ? "Aktif" : "Pasif"}
                        color={shelf.isActive ? "success" : "default"}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Düzenle">
                        <IconButton size="small" color="primary" onClick={() => openEditModal(shelf)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Sil">
                        <IconButton size="small" color="error" onClick={() => openDeleteModal(shelf)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={totalCount}
          page={page}
          onPageChange={handlePageChange}
          rowsPerPage={pageSize}
          onRowsPerPageChange={handleRowsPerPageChange}
          rowsPerPageOptions={[10, 25, 50, 100]}
          labelRowsPerPage="Sayfa başına:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
        />
      </TableContainer>

      {/* Ekleme / Düzenleme Modalı */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingShelf ? "Raf Düzenle" : "Yeni Raf Ekle"}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField
              label="Raf Kodu"
              value={formData.shelfCode}
              onChange={(e) => setFormData({ ...formData, shelfCode: e.target.value })}
              error={!!formErrors.shelfCode}
              helperText={formErrors.shelfCode}
              fullWidth
              required
            />
            <TextField
              label="Raf Adı"
              value={formData.shelfName}
              onChange={(e) => setFormData({ ...formData, shelfName: e.target.value })}
              error={!!formErrors.shelfName}
              helperText={formErrors.shelfName}
              fullWidth
              required
            />
            <FormControl fullWidth required error={!!formErrors.zoneType}>
              <InputLabel>Bölge Tipi</InputLabel>
              <Select
                value={formData.zoneType}
                label="Bölge Tipi"
                onChange={(e) => setFormData({ ...formData, zoneType: e.target.value })}
              >
                {ZONE_TYPES.map((zt) => (
                  <MenuItem key={zt.value} value={zt.value}>{zt.label}</MenuItem>
                ))}
              </Select>
              {formErrors.zoneType && (
                <Typography variant="caption" color="error" sx={{ ml: 2, mt: 0.5 }}>
                  {formErrors.zoneType}
                </Typography>
              )}
            </FormControl>
            <Box sx={{ display: "flex", gap: 2 }}>
              <TextField
                label="Kapasite"
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: parseFloat(e.target.value) || 0 })}
                error={!!formErrors.capacity}
                helperText={formErrors.capacity}
                fullWidth
                required
              />
              <TextField
                label="Mevcut Doluluk"
                type="number"
                value={formData.currentOccupancy}
                onChange={(e) => setFormData({ ...formData, currentOccupancy: parseFloat(e.target.value) || 0 })}
                error={!!formErrors.currentOccupancy}
                helperText={formErrors.currentOccupancy}
                fullWidth
              />
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Koridor</InputLabel>
                <Select
                  value={formData.corridorCode}
                  label="Koridor"
                  onChange={(e) => setFormData({ ...formData, corridorCode: e.target.value })}
                >
                  <MenuItem value="">Atanmamış</MenuItem>
                  {corridorList.map((c) => (
                    <MenuItem key={c} value={c}>{c} Koridoru</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Raf Pozisyonu"
                type="number"
                value={formData.rackPosition || ""}
                onChange={(e) =>
                  setFormData({ ...formData, rackPosition: e.target.value ? parseInt(e.target.value, 10) : null })
                }
                fullWidth
                inputProps={{ min: 1 }}
              />
            </Box>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                />
              }
              label="Aktif"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFormOpen(false)} disabled={saving}>İptal</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving}>
            {saving ? "Kaydediliyor..." : "Kaydet"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Silme Onay Modalı */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Silme Onayı</DialogTitle>
        <DialogContent>
          <Typography>
            <strong>{deletingShelf?.shelfCode} - {deletingShelf?.shelfName}</strong> rafını silmek istediğinize emin misiniz?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteOpen(false)} disabled={saving}>İptal</Button>
          <Button variant="contained" color="error" onClick={handleDelete} disabled={saving}>
            {saving ? "Siliniyor..." : "Sil"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toplu Silme Onay Modalı */}
      <Dialog open={bulkDeleteOpen} onClose={() => setBulkDeleteOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Toplu Silme Onayı</DialogTitle>
        <DialogContent>
          <Typography>
            Seçilen <strong>{selectedIds.size}</strong> rafı silmek istediğinize emin misiniz?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setBulkDeleteOpen(false)} disabled={saving}>İptal</Button>
          <Button variant="contained" color="error" onClick={handleBulkDelete} disabled={saving}>
            {saving ? "Siliniyor..." : `${selectedIds.size} Rafı Sil`}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SmartShelfManagement;
