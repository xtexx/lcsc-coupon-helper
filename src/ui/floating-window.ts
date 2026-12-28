import { Component, mount, unmount } from "svelte";

import { createShadowRoot } from "./ui";

export interface FloatingWindowOptions {
  title: string;
  host: HTMLElement;
  onClose?: () => void;
}

export function createFloatingWindow(options: FloatingWindowOptions) {
  const { title, host, onClose } = options;

  const panel = document.createElement("div");
  panel.className = "floating-panel";

  const header = document.createElement("div");
  header.className = "header";
  header.innerHTML = `<span>${title}</span>`;

  if (onClose) {
    const closeBtn = document.createElement("button");
    closeBtn.className = "close secondary";
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", onClose);
    header.append(closeBtn);
  }

  const body = document.createElement("div");
  body.className = "body";

  panel.append(header, body);

  let x = 0,
    y = 0;
  let dragging = false,
    startX = 0,
    startY = 0,
    startLeft = 0,
    startTop = 0;

  const onPointerDown = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    startLeft = x;
    startTop = y;
    header.setPointerCapture(e.pointerId);
    e.preventDefault();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!dragging) return;
    const w = host.offsetWidth;
    const h = host.offsetHeight;
    x = Math.min(0, Math.max(startLeft + e.clientX - startX, w - window.innerWidth));
    y = Math.min(0, Math.max(startTop + e.clientY - startY, h - window.innerHeight));
    host.style.transform = `translate(${x}px, ${y}px)`;
  };

  const onPointerUp = () => {
    dragging = false;
  };

  header.addEventListener("pointerdown", onPointerDown);
  header.addEventListener("pointermove", onPointerMove);
  header.addEventListener("pointerup", onPointerUp);
  header.addEventListener("pointercancel", onPointerUp);

  return { panel, body };
}

export function createPanel<Props extends Record<string, unknown>>(
  title: string,
  component: Component<Props>,
  props?: Props,
) {
  const { host, root } = createShadowRoot({ fixed_position: true });
  document.body.append(host);
  const app = document.createElement("div");
  const mounted = mount(component, { target: app, props: props as Props });
  const { panel, body } = createFloatingWindow({
    title,
    host,
    onClose() {
      unmount(mounted, { outro: true }).then(() => host.remove());
    },
  });
  root.append(panel);

  body.append(app);
}
