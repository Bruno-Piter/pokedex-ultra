"use client";

import { useEffect, useRef } from "react";

type CloseWatcherLike = { onclose: (() => void) | null; destroy: () => void };

/**
 * Makes Android's back gesture close an open sheet instead of leaving the page.
 * Browsers without CloseWatcher keep their normal back behavior.
 */
export function useCloseOnBack(open: boolean, onClose: () => void) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    const { CloseWatcher } = window as Window & { CloseWatcher?: new () => CloseWatcherLike };
    if (!open || !CloseWatcher) return;
    const watcher = new CloseWatcher();
    watcher.onclose = () => close.current();
    return () => watcher.destroy();
  }, [open]);
}
