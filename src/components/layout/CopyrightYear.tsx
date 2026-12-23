"use client";

import { useEffect, useState } from "react";

export default function CopyrightYear() {
  const [year, setYear] = useState(2026);

  useEffect(() => {
    const current = new Date().getFullYear();
    if (current !== year) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setYear(current);
    }
  }, [year]);

  return <>{year}</>;
}
