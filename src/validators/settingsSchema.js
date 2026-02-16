/**
 * 校验规则 Schema
 *
 * 将校验逻辑从组件中抽离，实现：
 * 1. 单一职责 —— 校验规则独立于 React 组件
 * 2. 可复用 —— handleChange 实时校验和 handleSubmit 最终校验共享同一套规则
 * 3. 易测试 —— 纯函数，无需 React 测试环境
 * 4. 易扩展 —— 新增字段只需添加规则，不修改组件代码
 */

const settingsRules = {
  nickname: [
    {
      test: (value) => value.trim().length > 0,
      message: "昵称不能为空",
    },
    {
      test: (value) => value.trim().length >= 3,
      message: "昵称至少需要 3 个字符",
    },
  ],
  // ── 扩展示例 ──
  // email: [
  //   { test: (v) => v.trim().length > 0, message: "邮箱不能为空" },
  //   { test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), message: "邮箱格式不正确" },
  // ],
};

/**
 * 校验单个字段
 * @param {string} name - 字段名
 * @param {*} value - 字段值
 * @returns {string | null} - 错误信息，null 表示通过
 */
export function validateField(name, value) {
  const rules = settingsRules[name];
  if (!rules) return null;

  for (const rule of rules) {
    if (!rule.test(value)) {
      return rule.message;
    }
  }
  return null;
}

/**
 * 校验所有字段
 * @param {Record<string, any>} formData - 表单数据对象
 * @returns {Record<string, string>} - 错误映射，空对象表示全部通过
 */
export function validateAll(formData) {
  const errors = {};
  for (const [name, value] of Object.entries(formData)) {
    // 只校验字符串类型的字段（跳过 boolean 等无规则字段）
    if (typeof value === "string") {
      const msg = validateField(name, value);
      if (msg) errors[name] = msg;
    }
  }
  return errors;
}
