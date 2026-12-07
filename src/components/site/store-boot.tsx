"use client";
import { useEffect } from "react";
import { hydrateStore } from "@/lib/store";

export function StoreBoot() {
  useEffect(() => {
    hydrateStore();
  }, []);
  return null;
}
