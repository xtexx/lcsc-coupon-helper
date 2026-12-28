import { cacheUpdatedTime, updateCaches } from "./storage/caches.svelte";
import { createPanel } from "./ui/floating-window";
import MainPanel from "./ui/MainPanel.svelte";
import { currentPageType } from "./ui/ui";

if (cacheUpdatedTime.value === 0) await updateCaches();

if (currentPageType !== null) {
  createPanel("优惠券助手", MainPanel);
}
