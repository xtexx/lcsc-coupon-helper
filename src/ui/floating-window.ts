export interface FloatingWindowOptions {
  title: string;
  onClose?: () => void;
}

export function createFloatingWindow(options: FloatingWindowOptions) {
  const { title, onClose } = options;

  const panel = document.createElement("div");
  panel.className = "floating-panel";
  panel.setAttribute("data-compact", "true");

  const header = document.createElement("div");
  header.className = "header";
  header.innerHTML = `<span>${title}</span>`;

  if (onClose) {
    const closeBtn = document.createElement("button");
    closeBtn.className = "close";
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
    const w = panel.offsetWidth;
    const h = panel.offsetHeight;
    x = Math.min(0, Math.max(startLeft + e.clientX - startX, w - window.innerWidth));
    y = Math.min(0, Math.max(startTop + e.clientY - startY, h - window.innerHeight));
    panel.style.transform = `translate(${x}px, ${y}px)`;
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
