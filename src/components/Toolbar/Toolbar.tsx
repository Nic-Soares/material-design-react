import {
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type Ref,
  useCallback,
  useLayoutEffect,
  useRef,
} from "react";
import styles from "./Toolbar.module.css";

export type ToolbarVariant = "floating" | "docked";
export type ToolbarColor = "standard" | "vibrant";
export type ToolbarOrientation = "horizontal" | "vertical";

/** Docked toolbars are horizontal only; floating ones can stand vertical. */
type ToolbarLayout =
  | { variant?: "floating"; orientation?: ToolbarOrientation }
  | { variant: "docked"; orientation?: "horizontal" };

interface ToolbarOwnProps {
  /** Defaults to `"standard"` (surface container); `"vibrant"` is primary container. */
  color?: ToolbarColor;
  /**
   * `"div"` (default) is an ARIA `toolbar`: one Tab stop, arrow keys move
   * between its controls. `"nav"` is a `<nav>` landmark for a row of links,
   * each one its own Tab stop, as a site's main navigation wants.
   */
  as?: "div" | "nav";
  ref?: Ref<HTMLElement>;
}

export type ToolbarProps = Omit<ComponentProps<"div">, "color" | "ref"> &
  ToolbarOwnProps &
  ToolbarLayout;

/** The controls the toolbar moves focus between. */
const ITEM = "button, a[href], input, select, textarea, [tabindex]";
/** Where the arrow keys belong to the control, not the toolbar. */
const KEEPS_ARROWS = "input, select, textarea, [contenteditable='true']";

/**
 * The M3 Expressive toolbar: a row (or column) of actions for the current
 * page. `floating` is a pill at elevation 3, 64px thick with 8px padding and
 * 4px between items; `docked` (formerly the bottom app bar) spans its
 * container at 64px, flat. `standard` sits on surface container, `vibrant`
 * on primary container.
 *
 * It holds whatever controls it is given — Buttons, IconButtons, links,
 * fields (ADR-005) — and doesn't recolor them: in a `vibrant` toolbar, pick
 * item variants that read on primary container (tonal or filled). It
 * doesn't place itself: fix it to the page's bottom or centre it, as the
 * app wants.
 *
 * As a `div` it follows the WAI-ARIA toolbar pattern: one Tab stop (the
 * last focused control), arrow keys along its orientation, Home and End.
 * It sets `tabindex` on its controls for that. With `as="nav"` it is a
 * navigation landmark instead, and leaves focus to the browser.
 *
 * Measurements follow the Material 3 Design Kit's Toolbar (Floating,
 * Horizontal, Standard), as the portfolio's "Dock" uses it (portfolio
 * file, node 1732-1251).
 */
export function Toolbar({
  variant = "floating",
  orientation = "horizontal",
  color = "standard",
  as = "div",
  className,
  ref,
  onKeyDown,
  onFocus,
  children,
  ...props
}: ToolbarProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const active = useRef<Element | null>(null);
  const roving = as === "div";

  const setRef = useCallback(
    (node: HTMLElement | null) => {
      rootRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const items = () => [
    ...(rootRef.current?.querySelectorAll<HTMLElement>(ITEM) ?? []),
  ];

  // One Tab stop: the last focused control, or the first one
  useLayoutEffect(() => {
    if (!roving) return;
    const all = items();
    const enabled = all.filter(isEnabled);
    const current =
      active.current && enabled.includes(active.current as HTMLElement)
        ? active.current
        : enabled[0];
    for (const item of all) item.tabIndex = item === current ? 0 : -1;
  });

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    onFocus?.(event);
    if (!roving) return;
    const item = items().find((candidate) =>
      candidate.contains(event.target as Node),
    );
    if (!item) return;
    active.current = item;
    for (const other of items()) other.tabIndex = other === item ? 0 : -1;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (!roving || event.defaultPrevented) return;
    if ((event.target as Element).matches(KEEPS_ARROWS)) return;
    const focusable = items().filter(isEnabled);
    const index = focusable.indexOf(document.activeElement as HTMLElement);
    if (index < 0) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const steps: Record<string, number> =
      orientation === "vertical"
        ? { ArrowDown: 1, ArrowUp: -1 }
        : { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };
    const step = steps[event.key];
    let next: number | undefined;
    if (step !== undefined)
      next = (index + step + focusable.length) % focusable.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = focusable.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    focusable[next]?.focus();
  };

  const classes = [
    styles.toolbar,
    styles[variant],
    styles[orientation],
    styles[color],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (!roving)
    return (
      <nav
        {...props}
        ref={setRef}
        className={classes}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
      >
        {children}
      </nav>
    );

  return (
    <div
      role="toolbar"
      aria-orientation={orientation}
      {...props}
      ref={setRef}
      className={classes}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
    >
      {children}
    </div>
  );
}

const isEnabled = (item: HTMLElement) =>
  !item.matches(":disabled, [aria-disabled='true']");
