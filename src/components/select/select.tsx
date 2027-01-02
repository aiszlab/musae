import styles from "./styles";
import React from "react";
import { Picker } from "../picker";
import type { SelectProps, ValueOrValues } from "../../types/select";
import { stringify } from "@aiszlab/relax/class-name";
import { props as $props } from "@stylexjs/stylex";
import Selector from "./selector";
import Selections from "./selections";
import { useClassNames } from "../../hooks/use-class-names";
import { CLASS_NAMES } from "./context";
import { useTagOptions } from "./hooks/use-tag-options";
import { useSelectedValue } from "./hooks/use-selected-value";
import { useOptions } from "./hooks/use-options";
import type { InputRef } from "../../types/input";
import type { Key } from "react";
import { useWindowSizeClass } from "../../hooks/use-window-size-class";
import { isMultiple } from "./utils";

const Select = <T extends ValueOrValues = ValueOrValues>({
  mode,
  searchable: _searchable = false,
  onSearch,
  className,
  style,
  options = [],
  onFilter,
  complex = false,
  value,
  onChange,
  onBlur,
  invalid = false,
  placeholder,
  label,
  onClear,
  disabled = false,
}: SelectProps<T>) => {
  const classNames = useClassNames(CLASS_NAMES);
  const isCompact = useWindowSizeClass() === "compact";
  const searchable = _searchable || mode === "tags";
  const multiple = isMultiple(mode);

  const {
    menuItems: _menuItems,
    readableOptions: _readableOptions,
    search,
    keyword,
    clearKeyword,
    filter,
  } = useOptions({
    options,
    onFilter,
    onSearch,
  });

  const { readableValues, change, clear, selectedKeys } = useSelectedValue({
    value,
    readableOptions: _readableOptions,
    mode,
    clearKeyword,
    onChange,
    complex,
    onClear,
  });

  const menuItems = useTagOptions({
    menuItems: _menuItems,
    options: _readableOptions,
    mode,
    values: readableValues,
    filter,
    keyword,
  });

  const styled = {
    pickable: $props(styles.select.pickable),
  };

  return (
    <Picker<InputRef>
      pickable={({ close, isOpen }) => {
        const select = (key: Key) => {
          const preserveKeyword =
            isCompact && !!mode && (mode === "tags" ? _readableOptions.has(key) : true);
          change(key, preserveKeyword);
          if (!mode) close();
        };

        return (
          <Selections
            isOpen={isOpen}
            items={menuItems}
            selectedKeys={selectedKeys}
            onSelect={select}
            title={label ?? placeholder}
            multiple={multiple}
            searchable={searchable}
            keyword={keyword}
            onSearch={search}
            onClear={onClear ? clear : void 0}
            onClose={() => {
              clearKeyword();
              close();
            }}
          />
        );
      }}
      pickableClassName={styled.pickable.className}
      pickableStyle={styled.pickable.style}
    >
      {({ open, toggle, close, triggerRef }) => (
        <Selector
          className={stringify(classNames.select, className)}
          style={style}
          value={readableValues}
          mode={mode}
          searchable={isCompact ? false : searchable}
          ref={triggerRef}
          keyword={keyword}
          onSearch={search}
          onChange={change}
          onBlur={onBlur}
          onClose={
            isCompact
              ? void 0
              : () => {
                  clearKeyword();
                  close();
                }
          }
          onOpen={open}
          onClear={onClear ? clear : void 0}
          placeholder={placeholder}
          label={label}
          disabled={disabled}
          invalid={invalid}
          onClick={() => {
            clearKeyword();
            toggle();
          }}
        />
      )}
    </Picker>
  );
};

export default Select;
