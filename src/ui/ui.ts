import style from "./style.scss?inline";
import unocss from "virtual:uno.css?inline";

const cssStyle = new CSSStyleSheet();
cssStyle.replaceSync(style + "\n" + unocss);

export interface ShadowRootOptions {
  style?: HTMLStyleElement;
  fixed_position?: boolean;
}

export function createShadowRoot(options: ShadowRootOptions) {
  const host = document.createElement("div");
  if (options.fixed_position ?? false) {
    host.style.position = "fixed";
    host.style.top = "auto";
    host.style.left = "auto";
    host.style.right = "0";
    host.style.bottom = "0";
    host.style.maxWidth = "60%";
    host.style.maxHeight = "60%";
    host.style.zIndex = "2147483647";
  }

  const shadowRoot = host.attachShadow({ mode: "closed" });

  if (options.style) shadowRoot.append(options.style);
  shadowRoot.adoptedStyleSheets = [cssStyle];

  return {
    host,
    root: shadowRoot,
  };
}

export type ShopPageType = "unknown" | "cart";

export const currentPageType: ShopPageType = (() => {
  switch (location.hostname) {
    case "cart.szlcsc.com":
      if (location.pathname.startsWith("/cart/display.html")) return "cart";
  }
  return "unknown";
})();
