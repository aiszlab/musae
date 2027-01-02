import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import React from "react";
import { Select } from "..";
import type { Option } from "../../../types/option";
import { breakpoints } from "../../theme/tokens.stylex";

describe("Select", () => {
  test("uses Input as its only visible input appearance", () => {
    const { container } = render(<Select searchable placeholder="Search..." />);

    const picker = container.querySelector(".musae-picker");
    const inputor = container.querySelector(".musae-input__inputor");

    expect(picker).not.toBeInTheDocument();
    expect(inputor).toBeInTheDocument();
    expect(container.querySelectorAll(".musae-notched-outline")).toHaveLength(1);
  });

  test("renders a read-only Input for a non-searchable selection", () => {
    render(<Select value="one" options={[{ value: "one", label: "One" }]} />);

    expect(screen.getByRole("textbox")).toHaveValue("One");
    expect(screen.getByRole("textbox")).toHaveAttribute("readonly");
  });

  test("renders a floating label associated with the input", () => {
    render(<Select label="利率模式" options={[{ value: "one", label: "One" }]} />);

    expect(screen.getByLabelText("利率模式")).toBe(screen.getByRole("textbox"));
  });

  test("renders multiple selections inside Input", () => {
    const { container } = render(
      <Select
        mode="multiple"
        searchable
        value={["one"]}
        options={[{ value: "one", label: "One" }]}
      />,
    );

    const inputor = container.querySelector(".musae-input__inputor");

    expect(inputor).toBeInTheDocument();
    expect(within(inputor as HTMLElement).getByText("One")).toBeInTheDocument();
    expect(within(inputor as HTMLElement).getByRole("textbox")).toBeInTheDocument();
  });

  test("renders the clear action inside Input", () => {
    const { container } = render(<Select onClear={() => undefined} />);
    const inputor = container.querySelector(".musae-input__inputor");

    expect(inputor?.querySelector("svg")).toBeInTheDocument();
    expect(container.querySelector(".musae-picker > svg")).not.toBeInTheDocument();
  });

  test("toggles an open popup closed when the textbox is clicked", async () => {
    render(<Select searchable options={[{ value: "one", label: "One" }]} />);
    const input = screen.getByRole("textbox");

    fireEvent.change(input, { target: { value: "query" } });

    await waitFor(() => {
      expect(document.querySelector(".musae-dropdown")).toHaveStyle({ display: "flex" });
    });

    fireEvent.click(input);

    await waitFor(() => {
      expect(input).toHaveValue("");
    });
  });

  test("searches and closes the popup when Input loses focus", async () => {
    const onSearch = jest.fn();
    const onBlur = jest.fn();
    render(
      <Select
        searchable
        options={[{ value: "one", label: "One" }]}
        onSearch={onSearch}
        onBlur={onBlur}
      />,
    );
    const input = screen.getByRole("textbox");

    fireEvent.change(input, { target: { value: "query" } });

    expect(onSearch).toHaveBeenCalledWith("query");

    await waitFor(() => {
      expect(document.querySelector(".musae-dropdown")).toHaveStyle({ display: "flex" });
    });

    fireEvent.blur(input);

    expect(onBlur).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(input).toHaveValue("");
    });
  });

  test("filters options by a case-insensitive label substring", async () => {
    render(
      <Select
        searchable
        options={[
          { value: "apple", label: "Apple" },
          { value: "banana", label: "Banana" },
        ]}
      />,
    );

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "ap" } });

    expect(await screen.findByText("Apple")).toBeInTheDocument();
    expect(screen.queryByText("Banana")).not.toBeInTheDocument();
  });

  test("supports regular expression search keywords", async () => {
    render(
      <Select
        searchable
        options={[
          { value: "apple", label: "Apple" },
          { value: "grape", label: "Grape" },
          { value: "pineapple", label: "Pineapple" },
        ]}
      />,
    );

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "^ap" } });

    expect(await screen.findByText("Apple")).toBeInTheDocument();
    expect(screen.queryByText("Grape")).not.toBeInTheDocument();
    expect(screen.queryByText("Pineapple")).not.toBeInTheDocument();
  });

  test("refilters options when onFilter changes", async () => {
    const options: Option[] = [
      { value: "apple", label: "Apple" },
      { value: "banana", label: "Banana" },
    ];
    const filterApple = (_keyword: string, option: Option) => option.value === "apple";
    const filterBanana = (_keyword: string, option: Option) => option.value === "banana";
    const { rerender } = render(<Select searchable options={options} onFilter={filterApple} />);

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "fruit" } });

    expect(await screen.findByText("Apple")).toBeInTheDocument();
    expect(screen.queryByText("Banana")).not.toBeInTheDocument();

    rerender(<Select searchable options={options} onFilter={filterBanana} />);

    expect(await screen.findByText("Banana")).toBeInTheDocument();
    expect(screen.queryByText("Apple")).not.toBeInTheDocument();
  });

  test("selects an option through the visible Input shell", async () => {
    const { container } = render(<Select options={[{ value: "one", label: "One" }]} />);
    const input = screen.getByRole("textbox");

    fireEvent.click(container.querySelector(".musae-input__inputor")!);
    const menuItem = await screen.findByRole("menuitem");
    const dropdown = document.querySelector(".musae-dropdown");

    fireEvent.click(menuItem.querySelector(".musae-menu__item")!);

    expect(input).toHaveValue("One");

    await waitFor(() => {
      expect(dropdown).toHaveStyle({ display: "none" });
    });
  });

  test("removes a multiple selection from Input leading content", async () => {
    const { container } = render(
      <Select mode="multiple" options={[{ value: "one", label: "One" }]} />,
    );
    const input = screen.getByRole("textbox");
    const inputor = container.querySelector(".musae-input__inputor") as HTMLElement;

    fireEvent.click(input);
    fireEvent.click((await screen.findByRole("menuitem")).querySelector(".musae-menu__item")!);

    await waitFor(() => {
      expect(document.querySelector(".musae-dropdown")).toHaveStyle({ display: "flex" });
    });

    const tag = within(inputor).getByText("One").closest(".musae-tag");

    fireEvent.click(tag!.querySelector("svg")!);

    expect(within(inputor).queryByText("One")).not.toBeInTheDocument();
    expect(document.querySelector(".musae-dropdown")).toHaveStyle({ display: "flex" });

    fireEvent.click(input);

    await waitFor(() => {
      expect(document.querySelector(".musae-dropdown")).toHaveStyle({ display: "none" });
    });
  });

  test("clears the selection without reopening the popup", async () => {
    const { container } = render(
      <Select options={[{ value: "one", label: "One" }]} onClear={() => undefined} />,
    );
    const input = screen.getByRole("textbox");
    const inputor = container.querySelector(".musae-input__inputor") as HTMLElement;

    fireEvent.click(input);
    fireEvent.click((await screen.findByRole("menuitem")).querySelector(".musae-menu__item")!);

    const dropdown = document.querySelector(".musae-dropdown");

    await waitFor(() => {
      expect(dropdown).toHaveStyle({ display: "none" });
    });

    fireEvent.click(inputor.querySelector("svg")!);

    expect(input).toHaveValue("");
    expect(dropdown).toHaveStyle({ display: "none" });
  });

  test("suppresses disabled interaction and forwards invalid state to Input", () => {
    const { container } = render(<Select searchable disabled invalid />);
    const input = screen.getByRole("textbox");
    const inputor = container.querySelector(".musae-input__inputor");

    fireEvent.click(input);
    fireEvent.click(inputor!);

    expect(document.querySelector(".musae-dropdown")).not.toBeInTheDocument();
    expect(input).toBeDisabled();
    expect(input).toHaveAttribute("aria-invalid", "true");
  });
});

const originalMatchMedia = globalThis.matchMedia;

const setCompactViewport = () => {
  Object.defineProperty(globalThis, "matchMedia", {
    writable: true,
    configurable: true,
    value: jest.fn((query: string) => ({
      matches: query === breakpoints.compact,
      media: query,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    })),
  });
};

const findSheet = async () => {
  let sheet: HTMLElement | null = null;
  await waitFor(() => {
    sheet = document.querySelector<HTMLElement>(".musae-bottom-sheet");
    expect(sheet).toBeInTheDocument();
    expect(sheet).toHaveStyle({ display: "block" });
  });
  return sheet!;
};

afterEach(() => {
  Object.defineProperty(globalThis, "matchMedia", {
    writable: true,
    configurable: true,
    value: originalMatchMedia,
  });
});

describe("Select on compact viewports", () => {
  beforeEach(() => {
    setCompactViewport();
  });

  it("opens a bottom sheet instead of the dropdown", async () => {
    render(<Select options={[{ value: "one", label: "One" }]} />);

    fireEvent.click(screen.getByRole("textbox"));
    const sheet = await findSheet();

    expect(within(sheet).getByText("One")).toBeInTheDocument();
    expect(document.querySelector(".musae-dropdown")).not.toBeInTheDocument();
  });

  it("selects a single option, updates the value and closes the sheet", async () => {
    const onChange = jest.fn();
    render(<Select options={[{ value: "one", label: "One" }]} onChange={onChange} />);

    fireEvent.click(screen.getByRole("textbox"));
    const sheet = await findSheet();
    fireEvent.click(within(sheet).getByRole("menuitem").querySelector(".musae-menu__item")!);

    expect(onChange).toHaveBeenCalledWith("one");
    expect(screen.getByRole("textbox")).toHaveValue("One");
    await waitFor(() => {
      expect(document.querySelector(".musae-bottom-sheet")).toHaveStyle({ display: "none" });
    });
  });

  it("keeps the sheet open and toggles selections in multiple mode, then closes from confirm", async () => {
    const onChange = jest.fn();
    render(
      <Select
        mode="multiple"
        options={[
          { value: "one", label: "One" },
          { value: "two", label: "Two" },
        ]}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("textbox"));
    const sheet = await findSheet();
    const menuItems = within(sheet).getAllByRole("menuitem");

    fireEvent.click(menuItems[0].querySelector(".musae-menu__item")!);
    expect(onChange).toHaveBeenLastCalledWith(["one"]);
    expect(document.querySelector(".musae-bottom-sheet")).toBeInTheDocument();

    fireEvent.click(menuItems[1].querySelector(".musae-menu__item")!);
    expect(onChange).toHaveBeenLastCalledWith(["one", "two"]);

    fireEvent.click(within(sheet).getByRole("button", { name: "Done" }));
    await waitFor(() => {
      expect(document.querySelector(".musae-bottom-sheet")).toHaveStyle({ display: "none" });
    });
  });

  it("renders the label as the sheet title and closes from the close button", async () => {
    render(<Select label="目标贷款" options={[{ value: "one", label: "One" }]} />);

    fireEvent.click(screen.getByRole("textbox"));
    const sheet = await findSheet();

    expect(within(sheet).getByText("目标贷款")).toBeInTheDocument();

    fireEvent.click(within(sheet).getByRole("button", { name: "Close" }));
    await waitFor(() => {
      expect(document.querySelector(".musae-bottom-sheet")).toHaveStyle({ display: "none" });
    });
  });

  it("renders the trigger as read-only and searches from the sheet input in searchable mode", async () => {
    const onSearch = jest.fn();
    render(
      <Select
        searchable
        onSearch={onSearch}
        options={[
          { value: "apple", label: "Apple" },
          { value: "banana", label: "Banana" },
        ]}
      />,
    );

    const trigger = screen.getByRole("textbox");
    expect(trigger).toHaveAttribute("readonly");

    fireEvent.click(trigger);
    const sheet = await findSheet();
    const searchInput = within(sheet).getByPlaceholderText("Search");

    fireEvent.change(searchInput, { target: { value: "ap" } });

    expect(onSearch).toHaveBeenCalledWith("ap");
    expect(within(sheet).getByText("Apple")).toBeInTheDocument();
    expect(within(sheet).queryByText("Banana")).not.toBeInTheDocument();
  });

  it("preserves the keyword while toggling options in multiple mode and clears it on close", async () => {
    render(
      <Select
        searchable
        mode="multiple"
        options={[
          { value: "apple", label: "Apple" },
          { value: "apricot", label: "Apricot" },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole("textbox"));
    const sheet = await findSheet();
    const searchInput = within(sheet).getByPlaceholderText("Search") as HTMLInputElement;

    fireEvent.change(searchInput, { target: { value: "ap" } });
    fireEvent.click(within(sheet).getByText("Apple"));

    expect(searchInput).toHaveValue("ap");
    expect(within(sheet).getByText("Apricot")).toBeInTheDocument();

    fireEvent.click(within(sheet).getByRole("button", { name: "Done" }));
    await waitFor(() => {
      expect(document.querySelector(".musae-bottom-sheet")).toHaveStyle({ display: "none" });
    });

    fireEvent.click(screen.getByRole("textbox"));
    const reopened = await findSheet();
    expect(within(reopened).getByPlaceholderText("Search")).toHaveValue("");
  });

  it("clears the keyword after selecting a keyword-generated tag and keeps it for existing options", async () => {
    const onChange = jest.fn();
    render(
      <Select
        searchable
        mode="tags"
        options={[{ value: "react", label: "React" }]}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("textbox"));
    const sheet = await findSheet();
    const searchInput = within(sheet).getByPlaceholderText("Search") as HTMLInputElement;

    fireEvent.change(searchInput, { target: { value: "vue" } });
    fireEvent.click(within(sheet).getByText("vue"));
    expect(onChange).toHaveBeenLastCalledWith(["vue"]);
    expect(searchInput).toHaveValue("");

    fireEvent.change(searchInput, { target: { value: "re" } });
    fireEvent.click(within(sheet).getByText("React"));
    expect(searchInput).toHaveValue("re");
  });

  it("clears the value from the sheet header without closing the sheet", async () => {
    const onClear = jest.fn();
    render(<Select onClear={onClear} options={[{ value: "one", label: "One" }]} />);

    fireEvent.click(screen.getByRole("textbox"));
    let sheet = await findSheet();
    fireEvent.click(within(sheet).getByRole("menuitem").querySelector(".musae-menu__item")!);
    await waitFor(() => {
      expect(document.querySelector(".musae-bottom-sheet")).toHaveStyle({ display: "none" });
    });

    fireEvent.click(screen.getByRole("textbox"));
    sheet = await findSheet();
    fireEvent.click(within(sheet).getByRole("button", { name: "Clear" }));

    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("textbox")).toHaveValue("");
    expect(document.querySelector(".musae-bottom-sheet")).toBeInTheDocument();
  });

  it("switches presentation while open when the viewport crosses the breakpoint", async () => {
    let currentCompact = true;
    const listeners = new Map<string, Set<(event: MediaQueryListEvent) => void>>();
    const matchMedia = jest.fn((query: string) => {
      const set = listeners.get(query) ?? new Set<(event: MediaQueryListEvent) => void>();
      listeners.set(query, set);

      return {
        get matches() {
          return currentCompact && query === breakpoints.compact;
        },
        media: query,
        addEventListener: jest.fn((_type: string, listener: (event: MediaQueryListEvent) => void) =>
          set.add(listener),
        ),
        removeEventListener: jest.fn(
          (_type: string, listener: (event: MediaQueryListEvent) => void) => set.delete(listener),
        ),
      };
    });
    Object.defineProperty(globalThis, "matchMedia", {
      writable: true,
      configurable: true,
      value: matchMedia,
    });

    render(<Select options={[{ value: "one", label: "One" }]} />);

    fireEvent.click(screen.getByRole("textbox"));
    const sheet = await findSheet();
    expect(within(sheet).getByText("One")).toBeInTheDocument();

    act(() => {
      currentCompact = false;
      listeners.forEach((set, query) => {
        const event = {
          matches: currentCompact && query === breakpoints.compact,
          media: query,
        } as MediaQueryListEvent;
        set.forEach((listener) => listener(event));
      });
    });

    await waitFor(() => {
      expect(document.querySelector(".musae-dropdown")).toBeInTheDocument();
    });
    expect(
      within(document.querySelector<HTMLElement>(".musae-dropdown")!).getByText("One"),
    ).toBeInTheDocument();
  });
});
