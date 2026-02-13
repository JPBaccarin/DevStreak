"use client";

import dynamic from "next/dynamic";

const PrintViewContent = dynamic(() => import("@/components/resume/print-view").then((mod) => mod.PrintView), {
  ssr: false,
});

interface ClientPrintWrapperProps {
  userData: any;
  profile: any;
  education: any[];
  projects: any[];
  skills: any[];
  languages: any[];
}

export function ClientPrintWrapper(props: ClientPrintWrapperProps) {
  return <PrintViewContent {...props} />;
}
