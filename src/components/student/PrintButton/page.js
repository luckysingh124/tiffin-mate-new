'use client';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/page';
export default function PrintButton() {
  return (
    <Button variant="secondary" icon={Printer} onClick={() => window.print()} className="no-print">
      Print or save PDF
    </Button>
  );
}
