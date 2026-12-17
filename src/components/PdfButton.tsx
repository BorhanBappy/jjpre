'use client';

import { useEffect } from 'react';
import { FileDown } from 'lucide-react';

type Props = { title: string };

export default function PdfButton({ title }: Props) {
  // Runs for the button and for Ctrl+P: print in light theme, and use the doc
  // title as the page title because browsers suggest it as the PDF file name.
  useEffect(() => {
    const root = document.documentElement;
    let previous: { dark: boolean; title: string } | null = null;

    const before = () => {
      if (previous) return;
      previous = { dark: root.classList.contains('dark'), title: document.title };
      root.classList.remove('dark');
      document.title = title;
    };
    const after = () => {
      if (!previous) return;
      root.classList.toggle('dark', previous.dark);
      document.title = previous.title;
      previous = null;
    };

    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
      after();
    };
  }, [title]);

  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-1.5 rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
    >
      <FileDown className="h-4 w-4" />
      Save as PDF
    </button>
  );
}
