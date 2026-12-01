"use client";
import { Button } from "./ui";

export function PrintButton() {
  return (
    <Button variant="outline" onClick={() => window.print()}>Print</Button>
  );
}