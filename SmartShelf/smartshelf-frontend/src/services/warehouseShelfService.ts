import axios from "axios";
import {
  AssignCorridorDto,
  Corridor,
  CreateCorridorDto,
  CreateWarehouseShelfDto,
  DeleteCorridorDto,
  DeleteWarehouseShelfDto,
  PagedResponse,
  ShelfSummary,
  UpdateWarehouseShelfDto,
  WarehouseShelf,
  ZoneDistribution,
} from "../types/warehouseShelf";

const API_BASE = "https://localhost:7168/api/WarehouseShelf";

const api = axios.create({
  baseURL: API_BASE,
});

// PascalCase response → camelCase dönüşümü (proje.md kuralı)
const toCamelCase = (str: string): string =>
  str.charAt(0).toLowerCase() + str.slice(1);

const transformKeys = <T>(obj: any): T => {
  if (Array.isArray(obj)) {
    return obj.map((item) => transformKeys(item)) as T;
  }
  if (obj !== null && typeof obj === "object" && !(obj instanceof Date)) {
    return Object.keys(obj).reduce((acc: any, key: string) => {
      acc[toCamelCase(key)] = transformKeys(obj[key]);
      return acc;
    }, {}) as T;
  }
  return obj as T;
};

export const warehouseShelfService = {
  getByCompany: async (
    companyId: string,
    page: number,
    pageSize: number,
    search?: string,
    zoneType?: string,
    corridorCode?: string
  ): Promise<PagedResponse<WarehouseShelf>> => {
    const params: Record<string, string | number> = { page, pageSize };
    if (search) params.search = search;
    if (zoneType) params.zoneType = zoneType;
    if (corridorCode) params.corridorCode = corridorCode;

    const response = await api.get(`/by-company/${companyId}`, { params });
    return transformKeys<PagedResponse<WarehouseShelf>>(response.data);
  },

  getById: async (
    id: string,
    companyId: string
  ): Promise<{ success: boolean; data: WarehouseShelf }> => {
    const response = await api.get(`/${id}`, {
      params: { companyId },
    });
    return transformKeys(response.data);
  },

  getSummary: async (
    companyId: string
  ): Promise<{ success: boolean; data: ShelfSummary }> => {
    const response = await api.get(`/summary/${companyId}`);
    return transformKeys(response.data);
  },

  create: async (
    dto: CreateWarehouseShelfDto
  ): Promise<{ success: boolean; data: WarehouseShelf }> => {
    const response = await api.post("/create", dto);
    return transformKeys(response.data);
  },

  update: async (
    dto: UpdateWarehouseShelfDto
  ): Promise<{ success: boolean; data: WarehouseShelf }> => {
    const response = await api.post("/update", dto);
    return transformKeys(response.data);
  },

  delete: async (
    dto: DeleteWarehouseShelfDto
  ): Promise<{ success: boolean; message: string }> => {
    const response = await api.post("/delete", dto);
    return transformKeys(response.data);
  },

  getZoneDistribution: async (
    companyId: string
  ): Promise<{ success: boolean; data: ZoneDistribution[] }> => {
    const response = await api.get(`/zone-distribution/${companyId}`);
    return transformKeys(response.data);
  },

  getCorridors: async (
    companyId: string
  ): Promise<{ success: boolean; data: string[] }> => {
    const response = await api.get(`/corridors/${companyId}`);
    return transformKeys(response.data);
  },

  getByCorridor: async (
    companyId: string,
    corridorCode: string
  ): Promise<{ success: boolean; data: WarehouseShelf[] }> => {
    const response = await api.get(`/by-corridor/${companyId}/${corridorCode}`);
    return transformKeys(response.data);
  },

  assignCorridor: async (
    dto: AssignCorridorDto
  ): Promise<{ success: boolean; data: WarehouseShelf }> => {
    const response = await api.post("/assign-corridor", dto);
    return transformKeys(response.data);
  },

  getAllActive: async (
    companyId: string
  ): Promise<{ success: boolean; data: WarehouseShelf[] }> => {
    const response = await api.get(`/all-active/${companyId}`);
    return transformKeys(response.data);
  },
};

// ─── Corridor API ───

const corridorApi = axios.create({
  baseURL: "https://localhost:7168/api/Corridor",
});

export const corridorService = {
  getByCompany: async (
    companyId: string
  ): Promise<{ success: boolean; data: Corridor[] }> => {
    const response = await corridorApi.get(`/${companyId}`);
    return transformKeys(response.data);
  },

  create: async (
    dto: CreateCorridorDto
  ): Promise<{ success: boolean; data: Corridor }> => {
    const response = await corridorApi.post("/create", dto);
    return transformKeys(response.data);
  },

  delete: async (
    dto: DeleteCorridorDto
  ): Promise<{ success: boolean; message: string }> => {
    const response = await corridorApi.post("/delete", dto);
    return transformKeys(response.data);
  },
};
