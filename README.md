# React 19 三层架构表单 Demo（重构版）

基于 React 19 新特性的表单设计模式示例，采用 **Page → Controller → View** 三层架构，遵循 React 官方推荐的最佳实践。

## 架构概览

```
src/
├── pages/
│   └── SettingsPage.jsx          # 第一层：数据层 (Page Wrapper)
├── containers/
│   └── SettingsController.jsx    # 第二层：逻辑编排层 (Controller)
├── components/
│   ├── SettingsFormArea.jsx      # 第三层：纯视图 - 表单区
│   ├── SettingsButtonArea.jsx    # 第三层：纯视图 - 按钮区
│   └── ErrorBoundary.jsx        # 错误边界组件
├── hooks/
│   └── useFormController.js      # 自定义 Hook - 表单状态管理
├── validators/
│   └── settingsSchema.js         # 校验规则 Schema
├── api/
│   ├── settingsApi.js            # API 层 (Axios)
│   └── mock.js                   # Mock 后端
├── main.jsx                      # 入口
└── index.css                     # Tailwind CSS
```

## 三层职责划分

| 层级 | 文件 | 职责 |
|------|------|------|
| **数据层** | `SettingsPage` | 发起异步请求、持有 Promise、Suspense/ErrorBoundary 边界 |
| **逻辑层** | `SettingsController` | 解包数据、编排 Hook/提交/刷新、向下分发 props |
| **视图层** | `FormArea` + `ButtonArea` | 纯展示，接收 props 渲染，零逻辑 |

## 相较于原版的重构改进

### 1. 消除所有 useEffect（零 Effect 架构）

**原版问题：**
- `useEffect` 同步 `initialData → formData`（props → state 反模式）
- `useEffect` 监听 `serverState?.success` 触发 `onRefresh()`（间接因果）

**重构方案：**
- 通过 `key={dataPromise}` 控制 Controller 的挂载/卸载，`useState` 初始值自然是最新数据
- 提交成功后直接在 `handleFormSubmit` 中调用 `onRefresh()`，因果关系一目了然

### 2. 校验逻辑抽离为独立 Schema

校验规则从组件中提取到 `validators/settingsSchema.js`，实现：
- 单一职责：校验规则不依赖 React
- 消除重复：`handleChange` 和 `handleSubmit` 共享同一套规则
- 易扩展：新增字段只需添加规则对象
- 易测试：纯函数，无需 React 测试环境

### 3. 表单状态管理封装为自定义 Hook

`useFormController` 封装了表单的通用逻辑：
- 受控状态管理 (`formData`)
- 前端实时校验 (`frontErrors`)
- 变更处理 (`handleChange`)
- 提交拦截 (`handleSubmit`)

Controller 从"全能选手"变为"编排粘合剂"。

### 4. useTransition 替代 useActionState

`useActionState` 的设计初衷是服务于 RSC + 渐进增强。在纯客户端 SPA 中，`useTransition` 更贴合：
- 直接传 payload 对象，无需 `new FormData()` 中间转换
- `isPending` 由 React 自动管理
- async 函数内可直接执行后续逻辑（如 `onRefresh()`）

### 5. ErrorBoundary 兜底错误

`use()` + `Suspense` 只处理 pending 路径。Promise reject 时需要 `ErrorBoundary` 捕获，否则应用白屏。重构版内置了带重试能力的 ErrorBoundary。

### 6. useId() 替代硬编码表单 ID

原版用 `id="shared-form"` 字符串耦合 FormArea 和 ButtonArea。重构版用 `useId()` 生成唯一 ID 通过 props 传递，避免多实例冲突。

### 7. notifyEnabled 改为布尔值

原版用 `"0"/"1"` 字符串，导致 checkbox 需要 `=== "1"` 转换。重构版在前端状态中使用原生布尔值，语义更清晰。

## 核心设计原则

- **Effect 只用于外部系统同步**（DOM 操作、订阅、定时器），不用于组件间状态传递和事件响应
- **用户触发的逻辑放在事件处理函数中**，而不是 Effect 中
- **可从 props 派生的数据不存 state**，如需重置用 `key` 控制挂载
- **选 API 看场景**：RSC → `useActionState`，客户端 SPA → `useTransition`

## 运行

```bash
npm install
npm run dev
```

## 测试后端校验

在昵称输入框输入 `taken`，点击保存，将触发模拟的后端业务校验失败。
