"use client";

import { useState, useCallback, useRef, useEffect } from "react";

export type AsyncStatus = "idle" | "loading" | "success" | "error";

export interface AsyncState<T> {
  data: T | null;
  status: AsyncStatus;
  error: string | null;
  isLoading: boolean;
  isError: boolean;
  isSuccess: boolean;
  isIdle: boolean;
}

export interface UseAsyncReturn<T, Args extends unknown[] = unknown[]> extends AsyncState<T> {
  execute: (...args: Args) => Promise<T | null>;
  retry: () => void;
  reset: () => void;
}

/**
 * Generic async operation hook with loading/error/retry states.
 *
 * Usage:
 *   const { data, isLoading, isError, execute, retry } = useAsync(fetchSongs);
 *
 * Typed args:
 *   const search = useAsync(searchAll);       // execute(query: string)
 *   const save = useAsync(savePreferences);   // execute(moods, genres)
 *
 * When replacing mock with real API:
 * - This hook already handles loading, error, and retry
 * - Components using it get error states for free
 * - Swap the service function — the hook contract stays the same
 */
export function useAsync<T, Args extends unknown[] = unknown[]>(
  asyncFn: (...args: Args) => Promise<T>,
  options?: { immediate?: boolean; onError?: (err: string) => void }
): UseAsyncReturn<T, Args> {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    status: "idle",
    error: null,
    isLoading: false,
    isError: false,
    isSuccess: false,
    isIdle: true,
  });

  const fnRef = useRef(asyncFn);
  fnRef.current = asyncFn;

  const onErrorRef = useRef(options?.onError);
  onErrorRef.current = options?.onError;

  const lastArgs = useRef<Args>([] as unknown as Args);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const execute = useCallback(
    async (...args: Args): Promise<T | null> => {
      lastArgs.current = args;
      setState({
        data: null,
        status: "loading",
        error: null,
        isLoading: true,
        isError: false,
        isSuccess: false,
        isIdle: false,
      });

      try {
        const result = await fnRef.current(...args);
        if (!mountedRef.current) return null;

        setState({
          data: result,
          status: "success",
          error: null,
          isLoading: false,
          isError: false,
          isSuccess: true,
          isIdle: false,
        });
        return result;
      } catch (err) {
        if (!mountedRef.current) return null;

        const message = err instanceof Error ? err.message : "Unknown error";
        setState({
          data: null,
          status: "error",
          error: message,
          isLoading: false,
          isError: true,
          isSuccess: false,
          isIdle: false,
        });
        onErrorRef.current?.(message);
        return null;
      }
    },
    [] // stable — asyncFn and onError tracked via refs
  );

  const retry = useCallback(() => {
    execute(...lastArgs.current);
  }, [execute]);

  const reset = useCallback(() => {
    setState({
      data: null,
      status: "idle",
      error: null,
      isLoading: false,
      isError: false,
      isSuccess: false,
      isIdle: true,
    });
  }, []);

  useEffect(() => {
    if (options?.immediate) execute(...([] as unknown as Args));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { ...state, execute, retry, reset };
}
