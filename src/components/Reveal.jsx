import React from "react";
import { useReveal } from "../lib/useReveal";

// A page section that fades in once when it scrolls into view.
export default function Reveal({ as: Tag = "section", className = "", children, ...rest }) {
  const ref = useReveal();
  return <Tag ref={ref} className={`reveal ${className}`.trim()} {...rest}>{children}</Tag>;
}
