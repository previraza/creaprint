"use client";

import { Navbar } from "@/components/navbar";

export default function EditorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main className="h-full">{children}</main>
    </>
  );
}
