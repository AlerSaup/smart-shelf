import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  Paper,
  Snackbar,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  Delete as RemoveIcon,
  DragIndicator as DragIcon,
  ViewColumn as CorridorIcon,
  OpenWith as MoveIcon,
} from "@mui/icons-material";
import { warehouseShelfService, corridorService } from "../services/warehouseShelfService";
import { WarehouseShelf, Corridor, getZoneTypeLabel } from "../types/warehouseShelf";

const CORRIDOR_PRESETS = ["A", "B", "C", "D", "E", "F", "G", "H"];

// ────────────────────────────────────────────────────
// Drag state kept entirely outside React to avoid re-renders
// ────────────────────────────────────────────────────
interface DragInfo {
  shelf: WarehouseShelf;
  sourceCorridor: string | null;
}

let activeDrag: DragInfo | null = null;
let currentZone: string | null = null; // "corridor:A:2" or "unassigned"

const WarehouseLayout: React.FC<{ companyId: string }> = ({ companyId }) => {
  const [corridors, setCorridors] = useState<Corridor[]>([]);
  const [corridorShelves, setCorridorShelves] = useState<
    Record<string, WarehouseShelf[]>
  >({});
  const [unassigned, setUnassigned] = useState<WarehouseShelf[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Only toggled once on drag-start/end to dim the source card
  const [dragActiveId, setDragActiveId] = useState<string | null>(null);

  // DOM refs for ghost + indicator (no state → no re-renders)
  const ghostRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLDivElement | null>(null);

  // New corridor dialog
  const [newCorridorOpen, setNewCorridorOpen] = useState(false);
  const [newCorridorCode, setNewCorridorCode] = useState("");

  // Snackbar
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info";
  }>({ open: false, message: "", severity: "success" });

  // ─── Data fetching ───
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [corridorRes, shelvesRes] = await Promise.all([
        corridorService.getByCompany(companyId),
        warehouseShelfService.getAllActive(companyId),
      ]);

      const corridorList: Corridor[] = corridorRes.data || [];
      setCorridors(corridorList);

      const corridorCodes = corridorList.map((c) => c.corridorCode);
      const grouped: Record<string, WarehouseShelf[]> = {};
      // Initialize all corridors (even empty ones)
      corridorCodes.forEach((code) => {
        grouped[code] = [];
      });
      const noCorr: WarehouseShelf[] = [];

      (shelvesRes.data || []).forEach((shelf: WarehouseShelf) => {
        if (shelf.corridorCode && corridorCodes.includes(shelf.corridorCode)) {
          grouped[shelf.corridorCode].push(shelf);
        } else if (shelf.corridorCode) {
          // Shelf assigned to a corridor not in our table — treat as grouped
          if (!grouped[shelf.corridorCode]) grouped[shelf.corridorCode] = [];
          grouped[shelf.corridorCode].push(shelf);
        } else {
          noCorr.push(shelf);
        }
      });

      Object.values(grouped).forEach((arr) =>
        arr.sort((a, b) => (a.rackPosition || 0) - (b.rackPosition || 0))
      );

      setCorridorShelves(grouped);
      setUnassigned(noCorr);
    } catch {
      setSnackbar({
        open: true,
        message: "Veri yüklenirken hata oluştu.",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ─── show / hide / move helpers (direct DOM) ───

  const showGhost = (shelf: WarehouseShelf, x: number, y: number) => {
    const el = ghostRef.current;
    if (!el) return;
    el.style.display = "flex";
    el.style.left = `${x - 120}px`;
    el.style.top = `${y - 24}px`;
    el.querySelector<HTMLElement>("[data-ghost-code]")!.textContent =
      shelf.shelfCode;
    el.querySelector<HTMLElement>("[data-ghost-name]")!.textContent =
      shelf.shelfName;
  };

  const moveGhost = (x: number, y: number) => {
    const el = ghostRef.current;
    if (!el) return;
    el.style.left = `${x - 120}px`;
    el.style.top = `${y - 24}px`;
  };

  const hideGhost = () => {
    const el = ghostRef.current;
    if (el) el.style.display = "none";
  };

  const showIndicator = (rect: DOMRect, position: "above" | "below") => {
    const el = indicatorRef.current;
    if (!el) return;
    const scrollY = window.scrollY;
    el.style.display = "block";
    el.style.width = `${rect.width}px`;
    el.style.left = `${rect.left}px`;
    if (position === "above") {
      el.style.top = `${rect.top + scrollY - 2}px`;
    } else {
      el.style.top = `${rect.bottom + scrollY - 2}px`;
    }
  };

  const hideIndicator = () => {
    const el = indicatorRef.current;
    if (el) el.style.display = "none";
  };

  const highlightUnassigned = (on: boolean) => {
    const el = document.getElementById("unassigned-drop-area");
    if (!el) return;
    if (on) {
      el.style.border = "2px dashed #ed6c02";
      el.style.backgroundColor = "rgba(237, 108, 2, 0.08)";
    } else {
      el.style.border = "2px dashed transparent";
      el.style.backgroundColor = "transparent";
    }
  };

  const highlightCorridor = (code: string | null) => {
    // Reset all corridors
    document.querySelectorAll<HTMLElement>("[data-corridor-card]").forEach((c) => {
      c.style.borderColor = "";
      c.style.boxShadow = "";
    });
    if (code) {
      const el = document.querySelector<HTMLElement>(
        `[data-corridor-card="${code}"]`
      );
      if (el) {
        el.style.borderColor = "#1976d2";
        el.style.boxShadow = "0 0 12px rgba(25,118,210,0.35)";
      }
    }
  };

  // ─── Pointer-based Drag & Drop ───

  const handlePointerDown = (
    e: React.PointerEvent,
    shelf: WarehouseShelf,
    sourceCorridor: string | null
  ) => {
    if (e.button !== 0) return;
    e.preventDefault();

    const startX = e.clientX;
    const startY = e.clientY;
    let started = false;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;

      // 6px dead-zone before starting drag
      if (!started && Math.sqrt(dx * dx + dy * dy) < 6) return;

      if (!started) {
        started = true;
        activeDrag = { shelf, sourceCorridor };
        currentZone = null;
        setDragActiveId(shelf.id);
        showGhost(shelf, ev.clientX, ev.clientY);
      }

      // Move ghost (pure DOM — no re-render)
      moveGhost(ev.clientX, ev.clientY);

      // ── Hit-test under cursor ──
      // Temporarily hide ghost so elementFromPoint finds the real element below
      const ghostEl = ghostRef.current;
      if (ghostEl) ghostEl.style.pointerEvents = "none";
      const elUnder = document.elementFromPoint(ev.clientX, ev.clientY);
      if (ghostEl) ghostEl.style.pointerEvents = "";

      if (!elUnder) {
        hideIndicator();
        highlightUnassigned(false);
        highlightCorridor(null);
        currentZone = null;
        return;
      }

      // 1) Check shelf card under cursor
      const shelfEl = (elUnder as HTMLElement).closest(
        "[data-shelf-id]"
      ) as HTMLElement | null;
      if (shelfEl && shelfEl.dataset.shelfCorridor) {
        const rect = shelfEl.getBoundingClientRect();
        const isUpper = ev.clientY < rect.top + rect.height / 2;
        const corridor = shelfEl.dataset.shelfCorridor;
        const idx = parseInt(shelfEl.dataset.shelfIdx || "0", 10);
        const insertIdx = isUpper ? idx : idx + 1;
        currentZone = `corridor:${corridor}:${insertIdx}`;
        showIndicator(rect, isUpper ? "above" : "below");
        highlightCorridor(corridor);
        highlightUnassigned(false);
        return;
      }

      // 2) Check empty corridor drop zone
      const dropEl = (elUnder as HTMLElement).closest(
        "[data-drop-zone]"
      ) as HTMLElement | null;
      if (dropEl) {
        const zone = dropEl.getAttribute("data-drop-zone")!;
        currentZone = zone;
        hideIndicator();
        if (zone === "unassigned") {
          highlightUnassigned(true);
          highlightCorridor(null);
        } else if (zone.startsWith("corridor:")) {
          highlightUnassigned(false);
          highlightCorridor(zone.split(":")[1]);
        }
        return;
      }

      // 3) Check if inside unassigned area (broader)
      const unArea = document.getElementById("unassigned-drop-area");
      if (unArea) {
        const ur = unArea.getBoundingClientRect();
        if (
          ev.clientX >= ur.left &&
          ev.clientX <= ur.right &&
          ev.clientY >= ur.top &&
          ev.clientY <= ur.bottom
        ) {
          currentZone = "unassigned";
          hideIndicator();
          highlightUnassigned(true);
          highlightCorridor(null);
          return;
        }
      }

      // 4) Nothing valid
      currentZone = null;
      hideIndicator();
      highlightUnassigned(false);
      highlightCorridor(null);
    };

    const onUp = async () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);

      hideGhost();
      hideIndicator();
      highlightUnassigned(false);
      highlightCorridor(null);

      if (started && activeDrag && currentZone) {
        await handleDrop(
          activeDrag.shelf,
          activeDrag.sourceCorridor,
          currentZone
        );
      }

      activeDrag = null;
      currentZone = null;
      setDragActiveId(null);
    };

    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
  };

  // ─── Drop handler ───

  const handleDrop = async (
    shelf: WarehouseShelf,
    sourceCorridor: string | null,
    zone: string
  ) => {
    let targetCorridor: string | null = null;
    let targetPosition: number | null = null;

    if (zone === "unassigned") {
      targetCorridor = null;
      targetPosition = null;
    } else if (zone.startsWith("corridor:")) {
      const parts = zone.split(":");
      targetCorridor = parts[1];
      targetPosition = parseInt(parts[2], 10);
    } else {
      return;
    }

    // Same location — no-op
    if (targetCorridor === sourceCorridor) {
      if (!targetCorridor) return;
      const currentIdx = (corridorShelves[targetCorridor] || []).findIndex(
        (s) => s.id === shelf.id
      );
      if (currentIdx === targetPosition || currentIdx + 1 === targetPosition)
        return;
    }

    // ── Optimistic update: move shelf in local state instantly ──
    const updatedShelf = {
      ...shelf,
      corridorCode: targetCorridor,
      rackPosition: targetCorridor ? targetPosition! + 1 : null,
    };

    setCorridorShelves((prev) => {
      const next = { ...prev };

      // Remove from source corridor
      if (sourceCorridor && next[sourceCorridor]) {
        next[sourceCorridor] = next[sourceCorridor]
          .filter((s) => s.id !== shelf.id)
          .map((s, i) => ({ ...s, rackPosition: i + 1 }));
      }

      // Add to target corridor
      if (targetCorridor) {
        const list = (next[targetCorridor] || []).filter(
          (s) => s.id !== shelf.id
        );
        list.splice(targetPosition!, 0, updatedShelf);
        next[targetCorridor] = list.map((s, i) => ({
          ...s,
          rackPosition: i + 1,
        }));
      }

      return next;
    });

    // Remove from / add to unassigned
    if (!sourceCorridor) {
      setUnassigned((prev) => prev.filter((s) => s.id !== shelf.id));
    }
    if (!targetCorridor) {
      setUnassigned((prev) => [...prev, { ...shelf, corridorCode: null, rackPosition: null }]);
    }

    setSnackbar({
      open: true,
      message: targetCorridor
        ? `${shelf.shelfCode} → ${targetCorridor} koridoruna taşındı.`
        : `${shelf.shelfCode} koridordan çıkarıldı.`,
      severity: "success",
    });

    // ── Background API sync (no loading, no page refresh) ──
    setSaving(true);
    try {
      const apiCalls: Promise<unknown>[] = [];

      // Assign moved shelf
      apiCalls.push(
        warehouseShelfService.assignCorridor({
          Id: shelf.id,
          CompanyId: companyId,
          CorridorCode: targetCorridor,
          RackPosition: targetCorridor ? targetPosition! + 1 : null,
        })
      );

      // Re-number source corridor
      if (sourceCorridor && sourceCorridor !== targetCorridor) {
        const sourceList = (corridorShelves[sourceCorridor] || []).filter(
          (s) => s.id !== shelf.id
        );
        sourceList.forEach((s, i) => {
          if (s.rackPosition !== i + 1) {
            apiCalls.push(
              warehouseShelfService.assignCorridor({
                Id: s.id,
                CompanyId: companyId,
                CorridorCode: sourceCorridor,
                RackPosition: i + 1,
              })
            );
          }
        });
      }

      // Re-number target corridor
      if (targetCorridor) {
        const targetList = (corridorShelves[targetCorridor] || []).filter(
          (s) => s.id !== shelf.id
        );
        targetList.splice(targetPosition!, 0, shelf);
        targetList.forEach((s, i) => {
          if (s.id !== shelf.id && s.rackPosition !== i + 1) {
            apiCalls.push(
              warehouseShelfService.assignCorridor({
                Id: s.id,
                CompanyId: companyId,
                CorridorCode: targetCorridor,
                RackPosition: i + 1,
              })
            );
          }
        });
      }

      await Promise.all(apiCalls);
    } catch {
      // On error, rollback by re-fetching real data
      setSnackbar({
        open: true,
        message: "Sunucu hatası — veriler yenileniyor.",
        severity: "error",
      });
      await fetchData();
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveFromCorridor = async (shelf: WarehouseShelf) => {
    // Optimistic: move to unassigned instantly
    const corridor = shelf.corridorCode;
    if (corridor) {
      setCorridorShelves((prev) => {
        const next = { ...prev };
        next[corridor] = (next[corridor] || [])
          .filter((s) => s.id !== shelf.id)
          .map((s, i) => ({ ...s, rackPosition: i + 1 }));
        return next;
      });
    }
    setUnassigned((prev) => [
      ...prev,
      { ...shelf, corridorCode: null, rackPosition: null },
    ]);

    setSnackbar({
      open: true,
      message: `${shelf.shelfCode} koridordan çıkarıldı.`,
      severity: "success",
    });

    // Background API sync
    setSaving(true);
    try {
      await warehouseShelfService.assignCorridor({
        Id: shelf.id,
        CompanyId: companyId,
        CorridorCode: null,
        RackPosition: null,
      });
    } catch {
      setSnackbar({
        open: true,
        message: "Sunucu hatası — veriler yenileniyor.",
        severity: "error",
      });
      await fetchData();
    } finally {
      setSaving(false);
    }
  };

  const handleAddCorridor = async () => {
    if (!newCorridorCode.trim()) return;
    const code = newCorridorCode.trim().toUpperCase();
    if (allCorridors.includes(code)) {
      setSnackbar({
        open: true,
        message: "Bu koridor zaten mevcut.",
        severity: "error",
      });
      return;
    }

    try {
      const res = await corridorService.create({
        CompanyId: companyId,
        CorridorCode: code,
      });
      setCorridors((prev) => [...prev, res.data].sort((a, b) => a.corridorCode.localeCompare(b.corridorCode)));
      setCorridorShelves((prev) => ({ ...prev, [code]: [] }));
      setNewCorridorOpen(false);
      setNewCorridorCode("");
      setSnackbar({
        open: true,
        message: `${code} koridoru oluşturuldu.`,
        severity: "success",
      });
    } catch {
      setSnackbar({
        open: true,
        message: "Koridor oluşturulurken hata oluştu.",
        severity: "error",
      });
    }
  };

  // ─── Helpers ───

  const getOccupancyRate = (shelf: WarehouseShelf): number => {
    if (shelf.capacity <= 0) return 0;
    return Math.round((shelf.currentOccupancy / shelf.capacity) * 100);
  };

  const getOccupancyColor = (rate: number): string => {
    if (rate >= 85) return "#f44336";
    if (rate >= 60) return "#ff9800";
    return "#4caf50";
  };

  const allCorridors = Array.from(
    new Set([
      ...corridors.map((c) => c.corridorCode),
      ...Object.keys(corridorShelves),
    ])
  ).sort();

  if (loading) return <LinearProgress />;

  // ─── Render: Shelf Card ───

  const renderShelfCard = (
    shelf: WarehouseShelf,
    corridor: string | null,
    idx: number = 0,
    showRemove: boolean = true
  ) => {
    const rate = getOccupancyRate(shelf);
    const isDragged = dragActiveId === shelf.id;

    return (
      <Paper
        key={shelf.id}
        data-shelf-id={shelf.id}
        data-shelf-corridor={corridor || undefined}
        data-shelf-idx={corridor != null ? idx : undefined}
        onPointerDown={(e) => handlePointerDown(e, shelf, corridor)}
        elevation={isDragged ? 0 : 1}
        sx={{
          p: 1.5,
          display: "flex",
          alignItems: "center",
          gap: 1,
          borderLeft: 4,
          borderColor: getOccupancyColor(rate),
          cursor: "grab",
          userSelect: "none",
          opacity: isDragged ? 0.3 : 1,
          touchAction: "none",
          "&:hover": { boxShadow: 3 },
          "&:active": { cursor: "grabbing" },
        }}
      >
        <DragIcon sx={{ color: "text.disabled", fontSize: 20 }} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="body2" fontWeight="bold" noWrap>
            {shelf.shelfCode}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {shelf.shelfName} • {getZoneTypeLabel(shelf.zoneType)}
          </Typography>
        </Box>
        <Box sx={{ textAlign: "right", minWidth: 50 }}>
          <Typography
            variant="body2"
            fontWeight="bold"
            sx={{ color: getOccupancyColor(rate) }}
          >
            %{rate}
          </Typography>
          {corridor && (
            <Typography variant="caption" color="text.secondary">
              Pos: {shelf.rackPosition || "-"}
            </Typography>
          )}
        </Box>
        {showRemove && corridor && (
          <Tooltip title="Koridordan Çıkar">
            <IconButton
              size="small"
              color="error"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => handleRemoveFromCorridor(shelf)}
            >
              <RemoveIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Paper>
    );
  };

  return (
    <Box>
      {/* Başlık */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1,
        }}
      >
        <Typography variant="h5" fontWeight="bold">
          Depo Yerleşim Planı
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setNewCorridorOpen(true)}
        >
          Yeni Koridor Ekle
        </Button>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }} icon={<MoveIcon />}>
        Rafları <strong>basılı tutup sürükleyerek</strong> koridorlar arasında
        taşıyabilir ve sırasını değiştirebilirsiniz.
      </Alert>

      {saving && <LinearProgress sx={{ mb: 2 }} />}

      {/* Koridorlar */}
      <Grid container spacing={3}>
        {allCorridors.map((code) => {
          const shelves = corridorShelves[code] || [];

          return (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={code}>
              <Card
                data-corridor-card={code}
                sx={{
                  border: 2,
                  borderColor: "primary.main",
                  borderRadius: 2,
                  minHeight: 200,
                  transition: "border-color 0.25s, box-shadow 0.25s",
                }}
              >
                <CardContent>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mb: 2,
                      pb: 1,
                      borderBottom: 2,
                      borderColor: "primary.light",
                    }}
                  >
                    <CorridorIcon color="primary" />
                    <Typography
                      variant="h6"
                      fontWeight="bold"
                      sx={{ flexGrow: 1 }}
                    >
                      {code} Koridoru
                    </Typography>
                    <Chip
                      label={`${shelves.length} raf`}
                      size="small"
                      color="primary"
                    />
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 0.75,
                    }}
                  >
                    {shelves.map((shelf, idx) => (
                      <React.Fragment key={shelf.id}>
                        {renderShelfCard(shelf, code, idx, true)}
                      </React.Fragment>
                    ))}
                    {shelves.length === 0 && (
                      <Box
                        data-drop-zone={`corridor:${code}:0`}
                        sx={{
                          py: 4,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 1,
                          opacity: 0.5,
                          borderRadius: 1,
                          border: "2px dashed transparent",
                          transition: "all 0.25s",
                        }}
                      >
                        <CorridorIcon sx={{ fontSize: 40 }} />
                        <Typography variant="body2">
                          Boş koridor — raf sürükleyin
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Atanmamış Raflar */}
      <Divider sx={{ my: 4 }} />
      <Typography variant="h5" fontWeight="bold" sx={{ mb: 2 }}>
        Atanmamış Raflar ({unassigned.length})
      </Typography>

      <Box
        id="unassigned-drop-area"
        data-drop-zone="unassigned"
        sx={{
          minHeight: unassigned.length === 0 ? 100 : "auto",
          p: 1,
          borderRadius: 2,
          border: "2px dashed transparent",
          transition: "all 0.25s",
        }}
      >
        {unassigned.length > 0 ? (
          <Grid container spacing={1.5}>
            {unassigned.map((shelf) => (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={shelf.id}>
                {renderShelfCard(shelf, null, 0, false)}
              </Grid>
            ))}
          </Grid>
        ) : (
          <Alert severity="success" sx={{ m: 1 }}>
            Tüm raflar bir koridora atanmış.
          </Alert>
        )}
      </Box>

      {/* ────── Ghost element (hidden, positioned via ref) ────── */}
      <div
        ref={ghostRef}
        style={{
          display: "none",
          position: "fixed",
          zIndex: 9999,
          pointerEvents: "none",
          width: 240,
          padding: "10px 14px",
          background: "var(--mui-palette-background-paper, #fff)",
          borderRadius: 8,
          boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
          borderLeft: "4px solid #1976d2",
          alignItems: "center",
          gap: 8,
          opacity: 0.92,
          transform: "rotate(2deg)",
        }}
      >
        <span
          style={{ color: "#bbb", display: "flex", alignItems: "center" }}
        >
          ⠿
        </span>
        <div style={{ minWidth: 0, overflow: "hidden" }}>
          <div
            data-ghost-code
            style={{
              fontWeight: 700,
              fontSize: 13,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          />
          <div
            data-ghost-name
            style={{
              fontSize: 11,
              color: "#888",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          />
        </div>
      </div>

      {/* ────── Indicator line (hidden, positioned via ref) ────── */}
      <div
        ref={indicatorRef}
        style={{
          display: "none",
          position: "absolute",
          zIndex: 9998,
          height: 3,
          borderRadius: 2,
          background:
            "linear-gradient(90deg, #1976d2, #42a5f5, #1976d2)",
          boxShadow: "0 0 8px rgba(25,118,210,0.5)",
          pointerEvents: "none",
          transition: "top 0.12s ease, left 0.12s ease, width 0.12s ease",
        }}
      />

      {/* Yeni Koridor Dialog */}
      <Dialog
        open={newCorridorOpen}
        onClose={() => setNewCorridorOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Yeni Koridor Oluştur</DialogTitle>
        <DialogContent>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              mt: 1,
            }}
          >
            <TextField
              label="Koridor Kodu"
              placeholder="Örn: A, B, C..."
              value={newCorridorCode}
              onChange={(e) => setNewCorridorCode(e.target.value)}
              fullWidth
              inputProps={{ maxLength: 10 }}
            />
            <Typography variant="caption" color="text.secondary">
              Hazır şablonlar:
            </Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {CORRIDOR_PRESETS.filter(
                (p) => !allCorridors.includes(p)
              ).map((p) => (
                <Chip
                  key={p}
                  label={p}
                  size="small"
                  variant="outlined"
                  clickable
                  onClick={() => setNewCorridorCode(p)}
                  color={newCorridorCode === p ? "primary" : "default"}
                />
              ))}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setNewCorridorOpen(false)}>İptal</Button>
          <Button
            variant="contained"
            onClick={handleAddCorridor}
            disabled={!newCorridorCode.trim()}
          >
            Oluştur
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

export default WarehouseLayout;
