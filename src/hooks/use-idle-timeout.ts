
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

const useIdleTimeout = (onIdle: () => void, idleTime = 1800000) => {
  const timeoutId = useRef<NodeJS.Timeout>();

  const resetTimer = useCallback(() => {
    if (timeoutId.current) {
        clearTimeout(timeoutId.current);
    }
    timeoutId.current = setTimeout(onIdle, idleTime);
  }, [onIdle, idleTime]);

  const handleEvent = useCallback(() => {
    resetTimer();
  }, [resetTimer]);

  useEffect(() => {
    // List of events that indicate user activity
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];

    // Add event listeners
    events.forEach(event => window.addEventListener(event, handleEvent));
    
    // Set initial timer
    resetTimer();

    // Cleanup
    return () => {
      if (timeoutId.current) {
        clearTimeout(timeoutId.current);
      }
      events.forEach(event => window.removeEventListener(event, handleEvent));
    };
  }, [handleEvent, resetTimer]);
};

export default useIdleTimeout;
