import axios from "axios";
import { mockGetSettings, mockUpdateSettings } from "./mock";

/**
 * Axios 实例
 * 实际项目中移除 mock adapter，直接请求真实后端即可
 */
const http = axios.create({
  baseURL: "/api",
  timeout: 10000,
});

// ─── 使用 Axios 拦截器接入 Mock ────────────────────────────
http.interceptors.request.use((config) => {
  config._mock = true;
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    if (!config?._mock) return Promise.reject(error);

    const { url, method, data } = config;

    if (url === "/settings/get" && method === "get") {
      const mockRes = await mockGetSettings();
      return { data: mockRes, status: 200, config };
    }

    if (url === "/settings/update" && method === "post") {
      const parsed = typeof data === "string" ? JSON.parse(data) : data;
      const mockRes = await mockUpdateSettings(parsed);
      return { data: mockRes, status: 200, config };
    }

    return Promise.reject(error);
  }
);

// ─── 对外暴露的 API 函数 ──────────────────────────────────

/**
 * 获取用户设置
 * @returns {Promise<{ nickname: string, notifyEnabled: boolean }>}
 */
export async function fetchSettings() {
  const res = await http.get("/settings/get");
  if (res.data.code !== 200) {
    throw new Error(res.data.message || "获取设置失败");
  }
  return res.data.data;
}

/**
 * 更新用户设置
 * @param {{ nickname: string, notifyEnabled: boolean }} payload
 * @returns {Promise<{ code: number, message: string }>}
 */
export async function updateSettings(payload) {
  const res = await http.post("/settings/update", payload);
  return res.data;
}
