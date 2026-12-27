import {
  GM_addValueChangeListener,
  GM_getValue,
  GM_removeValueChangeListener,
  GM_setValue,
} from "$";

export function $persisted<T>(key: string, initialValue?: T) {
  let start = GM_getValue(key) ?? initialValue;

  let state = $state(start);

  $effect(() => {
    const listenerId = GM_addValueChangeListener(key, (name, _, newValue, remote) => {
      if (!remote) return;
      if (name === key) {
        state = newValue ?? initialValue;
      }
    });
    return () => GM_removeValueChangeListener(listenerId);
  });

  $effect(() => {
    GM_setValue(key, state);
  });

  return state;
}
