import { cacheUpdatedTime, updateCaches } from "./storage/caches.svelte";
import { createPanel } from "./ui/floating-window";
import MainPanel from "./ui/MainPanel.svelte";

if (cacheUpdatedTime.value === 0) await updateCaches();

createPanel("优惠券助手", MainPanel);
