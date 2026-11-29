"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "./api";

/** Load one JSON path. Null path waits. Shows the server message on failure. */
export function useLoad<T>(path: string | null, failure = "Could not load this"): { data: T | null; error: string; loading: boolean } {
  const [state, setState] = useState<{ path: string | null; data: T | null; error: string }>({ path: null, data: null, error: "" });
  useEffect(() => {
    if (path === null) return;
    let live = true;
    api
      .get<T>(path)
      .then((data) => live && setState({ path, data, error: "" }))
      .catch((e) => live && setState((old) => ({ path, data: old.data, error: e instanceof ApiError ? e.message : failure })));
    return () => {
      live = false;
    };
  }, [path, failure]);
  // While a new path loads, the older data stays on screen (so filters keep focus). `loading` says so.
  return { data: state.data, error: state.path === path ? state.error : "", loading: path !== null && state.path !== path };
}
