export interface WarehouseShelf {
  id: string;
  companyId: string;
  shelfCode: string;
  shelfName: string;
  zoneType: string;
  capacity: number;
  currentOccupancy: number;
  corridorCode: string | null;
  rackPosition: number | null;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string | null;
  createdBy: string | null;
}

export interface CreateWarehouseShelfDto {
  CompanyId: string;
  ShelfCode: string;
  ShelfName: string;
  ZoneType: string;
  Capacity: number;
  CurrentOccupancy: number;
  CorridorCode?: string | null;
  RackPosition?: number | null;
  IsActive: boolean;
  CreatedBy?: string;
}

export interface UpdateWarehouseShelfDto {
  Id: string;
  CompanyId: string;
  ShelfCode: string;
  ShelfName: string;
  ZoneType: string;
  Capacity: number;
  CurrentOccupancy: number;
  CorridorCode?: string | null;
  RackPosition?: number | null;
  IsActive: boolean;
}

export interface DeleteWarehouseShelfDto {
  Id: string;
  CompanyId: string;
}

export interface PagedResponse<T> {
  success: boolean;
  data: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ShelfSummary {
  totalCount: number;
  activeCount: number;
  averageOccupancyRate: number;
}

export const ZONE_TYPES = [
  { value: "COLD_STORAGE", label: "Soğuk Hava Deposu" },
  { value: "DRY_STORAGE", label: "Kuru Depo" },
  { value: "SHELF", label: "Standart Raf" },
  { value: "DISPLAY", label: "Teşhir Alanı" },
] as const;

export const getZoneTypeLabel = (value: string): string => {
  const found = ZONE_TYPES.find((z) => z.value === value);
  return found ? found.label : value;
};

export interface AssignCorridorDto {
  Id: string;
  CompanyId: string;
  CorridorCode: string | null;
  RackPosition: number | null;
}

export interface ZoneDistribution {
  zoneType: string;
  count: number;
}

export interface Corridor {
  id: string;
  companyId: string;
  corridorCode: string;
  description: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateCorridorDto {
  CompanyId: string;
  CorridorCode: string;
  Description?: string | null;
}

export interface DeleteCorridorDto {
  Id: string;
  CompanyId: string;
}
