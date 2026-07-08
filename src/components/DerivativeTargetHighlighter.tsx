"use client";

import React from "react";

export function DerivativeTargetHighlighter() {
  React.useEffect(() => {
    const highlightTarget = () => {
      const id = window.location.hash.slice(1);
      if (!id) return;

      const target = document.getElementById(id);
      if (!target) return;

      target.scrollIntoView({ behavior: "smooth", block: "center" });
      target.classList.add("ring-2", "ring-amber-300", "border-amber-200", "bg-amber-50");
      window.setTimeout(() => {
        target.classList.remove("ring-2", "ring-amber-300", "border-amber-200", "bg-amber-50");
      }, 2600);
    };

    highlightTarget();
    window.addEventListener("hashchange", highlightTarget);
    return () => window.removeEventListener("hashchange", highlightTarget);
  }, []);

  return null;
}
