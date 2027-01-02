import { type Locale } from "../../types/locale";

const en_US: Locale = {
  locale: "en_US",

  dialog: {
    confirm: "Confirm",
    cancel: "Cancel",
  },

  empty: {
    placeholder: "No Data",
  },

  pagination: {
    size: (size) => `${size} items/page`,
  },

  popconfirm: {
    confirm: "Confirm",
    cancel: "Cancel",
  },

  "time-picker": {
    confirm: "Confirm",
    now: "Now",
  },

  tour: {
    finish: "Finish",
    prev: "Prev",
    next: "Next",
  },

  transfer: {
    unit: "items",
  },

  "i18n-button": {
    zh_CN: "Chinese",
    en_US: "English",
  },

  drawer: {
    confirm: "Confirm",
  },

  upload: {
    upload: "Upload",
  },

  guideline: {
    recommend: "Do",
    oppose: "Don’t",
  },

  "contribution-calendar": {
    less: "Less",
    more: "More",
    contribution: (count, at) => `${count || "No"} contributions at ${at}`,
  },

  "rich-text-editor": {
    checkList: "Check List",
    codeBlock: "Code Block",
  },

  "action-sheet": {
    cancel: "Cancel",
  },

  select: {
    search: "Search",
    close: "Close",
    confirm: "Done",
    clear: "Clear",
  },
};

export default en_US;
