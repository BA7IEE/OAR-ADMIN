import type { HistoryAction, HistorySummary } from "../contracts/history";

const labels: Record<HistoryAction, string> = {
  create: "建立档案",
  update: "更新基本资料",
  confirm: "确认队籍",
  transfer: "调整主归属",
  status: "调整队籍状态",
  archive: "离队归档",
  restore: "恢复档案",
  position: "调整任职",
  secondary: "调整兼属组织",
  "field.update": "更新分组资料",
  import: "导入档案",
  "import.update": "导入更新",
  "merge.source": "合并转出",
  "merge.target": "合并接收",
  "merge.compensated": "撤销合并",
  "self-fill.create": "自填审核建档",
  "privacy.cleanup": "清理个人资料",
  "member.erasure": "执行资料擦除",
  other: "其他变更"
};

const time = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23"
});

/** Takes validated summaries, never the unfiltered server response. */
export function timeline(rows: readonly HistorySummary[]) {
  return rows.map(({ revision, action, createdAt }) => ({
    revision,
    title: Object.hasOwn(labels, action) ? labels[action] : labels.other,
    time: time.format(new Date(createdAt))
  }));
}
