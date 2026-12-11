"use client";

// Opens the browser's print dialog (A4; 「PDFに保存」 is offered there too)
export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="tap flex items-center justify-center rounded-full bg-primary px-8 font-bold text-white hover:bg-primary-dark"
    >
      印刷する・PDFに保存
    </button>
  );
}
