import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import type { jsPDF as JsPDF } from "jspdf";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { jointsQuery, partsQuery, stepsQuery } from "@/lib/data";
import { buildPlanPdf } from "@/lib/export-pdf";

export function ExportButton() {
  const lib = useRef<typeof JsPDF | null>(null);
  useEffect(() => { import("jspdf").then((m) => { lib.current = m.jsPDF; }); }, []);
  const parts = useQuery(partsQuery).data ?? [];
  const steps = useQuery(stepsQuery).data ?? [];
  const joints = useQuery(jointsQuery).data ?? [];
  return (
    <Button onClick={() => { if (lib.current) buildPlanPdf(lib.current, parts, steps, joints).save("humanoid-build-plan.pdf"); }}>
      <Download /> Export plan PDF
    </Button>
  );
}
