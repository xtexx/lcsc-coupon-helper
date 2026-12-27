import {
  GM_addValueChangeListener,
  GM_getValue,
  GM_removeValueChangeListener,
  GM_setValue,
} from "$";

export function usePersistentStore<T>(key: string, initialValue: T) {
  let state = $state<T>(GM_getValue(key) ?? initialValue);

  $effect.root(() => {
    $effect(() => {
      const listenerId = GM_addValueChangeListener(key, (name, _, newValue, remote) => {
        if (!remote) return;
        if (name === key) {
          state = newValue ?? initialValue;
        }
      });
      return () => GM_removeValueChangeListener(listenerId);
    });

    $effect(() => GM_setValue(key, state));
  });

  return {
    get value(): T {
      return state;
    },
    set value(v: T) {
      state = v;
    },
  };
}
