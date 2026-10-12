"use client";

import { useEffect, useState } from "react";
import { SpinnerEmpty } from "./SpinnerEmpty";

export default function Footer() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="w-full p-2 bg-white shadow-2xl">
      <p className="text-center text-sm">
        &copy; {year ?? ""} BASIC BANK LIMITED
      </p>
    </footer>
  );
}