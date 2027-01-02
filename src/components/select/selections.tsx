import styles from "./styles";
import React from "react";
import { Menu } from "../menu";
import { useMemorized } from "@aiszlab/relax";
import type { SelectionsProps } from "../../types/select";
import { Empty } from "../empty";
import { props as $props } from "@stylexjs/stylex";
import { Button } from "../button";
import { IconButton } from "../icon-button";
import { IconClose } from "../icon/icons";
import IconSearch from "../icon/icons/action/search";
import { Input } from "../input";
import { useLocale } from "../../locale";
import { $title } from "../theme/theme";
import { useWindowSizeClass } from "../../hooks/use-window-size-class";

/**
 * @description
 * just display the selections for user selectable like options
 * use `Menu` component for react render
 *
 * other way, use `memo` HOC to wrapper
 * because in options close, we use timeout animations
 * but in animation time, we do not need to re-render the component, keep options in last state
 *
 * in compact viewport, render the compact content: header, search, list and footer
 */
const Selections = ({
  isOpen,
  onSelect,
  selectedKeys,
  items: menuItems,
  title,
  multiple,
  searchable,
  keyword,
  onSearch,
  onClear,
  onClose,
}: SelectionsProps) => {
  const isCompact = useWindowSizeClass() === "compact";
  const [locale] = useLocale("select");

  const items = useMemorized<typeof menuItems>(
    (prev) => {
      if (!isOpen && !isCompact) return prev ?? menuItems;
      return menuItems;
    },
    [isOpen, isCompact, menuItems],
  );

  const list =
    items.length === 0 ? (
      <Empty />
    ) : (
      <Menu
        items={items}
        onClick={onSelect}
        selectedKeys={selectedKeys}
        size={isCompact ? "large" : "medium"}
      />
    );

  if (!isCompact) {
    return list;
  }

  const styled = {
    container: $props(styles.selections.container),
    header: $props(styles.selections.header),
    title: $props($title.medium),
    actions: $props(styles.selections.actions),
    search: $props(styles.selections.search),
    list: $props(styles.selections.list),
    footer: $props(styles.selections.footer),
  };

  return (
    <div className={styled.container.className} style={styled.container.style}>
      <div className={styled.header.className} style={styled.header.style}>
        <span className={styled.title.className}>{title}</span>
        <div className={styled.actions.className} style={styled.actions.style}>
          {onClear && (
            <Button variant="text" size="small" onClick={onClear}>
              {locale.clear}
            </Button>
          )}
          <IconButton variant="text" aria-label={locale.close} onClick={onClose}>
            <IconClose />
          </IconButton>
        </div>
      </div>
      {searchable && (
        <div className={styled.search.className} style={styled.search.style}>
          <Input
            value={keyword}
            onChange={onSearch}
            placeholder={locale.search}
            leading={<IconSearch />}
            style={{ fontSize: 16 }}
          />
        </div>
      )}
      <div className={styled.list.className} style={styled.list.style}>
        {list}
      </div>
      {multiple && (
        <div className={styled.footer.className} style={styled.footer.style}>
          <Button variant="text" onClick={onClose}>
            {locale.confirm}
          </Button>
        </div>
      )}
    </div>
  );
};

export default Selections;
