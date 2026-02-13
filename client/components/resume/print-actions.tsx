"use client";

export function PrintActions() {
  return (
    <div className="no-print mb-8 p-4 bg-slate-100 rounded-lg flex justify-between items-center shadow-sm">
      <p className="text-sm font-medium text-slate-600">
        Esta é a visualização de impressão. Clique no botão ao lado ou use{" "}
        <kbd className="bg-white border rounded px-1.5 py-0.5 font-mono text-xs">Ctrl+P</kbd>.
      </p>
      <button
        onClick={() => window.print()}
        className="bg-blue-600 text-white px-4 py-2 rounded font-bold text-sm hover:bg-blue-700 transition-colors cursor-pointer"
      >
        Imprimir / Salvar PDF
      </button>
    </div>
  );
}
