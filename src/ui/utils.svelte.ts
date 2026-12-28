const units = [
  [1, "秒"],
  // [60, "分钟"],
  // [3600, "小时"],
  // [86400, "天"],
] as const;

function formatRelativeTime(date: Date, now: number) {
  const elapsed = Math.max(0, now - date.getTime());
  let unit: number = 1;
  let label: string = "秒";
  for (const [seconds, name] of units) {
    if (elapsed >= seconds * 1000) {
      unit = seconds;
      label = name;
    }
  }
  const value = Math.floor(elapsed / (unit * 1000));
  return {
    text: `${value}${label}前`,
    delay: (value + 1) * unit * 1000 - elapsed,
  };
}

export function useRelativeTime(date: Date) {
  let now = $state(Date.now());

  $effect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const schedule = () => {
      const { delay } = formatRelativeTime(date, now);
      timer = setTimeout(
        () => {
          now = Date.now();
          schedule();
        },
        Math.max(delay, 1000),
      );
    };

    schedule();
    return () => clearTimeout(timer);
  });

  return () => formatRelativeTime(date, now).text;
}
