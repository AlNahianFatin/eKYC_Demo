"use client";
// import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

// const links = [
//   ["Home", "#home", "home"],
//   ["About", "#about", "profile"],
//   ["Education", "#education", "education"],
//   ["Skills", "#skills", "skills"],
//   ["Projects", "#projects", "projects"],
//   ["Experience", "#experience", "experience"],
//   ["Publications", "#publications", "publications"],
//   ["Contact", "#contact", "contact"],
// ];

// type NavData = {
//   profile: {
//     name: string;
//   } | null;

//   education: boolean;
//   skills: boolean;
//   projects: boolean;
//   experience: boolean;
//   publications: boolean;
// };

export default function Navbar() {
  return (
    <header className="fixed top-0 z-50 w-full px-3 pt-3">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl px-4 sm:px-5 bg-black/40 border-violet-400/50 border backdrop-blur-md">
      
      </nav>
    </header>
  );
}
