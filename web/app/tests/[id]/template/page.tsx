"use client";

import { use } from "react";
import TemplateEditor from "@/components/TemplateEditor";

export default function TemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <TemplateEditor testId={id} />;
}
