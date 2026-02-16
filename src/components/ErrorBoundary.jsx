import { Component } from "react";

/**
 * ErrorBoundary - 错误边界组件
 *
 * 配合 use() + Suspense 使用时的必备搭配：
 * - Suspense 只处理 pending（加载中）状态
 * - ErrorBoundary 处理 rejected（加载失败）状态
 * - 少了它，Promise reject 会导致整个应用白屏
 *
 * 提供重试能力：点击重试按钮清除错误状态，触发子组件重新渲染
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
    // 如果父组件传入了 onRetry，调用它（比如重新发起请求）
    this.props.onRetry?.();
  };

  render() {
    if (this.state.hasError) {
      // 如果传入了自定义 fallback，使用它
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // 默认错误 UI
      return (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <svg
            className="h-12 w-12 text-red-400 mb-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
            />
          </svg>
          <p className="text-sm font-medium text-slate-700 mb-1">加载失败</p>
          <p className="text-xs text-slate-400 mb-4">
            {this.state.error?.message || "发生了未知错误"}
          </p>
          <button
            onClick={this.handleRetry}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors cursor-pointer"
          >
            重试
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
