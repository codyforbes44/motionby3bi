import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import type { jsPDF as JsPDF } from "jspdf";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { jointsQuery, partsQuery, stepsQuery } from "@/lib/data";
import { buildPlanPdf } from "@/lib/export-pdf";

/** Returns a function that downloads the plan PDF (jspdf is loaded in the browser only). */
export function usePdfExport() {
  const lib = useRef<typeof JsPDF | null>(null);
  useEffect(() => { import("jspdf").then((m) => { lib.current = m.jsPDF; }); }, []);
  const parts = useQuery(partsQuery).data ?? [];
  const steps = useQuery(stepsQuery).data ?? [];
  const joints = useQuery(jointsQuery).data ?? [];
  return () => {
    if (!lib.current) { toast("PDF tools still loading, try again in a second."); return; }
    buildPlanPdf(lib.current, parts, steps, joints).save("humanoid-build-plan.pdf");
  };
}

export function ExportButton({ className = "" }: { className?: string }) {
  const run = usePdfExport();
  return <Button className={`h-11 md:h-9 ${className}`} onClick={run}><Download /> Export plan PDF</Button>;
}
