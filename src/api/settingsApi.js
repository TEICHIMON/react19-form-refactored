import axios from "axios";
import { mockGetSettings, mockUpdateSettings } from "./mock";

const http = axios.create({
    baseURL: "/api",
    timeout: 10000,
});

// ─── 使用 Axios Adapter 接入 Mock ────────────────────────────
// 自定义适配器：直接在发起真实网络请求前拦截，并返回 Mock 数据
http.defaults.adapter = async (config) => {
    const { url, method, data } = config;

    // 模拟网络延迟
    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    // Mock: GET /settings/get
    if (url === "/settings/get" && method === "get") {
        const mockRes = await mockGetSettings();
        return {
            data: mockRes,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
            request: {}
        };
    }

    // Mock: POST /settings/update
    if (url === "/settings/update" && method === "post") {
        // data 是 axios 序列化后的字符串，需要解析
        const parsed = typeof data === "string" ? JSON.parse(data) : data;
        const mockRes = await mockUpdateSettings(parsed);
        return {
            data: mockRes,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
            request: {}
        };
    }

    // 如果没有匹配到 Mock 规则，可以抛出错误，防止意外发起无效请求
    return Promise.reject(new Error(`未被 Mock 的请求: ${method.toUpperCase()} ${url}`));
};

// ─── 对外暴露的 API 函数 ──────────────────────────────────

export async function fetchSettings() {
    const res = await http.get("/settings/get");
    if (res.data.code !== 200) {
        throw new Error(res.data.message || "获取设置失败");
    }
    return res.data.data;
}

export async function updateSettings(payload) {
    const res = await http.post("/settings/update", payload);
    return res.data;
}
