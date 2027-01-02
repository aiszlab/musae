import { isUndefined } from "@aiszlab/relax";

/**
 * @zh 解析后的输入状态
 * @en Parsed input state
 */
export type ParsedNumber =
  { kind: "empty" } | { kind: "invalid" } | { kind: "number"; value: number };

interface PrecisionOptions {
  allowDecimal: boolean;
  allowNegative: boolean;
  precision?: number;
}

interface ConstraintOptions {
  min: number;
  max: number;
  allowNegative: boolean;
  precision?: number;
}

/**
 * @zh 把负零规范化为零
 * @en Normalize negative zero to zero
 */
export const normalizeZero = (value: number): number => (Object.is(value, -0) ? 0 : value);

/**
 * @zh 规范化小数位数
 * @en Normalize fraction digits precision
 */
export const normalizePrecision = (precision?: number): number | undefined => {
  if (isUndefined(precision) || !Number.isFinite(precision)) return undefined;
  return Math.max(0, Math.min(20, Math.trunc(precision)));
};

/**
 * @zh 按小数位数四舍五入
 * @en Round a number to the given fraction digits
 */
export const roundToPrecision = (value: number, precision?: number): number => {
  if (isUndefined(precision)) return normalizeZero(value);
  if (precision === 0) return normalizeZero(Math.round(value));
  return normalizeZero(Number(value.toFixed(precision)));
};

/**
 * @zh 把数值转为未格式化的输入文本
 * @en Convert a number to raw unformatted input text
 */
export const toRawString = (value: number | null, precision?: number): string => {
  if (value === null) return "";
  return String(roundToPrecision(value, precision));
};

/**
 * @zh 校验并返回可继续输入的原始文本，非法变更返回 null
 * @en Validate and return editable raw text, or null for invalid changes
 */
export const sanitizeInput = (
  text: string,
  { allowDecimal, allowNegative, precision }: PrecisionOptions,
): string | null => {
  if (text === "") return "";
  if (!/^-?\d*(?:\.\d*)?$/.test(text)) return null;
  if (!allowNegative && text.startsWith("-")) return null;
  const decimalAllowed = allowDecimal && (isUndefined(precision) || precision > 0);
  if (!decimalAllowed && text.includes(".")) return null;
  const dotIndex = text.indexOf(".");
  if (!isUndefined(precision) && dotIndex >= 0 && text.length - dotIndex - 1 > precision) {
    return null;
  }
  return text;
};

/**
 * @zh 解析输入文本为数字/空值/非法中间态
 * @en Parse input text into number, empty or invalid intermediate state
 */
export const parseInput = (text: string): ParsedNumber => {
  if (text === "") return { kind: "empty" };
  if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(text)) return { kind: "invalid" };
  const value = Number(text);
  if (!Number.isFinite(value)) return { kind: "invalid" };
  return { kind: "number", value: normalizeZero(value) };
};

/**
 * @zh 获取有效下界
 * @en Get the effective lower bound
 */
export const getLowerBound = (min: number, allowNegative: boolean): number =>
  allowNegative ? min : Math.max(min, 0);

/**
 * @zh 按范围和精度约束数值
 * @en Constrain a number by range and precision
 */
export const constrainValue = (
  value: number,
  { min, max, allowNegative, precision }: ConstraintOptions,
): number => {
  const lower = getLowerBound(min, allowNegative);
  const clamped = Math.min(Math.max(value, lower), max);
  const rounded = roundToPrecision(clamped, precision);
  return normalizeZero(Math.min(Math.max(rounded, lower), max));
};

/**
 * @zh 按步进方向计算下一个受约束的数值
 * @en Calculate the next constrained value for a step direction
 */
export const stepValue = (
  current: number | null,
  direction: 1 | -1,
  { min, max, step, allowNegative, precision }: ConstraintOptions & { step: number },
): number => {
  const safeStep = Number.isFinite(step) && step !== 0 ? Math.abs(step) : 1;
  const base = current ?? 0;
  const next = Number((base + direction * safeStep).toPrecision(15));
  return constrainValue(next, { min, max, allowNegative, precision });
};
