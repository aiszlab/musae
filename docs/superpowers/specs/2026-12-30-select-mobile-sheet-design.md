# Picker 响应式弹层与 Select 移动端抽屉设计（简化修订版）

**Date:** 2026-12-31
**Scope:** `musae` 的 `Picker` 基座、`Select` 及 `Sheet` / 断点基础能力

## 概览

把「用 Popper 下拉还是用 Sheet 抽屉」的响应式决策收进 `Picker`，内容渲染完全交给外部传入的 `pickable`：

- `Picker`（主 chunk）保留原有 API：`children(renderProps)` 渲染触发器、内部 `triggerRef` / `isOpen`；内部用 `useWindowSizeClass()` 判断 `compact`：
  - 非 compact：渲染现有 `Popper` 下拉；
  - compact：渲染 `BottomSheet`（`height="auto"`）+ `pickable` 内容。
- 展示壳**暂时不拆成单独组件、不做懒加载**（`picker-dropdown` / `picker-sheet` 已移除），Popper 逻辑与 BottomSheet 分支都在 `picker.tsx` 内联；后续如需拆包再单独处理。
- `Picker` 不认识标题、搜索框、footer 等业务 UI——这些都由调用方在 `pickable` 里自行渲染（`pickable` 可以是节点或函数，函数会拿到 `renderProps`：含 `isOpen`、`close` 等）。Sheet 模式下调用方如果需要关闭按钮/标题，就自己放在 `pickable` 内容里。
- `PickerProps` 维持原有 props 不变（仅取消初版加的受控 `open` / 外部 `triggerRef`）；`renderProps` 也不新增字段（`Picker` 内部与组件各自用 `useWindowSizeClass()` 匹配视口）。
- `Select` 回到 `Picker` 的普通用法：`Select` 自己调用 `useWindowSizeClass()`，`pickable` 按 `isCompact` 返回桌面 `Selections` 或移动端内容（标题/搜索/清除/列表/完成/关闭按钮都在 Select 侧）；关键词生命周期与之前一致（桌面保持原行为，移动端按 `preserveKeyword` 规则）。
- 未来 `DatePicker` / `TimePicker` / `DateRangePicker` / `Cascader` 在 compact 下会自动使用底部弹层展示现有 `pickable` 内容；如需移动端专属布局，在它们的 `pickable` 里按 `presentation` 返回不同内容即可。

## 动机

- 初版把受控状态、外部 `triggerRef`、懒加载模块都放进 `Select`，并让 `Picker` 暴露复杂的 `sheet` 插槽配置；实际只需要 `Picker` 决定外壳、外部决定内容。
- 触发器在主 chunk 同步渲染；`Picker` 自己持有触发器和展示层，直接按断点渲染 Popper 或 BottomSheet。
- 社区惯例（Ant Design Mobile / Vant 底部 Picker，Ionic `ion-select`，shadcn 桌面 Popover / 移动 Drawer）窄屏用底部弹层。

## 目标

- `Picker` 内部响应式决定 Popper 下拉或 Sheet 抽屉；不引入受控/外部 ref 公开 props。
- `Select` 在 compact 视口提供底部抽屉，支持现有全部能力（单选 / multiple / tags、searchable、onSearch、onFilter、complex、onClear、disabled、invalid、label/placeholder、受控/非受控）。
- 桌面端行为与现有测试保持不变；无 `matchMedia` 环境回退 `"expanded"` → 桌面展示。
- 复用现有 `BottomSheet`、`Selections`、`Menu`、locale；不新增依赖。

## 非目标

- 不改 `DatePicker` / `TimePicker` / `DateRangePicker` / `Cascader` 的移动端内容（它们自动获得 sheet 外壳，内容仍是原 `pickable`；后续可各自在 `pickable` 里定制）。
- 不做滚轮 Picker、不做拖拽下滑关闭手势。
- 不新增 `Select` 公开 props。
- 不改 `@aiszlab/relax` 的 `useMediaQuery`。

## 约束

- StyleX `$create` 只接受字面量媒体查询 key；样式层写 `"@media (max-width: 599.98px)"` 并注释对应 `breakpoints.compact`。
- JSDoc 中英双语（`@zh` / `@en`）；StyleX 使用 token；完成后跑 prettier；不自动 commit。
- `Sheet` 全屏样式仅左右方向（SideSheet）并采用 compact 断点 `599.98px`。
- `Portal` 使用 musae 内部引用计数滚动锁。

## 详细设计

### 1. 断点与窗口尺寸 hook（已完成）

- `src/components/theme/tokens.stylex.ts`：M3 `breakpoints`（compact `< 600px` 等五档）+ `Breakpoint` 类型。
- `src/hooks/use-window-size-class.ts`：`useWindowSizeClass(): Breakpoint`，`useSyncExternalStore` 订阅 `matchMedia`；无 `matchMedia`/SSR 回退 `"expanded"`。

### 2. Picker 响应式基座

`src/types/picker.ts`：

```ts
export type PickerPresentation = "dropdown" | "sheet";

export interface PickerTriggerRenderProps<T extends PopperTrigger = PopperTrigger> {
  open: () => void;
  close: () => void;
  toggle: () => void;
  isOpen: boolean;
  triggerRef: RefObject<T | null>;
}

export interface PickerProps<T extends PopperTrigger = PopperTrigger> {
  // 原有字段全部保持不变
}
```

`src/components/picker/picker.tsx`（单文件，无懒加载）：

- 内部 `triggerRef`、`pickableRef`、`isOpen`（`useBoolean`）、`open`/`close`/`toggle`（`useEvent`）；`close()` 在 `isOpen` 为 true 时置 false。
- `const isCompact = useWindowSizeClass() === "compact"`。
- 触发器仍 `children(renderProps)` 同步渲染；`pickableContent = isFunction(pickable) ? pickable(renderProps) : pickable`。
- 非 compact：渲染原 `Popper`（`popupWidth`/`--min-width`、`DialogContext`、`StackLevelContext`、`onMouseDown preventDefault`、Popper 回调）包裹 `pickableContent`。
- compact：渲染 `<BottomSheet open={isOpen} onClose={close} height="auto">{pickableContent}</BottomSheet>`；不提供标题/关闭按钮/插槽等业务 UI。
- 跨断点：`isOpen` 保留，展示切换；组件自己的 `useWindowSizeClass()` 也会同步更新。

### 3. Select 内容（外部 pickable）

`src/components/select/select.tsx` 自己调用 `useWindowSizeClass()` 得到 `isCompact`，渲染 `<Picker<InputRef> pickable={...} pickableClassName/Style ...>`：

- `pickable` 为函数，接收 `renderProps`：
  - 非 `isCompact`：返回 `<Selections isOpen={isOpen} items={menuItems} onSelect={(key) => selectOption(key, close)} selectedKeys={selectedKeys} />`（桌面与原来一致）。
  - `isCompact`：返回 Select 的移动端内容（同文件私有 `SelectSheet` 组件，**不包裹 BottomSheet**，只渲染内容）：
    - 标题行：标题 `label ?? placeholder` + 清除按钮（`onClear && !disabled`，文案 `select.clear`）+ 关闭 `IconButton`（aria-label `select.close`，`onClick={close}`）；
    - 搜索 `Input`（`searchable` 时，placeholder `select.search`，`leading={<IconSearch />}`，`style={{ fontSize: 16 }}`，不 autoFocus）；
    - 滚动列表区：`<Selections isOpen items={menuItems} onSelect={onSelect} selectedKeys={selectedKeys} size="large" />`；
    - footer：`isMultiple(mode)` 时渲染「完成」按钮（`select.confirm`，`onClick={close}`）。
    - 样式（容器 maxHeight 70dvh/70vh、safe-area、header/body/footer、搜索间距）在 `select/styles.ts`（`$create`、spacing token、firstThatWorks）。
- 触发器 `Selector` 在 Picker 的 `children(renderProps)` 中渲染：
  - `ref={triggerRef}`；
  - `searchable={isCompact ? false : searchable}`；
  - `onClose={isCompact ? void 0 : closeWithClear}`（移动端失焦不关闭，桌面失焦清关键词后关闭）；
  - `onOpen={open}`、`onClick={toggle}`；其余 props 同原来。
- `selectOption(key, close, preserveKeyword)`：单选用 `change(key, close)`；多选/tags 用 `change(key, close, { preserveKeyword })`。`preserveKeyword` 仅在 `isCompact` 时按规则计算（multiple 为 true；tags 为 `_readableOptions.has(key)`）；桌面保持原行为（clearKeyword）。
- 关键词清空不通过 `Picker` 公开回调：`Select` 自己包装 `closeWithClear = () => { clearKeyword(); close(); }` 用于选项选中、抽屉内容关闭/完成/关闭按钮与桌面失焦；触发器点击统一 `clearKeyword(); toggle()`（打开前也清空，覆盖抽屉遮罩/Esc 关闭后重开的场景）。
- `useSelectedValue.change` 第三个可选参数 `{ preserveKeyword?: boolean }`；桌面默认清关键词行为不变；`multiple` 保留、`tags` 新词条目清空/已有条目保留。
- `SelectionsProps.size?: MenuProps["size"]`（默认 `"medium"`，sheet 传 `"large"`）；`SelectorProps.onClose?: VoidFunction`。

### 4. Locale

`zh_CN` / `en_US`：`select: { search, close, confirm, clear }`（搜索/关闭/完成/清除；Search/Close/Done/Clear）。不新增 `picker` locale（PickerSheet 不含业务按钮）。

### 5. Sheet 全屏样式修正（已完成）

`sheet.tsx` 仅 `left`/`right` placement 合并 `styles.panel.fullscreen`；`sheet/styles.ts` 媒体查询改为 `"@media (max-width: 599.98px)"`；side-sheet 测试 mock 同步更新。

### 6. 嵌套弹层滚动锁（已完成）

`Portal` 改用 `src/hooks/use-scroll-locker.ts` 引用计数实现；portal 测试覆盖嵌套场景。

### 7. 测试

- `use-window-size-class.test.ts`、`portal.test.tsx`（已有）。
- `picker.test.tsx`：
  - compact 渲染 `Sheet` 外壳并显示 `pickable` 内容，不渲染下拉；内容里通过 renderProps.close 关闭，关闭后 `isOpen` 为 false；
  - 桌面渲染下拉；不渲染 sheet；
  - 跨断点切换保留 `isOpen` 并切换展示；
  - 触发器 toggle 在打开状态下点击会关闭（`isOpen` 变为 false）且下拉隐藏；
  - `triggerRef` 仍由 Picker 内部创建并经 render props 传出。
- `select.test.tsx`：保持 23 个用例（桌面 14 + compact 9）全部通过；`style-consumers.test.tsx` 预热懒加载避免 act 警告。
- `side-sheet` / `bottom-sheet` / `action-sheet` 测试通过。
- 全量 `pnpm test`；`pnpm run build`；dist 检查（去掉懒加载后）：`dist/components/picker/picker.mjs` 直接包含 Popper 与 BottomSheet 分支；`dist/components/select/select.mjs` 静态引入 `../picker/picker`；不再有 `picker-dropdown`/`picker-sheet`/`select-sheet` 产物。

### 8. 涉及文件

- 修改：`src/types/picker.ts`、`src/components/picker/picker.tsx`（Popper 与 BottomSheet 分支内联，无独立壳组件、无懒加载）、`src/components/picker/styles.ts`（恢复原样，仅 pickable 样式）
- 新增：`src/components/picker/__test__/picker.test.tsx`
- 修改：`src/components/select/select.tsx`（同文件私有 `SelectSheet` 内容组件）、`src/components/select/styles.ts`（Select 抽屉内容样式）、`selections.tsx`、`selector.tsx`、`src/types/select.ts`
- 修改：`src/types/locale.ts`、`src/locale/locales/zh_CN.ts`、`en_US.ts`（保留 `select.{search,close,confirm,clear}`，无 `picker`）
- 已完成：`tokens.stylex.ts`、`use-window-size-class.ts`、`use-scroll-locker.ts`、`portal.tsx`、`sheet.tsx`/`styles.ts`、side-sheet 测试、相关测试文件

## 留给实现者的决定

- Select 移动端内容组件放 `select-sheet.tsx`（不含 BottomSheet）还是 `select.tsx` 内联；组件 props 具体命名。
- `picker/styles.ts` 是否保持原来的 `$create` 默认导出形态（建议保持，picker-dropdown 用 `$props(styles.pickable)`）。
