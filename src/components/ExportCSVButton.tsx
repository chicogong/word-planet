"use client";

import React from "react";
import { RootDerivative } from "@/lib/roots";

interface ExportCSVButtonProps {
  rootId: string;
  derivatives: RootDerivative[];
}

export function ExportCSVButton({ rootId, derivatives }: ExportCSVButtonProps) {
  const handleExportCSV = () => {
    if (!derivatives || derivatives.length === 0) return;
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
      + "单词,含义,拆解\n"
      + derivatives.map(d => `${d.word},"${d.meaning}","${d.breakdown.map(b => b.text + '(' + (b.meaning || '') + ')').join(' + ')}"`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${rootId}_anki_flashcards.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button 
      onClick={handleExportCSV}
      className="px-4 py-2 bg-white text-teal-600 font-medium text-sm rounded-full border border-teal-100 hover:bg-teal-50 transition-colors shadow-sm flex items-center gap-2"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
      导出 Anki 卡片
    </button>
  );
}
