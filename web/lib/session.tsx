"use client";

import { createContext, useContext } from "react";
import type { Schemas } from "./api";

export type Me = Schemas["MeOut"];

export const MeContext = createContext<{ me: Me | null; setMe: (m: Me | null) => void }>({
  me: null,
  setMe: () => {},
});

export const useMe = () => useContext(MeContext);
