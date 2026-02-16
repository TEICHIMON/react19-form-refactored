import { use, useId, useTransition, useState } from "react";
import { updateSettings } from "../api/settingsApi";
import useFormController from "../hooks/useFormController";
import SettingsFormArea from "../components/SettingsFormArea";
import SettingsButtonArea from "../components/SettingsButtonArea";

/**
 * 第二层：逻辑编排层 (Logic Controller)
 *
 * 职责：
 * 1. 用 use() 解析 Promise，拿到同步的 initialData
 * 2. 用 useFormController 管理表单状态和校验（逻辑委托给 Hook）
 * 3. 用 useTransition 管理提交的 pending 状态
 * 4. 编排各部分：数据 → Hook → 提交 → 刷新 → 视图
 *
 * 重构改进：
 * ✅ 零 useEffect —— 所有逻辑由事件直接驱动
 * ✅ 校验规则抽到 validators/settingsSchema.js
 * ✅ 表单状态管理抽到 hooks/useFormController.js
 * ✅ 用 useTransition 替代 useActionState，避免不必要的 FormData 转换
 * ✅ 提交成功后直接调用 onRefresh()，因果关系一目了然
 * ✅ 用 useId() 生成唯一表单 ID，避免硬编码字符串 ID 的冲突风险
 * ✅ notifyEnabled 内部用布尔值，不再用 "0"/"1" 字符串
 */
export default function SettingsController({ dataPromise, onRefresh }) {
  // ━━━ 1. 解析异步数据 ━━━
  const initialData = use(dataPromise);

  // ━━━ 2. 生成唯一的表单 ID ━━━
  // 替代硬编码的 "shared-form"，避免页面多实例时 ID 冲突
  const formId = useId();

  // ━━━ 3. 表单状态管理（委托给 Hook） ━━━
  // 因为父组件通过 key={dataPromise} 控制挂载/卸载
  // 每次数据刷新时 Controller 会重新挂载
  // useState 的初始值就是最新的 initialData，无需 useEffect 同步
  const { formData, frontErrors, handleChange, handleSubmit } =
    useFormController({
      initialValues: {
        nickname: initialData.nickname ?? "",
        notifyEnabled: initialData.notifyEnabled ?? false,
      },
      onSubmit: handleFormSubmit,
    });

  // ━━━ 4. 提交状态管理 ━━━
  const [isPending, startTransition] = useTransition();
  const [serverState, setServerState] = useState(null);

  // ━━━ 5. 提交处理 —— 事件驱动，无 useEffect ━━━
  function handleFormSubmit(data) {
    startTransition(async () => {
      try {
        const res = await updateSettings({
          nickname: data.nickname.trim(),
          notifyEnabled: data.notifyEnabled,
        });

        if (res.code === 200) {
          setServerState({ success: true, error: null, message: res.message });
          // ✅ 提交成功 → 直接刷新，因果关系清晰
          // 不再通过 useEffect 间接观察 serverState 变化
          onRefresh();
        } else {
          setServerState({ success: false, error: res.message, message: null });
        }
      } catch (err) {
        setServerState({
          success: false,
          error: err.message || "网络请求失败",
          message: null,
        });
      }
    });
  }

  // ━━━ 6. 渲染：将数据和回调下发给视图子组件 ━━━
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="flex flex-col md:flex-row">
        {/* 子组件 A：受控表单区（左侧） */}
        <div className="flex-1 p-6 md:p-8">
          <SettingsFormArea
            formId={formId}
            formData={formData}
            frontErrors={frontErrors}
            serverState={serverState}
            handleChange={handleChange}
            handleSubmit={handleSubmit}
          />
        </div>

        {/* 分隔线 */}
        <div className="hidden md:block w-px bg-slate-200" />
        <div className="block md:hidden h-px bg-slate-200" />

        {/* 子组件 B：跨组件按钮区（右侧独立侧边栏） */}
        <div className="w-full md:w-56 p-6 md:p-8 bg-slate-50 flex items-start justify-center">
          <SettingsButtonArea formId={formId} isPending={isPending} />
        </div>
      </div>
    </div>
  );
}
