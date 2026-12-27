import { mount } from "svelte";

import { createFloatingWindow } from "./ui/floating-window";
import MainPanel from "./ui/MainPanel.svelte";
import { createShadowRoot } from "./ui/ui";

const { panel, body } = createFloatingWindow({ title: "优惠券助手" });
const { host, root } = createShadowRoot({ fixed_position: true });
document.body.append(host);
root.append(panel);

mount(MainPanel, { target: body });
