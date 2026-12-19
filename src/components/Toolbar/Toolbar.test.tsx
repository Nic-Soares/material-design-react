import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Toolbar, type ToolbarColor } from "./Toolbar";

const actions = (
  <>
    <button type="button">Bold</button>
    <button type="button" disabled>
      Italic
    </button>
    <button type="button">Underline</button>
    <a href="#link">Insert link</a>
  </>
);

describe("Toolbar", () => {
  it("renders an ARIA toolbar with its orientation", async () => {
    const { container } = render(
      <Toolbar aria-label="Formatting">{actions}</Toolbar>,
    );
    const toolbar = screen.getByRole("toolbar", { name: "Formatting" });

    expect(toolbar.tagName).toBe("DIV");
    expect(toolbar).toHaveAttribute("aria-orientation", "horizontal");
    expect(toolbar.className).toMatch(/floating/);
    await expectNoA11yViolations(container);
  });

  it("is one Tab stop, the first enabled control", async () => {
    render(
      <>
        <Toolbar aria-label="Formatting">{actions}</Toolbar>
        <button type="button">After</button>
      </>,
    );

    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
  });

  it("moves with the arrow keys, skipping disabled controls and wrapping", async () => {
    render(<Toolbar aria-label="Formatting">{actions}</Toolbar>);
    const bold = screen.getByRole("button", { name: "Bold" });
    const underline = screen.getByRole("button", { name: "Underline" });
    const link = screen.getByRole("link", { name: "Insert link" });

    bold.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(underline).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(link).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(bold).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(link).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(bold).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(link).toHaveFocus();
  });

  it("keeps the last focused control as its Tab stop", async () => {
    render(
      <>
        <button type="button">Before</button>
        <Toolbar aria-label="Formatting">{actions}</Toolbar>
      </>,
    );
    const underline = screen.getByRole("button", { name: "Underline" });

    underline.focus();
    screen.getByRole("button", { name: "Before" }).focus();
    await userEvent.tab();

    expect(underline).toHaveFocus();
  });

  it("uses the up and down arrows when vertical", async () => {
    render(
      <Toolbar aria-label="Formatting" orientation="vertical">
        {actions}
      </Toolbar>,
    );
    const toolbar = screen.getByRole("toolbar");
    const bold = screen.getByRole("button", { name: "Bold" });

    expect(toolbar).toHaveAttribute("aria-orientation", "vertical");
    bold.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(bold).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "Underline" })).toHaveFocus();
  });

  it("leaves the arrow keys to a text field", async () => {
    render(
      <Toolbar aria-label="Search">
        <input aria-label="Query" defaultValue="abc" />
        <button type="button">Go</button>
      </Toolbar>,
    );
    const input = screen.getByRole("textbox");

    input.focus();
    await userEvent.keyboard("{ArrowRight}");

    expect(input).toHaveFocus();
  });

  it("renders a nav landmark with as='nav', every link a Tab stop", async () => {
    const { container } = render(
      <Toolbar as="nav" aria-label="Main">
        <a href="#about">About</a>
        <a href="#work">Work</a>
      </Toolbar>,
    );

    expect(screen.queryByRole("toolbar")).toBeNull();
    expect(screen.getByRole("navigation", { name: "Main" })).toBeVisible();
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole("link", { name: "Work" })).toHaveFocus();
    await expectNoA11yViolations(container);
  });

  it("forwards native props, className and ref", () => {
    const ref = createRef<HTMLElement>();
    render(
      <Toolbar ref={ref} aria-label="Formatting" id="tools" className="mine">
        {actions}
      </Toolbar>,
    );
    const toolbar = screen.getByRole("toolbar");

    expect(ref.current).toBe(toolbar);
    expect(toolbar).toHaveAttribute("id", "tools");
    expect(toolbar).toHaveClass("mine");
  });

  it("applies the docked variant", () => {
    render(
      <Toolbar aria-label="Formatting" variant="docked">
        {actions}
      </Toolbar>,
    );

    expect(screen.getByRole("toolbar").className).toMatch(/docked/);
  });

  it.each<ToolbarColor>(["standard", "vibrant"])(
    "applies the %s color",
    async (color) => {
      const { container } = render(
        <Toolbar aria-label="Formatting" color={color}>
          {actions}
        </Toolbar>,
      );

      expect(screen.getByRole("toolbar").className).toMatch(color);
      await expectNoA11yViolations(container);
    },
  );
});
