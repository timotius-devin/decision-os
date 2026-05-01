"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export function ResetButton() {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);

  async function handleReset() {
    if (!confirm) {
      setConfirm(true);
      setTimeout(() => setConfirm(false), 3000);
      return;
    }
    await fetch("/api/decisions", { method: "DELETE" });
    setConfirm(false);
    router.refresh();
  }

  return (
    <Button variant="destructive" size="sm" onClick={handleReset}>
      <Trash2 className="h-4 w-4 mr-2" />
      {confirm ? "Confirm delete all data?" : "Reset All Data"}
    </Button>
  );
}
