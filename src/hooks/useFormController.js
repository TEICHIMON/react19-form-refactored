import { useState } from "react";
import { validateField, validateAll } from "../validators/settingsSchema";

/**
 * useFormController - 通用表单状态管理 Hook
 *
 * 职责：
 * 1. 管理受控表单数据 (formData)
 * 2. 管理前端实时校验错误 (frontErrors)
 * 3. 提供 handleChange —— 更新字段值并实时校验
 * 4. 提供 handleSubmit —— 阻止默认行为 → 全量校验 → 回调 onSubmit
 *
 * 设计原则：
 * - 不包含任何 useEffect，所有逻辑由事件驱动
 * - 校验规则来自外部 schema，Hook 本身不硬编码任何字段逻辑
 * - 返回 setFormData / setFrontErrors 供外部在特殊场景下直接操作
 *
 * @param {Object} options
 * @param {Object} options.initialValues - 表单初始值
 * @param {(formData: Object) => void} options.onSubmit - 校验通过后的提交回调
 */
export default function useFormController({ initialValues, onSubmit }) {
  const [formData, setFormData] = useState(initialValues);
  const [frontErrors, setFrontErrors] = useState({});

  // ━━━ 实时变更 + 单字段校验 ━━━
  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    const newValue = type === "checkbox" ? checked : value;

    // 更新受控数据
    setFormData((prev) => ({ ...prev, [name]: newValue }));

    // 实时单字段校验（只对字符串类型字段校验）
    if (typeof newValue === "string") {
      const error = validateField(name, newValue);
      setFrontErrors((prev) => {
        const next = { ...prev };
        if (error) {
          next[name] = error;
        } else {
          delete next[name];
        }
        return next;
      });
    }
  };

  // ━━━ 表单提交拦截 ━━━
  const handleSubmit = (e) => {
    e.preventDefault();

    // 全量校验
    const errors = validateAll(formData);
    if (Object.keys(errors).length > 0) {
      setFrontErrors(errors);
      return;
    }

    // 校验通过，调用外部提交回调
    onSubmit(formData);
  };

  return {
    formData,
    setFormData,
    frontErrors,
    setFrontErrors,
    handleChange,
    handleSubmit,
  };
}
