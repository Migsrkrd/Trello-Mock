import { useCallback, useRef } from 'react';

const SCROLL_SPEED = 10;
const SCROLL_THRESHOLD = 60;

export function useAutoScroll() {
  const scrollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopScroll = useCallback(() => {
    if (scrollRef.current) {
      clearInterval(scrollRef.current);
      scrollRef.current = null;
    }
  }, []);

  const handleAutoScroll = useCallback(
    (clientX: number, clientY: number, container: HTMLElement | null) => {
      stopScroll();

      if (!container) return;

      const rect = container.getBoundingClientRect();
      let scrollX = 0;
      let scrollY = 0;

      if (clientX - rect.left < SCROLL_THRESHOLD) {
        scrollX = -SCROLL_SPEED;
      } else if (rect.right - clientX < SCROLL_THRESHOLD) {
        scrollX = SCROLL_SPEED;
      }

      if (clientY - rect.top < SCROLL_THRESHOLD) {
        scrollY = -SCROLL_SPEED;
      } else if (rect.bottom - clientY < SCROLL_THRESHOLD) {
        scrollY = SCROLL_SPEED;
      }

      if (scrollX !== 0 || scrollY !== 0) {
        scrollRef.current = setInterval(() => {
          container.scrollLeft += scrollX;
          container.scrollTop += scrollY;
        }, 16);
      }
    },
    [stopScroll]
  );

  return { handleAutoScroll, stopScroll };
}
