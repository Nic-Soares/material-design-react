import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import { Toolbar, type ToolbarColor } from "./Toolbar";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d={d} />
  </svg>
);
const bold = icon(
  "M15.6 10.79c.97-.67 1.65-1.77 1.65-2.79 0-2.26-1.75-4-4-4H7v14h7.04c2.09 0 3.71-1.7 3.71-3.79 0-1.52-.86-2.82-2.15-3.42zM10 6.5h3c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-3v-3zm3.5 9H10v-3h3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5z",
);
const italic = icon("M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4z");
const underline = icon(
  "M12 17c3.31 0 6-2.69 6-6V3h-2.5v8c0 1.93-1.57 3.5-3.5 3.5S8.5 12.93 8.5 11V3H6v8c0 3.31 2.69 6 6 6zm-7 2v2h14v-2H5z",
);
const link = icon(
  "M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z",
);
const moon = icon(
  "M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z",
);

const formatting = (
  <>
    <IconButton icon={bold} aria-label="Bold" />
    <IconButton icon={italic} aria-label="Italic" />
    <IconButton icon={underline} aria-label="Underline" />
    <IconButton icon={link} aria-label="Link" />
  </>
);

const stack = {
  display: "flex",
  flexDirection: "column",
  gap: 24,
  alignItems: "flex-start",
  padding: 16,
} as const;

const meta = {
  title: "Components/Toolbar",
  component: Toolbar,
  args: {
    "aria-label": "Formatting",
    variant: "floating",
    color: "standard",
    orientation: "horizontal",
    children: formatting,
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["floating", "docked"] },
    color: { control: "inline-radio", options: ["standard", "vibrant"] },
    orientation: {
      control: "inline-radio",
      options: ["horizontal", "vertical"],
    },
    as: { control: "inline-radio", options: ["div", "nav"] },
    children: { control: false },
  },
} satisfies Meta<typeof Toolbar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/**
 * Floating, in both colors. One Tab stop; the arrow keys, Home and End move
 * between the buttons.
 */
export const Floating: Story = {
  render: () => (
    <div style={stack}>
      {(["standard", "vibrant"] as ToolbarColor[]).map((color) => (
        <Toolbar key={color} aria-label={`Formatting (${color})`} color={color}>
          {formatting}
        </Toolbar>
      ))}
    </div>
  ),
};

/** Floating and vertical: the up and down arrows move between the buttons. */
export const Vertical: Story = {
  render: () => (
    <div style={{ ...stack, flexDirection: "row" }}>
      {(["standard", "vibrant"] as ToolbarColor[]).map((color) => (
        <Toolbar
          key={color}
          aria-label={`Formatting (${color})`}
          color={color}
          orientation="vertical"
        >
          {formatting}
        </Toolbar>
      ))}
    </div>
  ),
};

/** Docked (formerly the bottom app bar): full width, flat. */
export const Docked: Story = {
  render: () => (
    <div style={{ ...stack, alignItems: "stretch" }}>
      {(["standard", "vibrant"] as ToolbarColor[]).map((color) => (
        <Toolbar
          key={color}
          aria-label={`Formatting (${color})`}
          color={color}
          variant="docked"
        >
          {formatting}
        </Toolbar>
      ))}
    </div>
  ),
};

/**
 * The portfolio's "Dock" (portfolio file, node 1732-1251): a floating
 * toolbar as the site's navigation, with `as="nav"` so it is a landmark and
 * each link a Tab stop. The current page is a tonal button.
 */
export const PortfolioDock: Story = {
  render: () => (
    <div style={stack}>
      <Toolbar as="nav" aria-label="Main">
        {["About", "Home", "Now", "Path", "Work", "Contact"].map((page) => (
          <Button
            key={page}
            href={`#${page.toLowerCase()}`}
            variant={page === "Home" ? "tonal" : "text"}
            size="medium"
            aria-current={page === "Home" ? "page" : undefined}
          >
            {page}
          </Button>
        ))}
        <IconButton
          icon={moon}
          aria-label="Dark theme"
          variant="filled"
          size="medium"
        />
      </Toolbar>
    </div>
  ),
};
