import { Suspense, useState, useCallback, startTransition } from "react";
import { fetchSettings } from "../api/settingsApi";
import SettingsController from "../containers/SettingsController";
import ErrorBoundary from "../components/ErrorBoundary";

/**
 * 第一层：数据层 (Page Wrapper)
 *
 * 职责：
 * 1. 使用 useState 的 lazy initializer 存储 fetchSettings() 返回的 Promise
 * 2. 用 <Suspense> 包裹内部逻辑，提供首次加载的 Loading 态
 * 3. 用 <ErrorBoundary> 兜底 Promise reject，避免白屏
 * 4. 暴露 onRefresh，使用 startTransition 实现无闪烁的静默刷新
 *
 * 重构改进：
 * - 新增 ErrorBoundary，处理 use() 的 reject 路径
 * - 给 Controller 传入 key={dataPromise}，当 Promise 引用变化时
 *   React 自动卸载旧组件 → 挂载新组件，useState 初始值自然是最新数据
 *   从而消除了 Controller 中用 useEffect 同步 props → state 的反模式
 */
export default function SettingsPage() {
  const [dataPromise, setDataPromise] = useState(() => fetchSettings());

  // ━━━ 静默刷新 ━━━
  // startTransition 让旧 UI 保持可见，不回退到 Suspense fallback
  const onRefresh = useCallback(() => {
    startTransition(() => {
      setDataPromise(fetchSettings());
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-slate-800 mb-8">用户设置</h1>

        {/* ━━━ ErrorBoundary：兜底 Promise reject ━━━
             onRetry 会清除错误状态并重新发起请求 */}
        <ErrorBoundary onRetry={onRefresh}>
          {/* ━━━ Suspense：处理 Promise pending ━━━ */}
          <Suspense
            fallback={
              <div className="flex items-center justify-center py-20">
                <div className="flex items-center gap-3 text-slate-500">
                  <svg
                    className="animate-spin h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  <span>加载设置中...</span>
                </div>
              </div>
            }
          >
            {/* ━━━ 关键改进：key={dataPromise} ━━━
                 Promise 引用变化 → Controller 整个重新挂载
                 → useState 的初始值自然就是新的 initialData
                 → 不再需要 useEffect 做 props → state 同步 */}
            <SettingsController
              key={dataPromise}
              dataPromise={dataPromise}
              onRefresh={onRefresh}
            />
          </Suspense>
        </ErrorBoundary>
      </div>
    </div>
  );
}
