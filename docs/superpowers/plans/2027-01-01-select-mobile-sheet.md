# Picker 响应式弹层与 Select 移动端抽屉 Implementation Plan（最终简化版）

> **For agentic workers:** Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `Picker` 内部按断点决定使用 Popper 下拉还是 Sheet 抽屉外壳；内容完全由外部 `pickable` 渲染；`Select` 用 `pickable` 按 `presentation` 返回桌面 `Selections` 或移动端内容。

**Architecture:** `Picker` 单文件保持原有触发器 render props、内部 `triggerRef`/`isOpen`，用 `useWindowSizeClass()` 决定展示，直接渲染 `Popper`（桌面）或 `BottomSheet` + `pickable`（compact）；暂不拆展示壳组件、不做懒加载。`Select` 自己调用 `useWindowSizeClass()`，在 `pickable` 函数里按 `isCompact` 渲染桌面列表或移动端内容（同文件私有 `SelectSheet` 组件）；`Select` 自己包装 `closeWithClear` 并在触发器点击时清关键词；不新增 `Picker` 公开 props（无 `onClose`/受控 `open`/外部 `triggerRef`/`sheet` 配置）。

**Tech Stack:** React 19、TypeScript、StyleX、`@aiszlab/relax`、`@floating-ui/dom`、Jest/jsdom/Testing Library、Rollup（`preserveModules`）

**Spec:** `docs/superpowers/specs/2026-12-30-select-mobile-sheet-design.md`（简化修订版）

## 已完成的前置任务

- M3 `breakpoints` + `useWindowSizeClass`（`src/hooks/use-window-size-class.ts` + test）
- 引用计数滚动锁 + `Portal` 替换（`src/hooks/use-scroll-locker.ts` + portal test）
- `Sheet` 全屏样式仅左右方向 + `599.98px` 断点 + side-sheet 测试 mock

## Global Constraints

- 不自动 commit；提交前需用户确认；保留用户已有改动（package.json/pnpm-lock、tokens、docs）。
- `pnpm exec prettier --write <files>`；JSDoc `@zh`/`@en` 双语；复用 `@aiszlab/relax`。
- 测试命令 `pnpm exec jest --testPathPatterns="..."`；全量 `pnpm test`。
- StyleX 仅接受字面量媒体查询 key；尺寸优先 token；dvh 回退用 `firstThatWorks`。

## Review Focus

1. Picker 在 compact 渲染 Sheet 壳并直接渲染 `pickable`（节点或函数，函数拿到含 `presentation`/`close` 的 renderProps）；桌面渲染下拉。
2. 跨断点保持 `isOpen` 并切换展示；关闭路径正确更新 `isOpen`。
3. Select 移动端内容：触发框只读、失焦不关闭、单选关闭、多选/tags 保持打开、关键词生命周期、清除/完成/关闭按钮、搜索框。
4. 展示边界：`picker.tsx` 内联 Popper 与 BottomSheet 分支；无 `picker-dropdown`/`picker-sheet`/`select-sheet` 文件与懒加载；`select.tsx` 使用 `Picker` 的 `pickable`/renderProps。
5. 嵌套滚动锁在 Select 抽屉关闭后保持外层 BottomSheet 锁定（portal 测试）。

---

### Task A: Picker 响应式基座（已实现，无懒加载）

**Files:**

- Modify: `src/types/picker.ts`（无新增 Picker props；renderProps 字段不变（无 presentation））
- Modify: `src/components/picker/picker.tsx`（内部 state/ref、`isCompact` 分支内联 Popper 或 `<BottomSheet height="auto">` + `pickable`）
- `src/components/picker/styles.ts` 保持原状
- Tests: `src/components/picker/__test__/picker.test.tsx`（compact Sheet 壳 + 函数/静态 pickable + close 更新 isOpen；桌面下拉；跨断点保持打开；触发器 toggle 关闭；内部 triggerRef；共 6 用例）

- [x] 实现并通过 picker + date-picker 等消费者测试

### Task B: Select 薄封装 + 移动端内容（已实现）

**Files:**

- Modify: `src/components/select/select.tsx`（`<Picker pickable={({isOpen,presentation,close}) => ...}>`；`closeWithClear` + 触发器点击清关键词；children 渲染 Selector）
- `src/components/select/select.tsx` 内私有 `SelectSheet` 组件（只渲染抽屉内容：标题/清除/关闭/搜索/列表/完成；不含 BottomSheet）
- Modify: `src/components/select/styles.ts`（`select`/`selector`/`sheet` 样式）
- Modify: `src/components/select/hooks/use-selected-value.ts`（`change(key, close?, { preserveKeyword? })`）
- Modify: `src/components/select/selections.tsx`（`size`）、`selector.tsx`（`onClose?`）、`src/types/select.ts`
- Locale: `select: { search, close, confirm, clear }`（无 `picker`）
- Tests: `select.test.tsx` 保持 23 用例通过；`style-consumers.test.tsx` Select 预热

- [x] 实现并通过 select/input 测试

### Task C: 全量验证（已完成）

- [x] `pnpm test`：25 suites / 553 tests 通过，无 console 报错
- [x] `pnpm run build` 成功
- [x] 去掉懒加载后：`picker.tsx` 内联 Popper/BottomSheet 分支；无 picker-dropdown/picker-sheet/select-sheet 产物；`dist/components/select/select.mjs` 静态引入 `../picker/picker.mjs`
- [x] `prettier --check` 全部改动文件通过

### Task D: 收尾（待做）

- [ ] 独立 reviewer 复审最终简化版 diff
- [ ] 用户确认后提交并（可选）创建 changeset
