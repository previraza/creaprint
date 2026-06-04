"use client";

import { Navbar } from "@/components/navbar";
import { TemplateGallery } from "@/components/template-gallery";
import type { BrochureTemplate } from "@/lib/templates";
import { useRouter } from "next/navigation";
import { Suspense } from "react";

function TemplatesContent() {
  const router = useRouter();

  const handleSelectTemplate = (template: BrochureTemplate) => {
    router.push(`/editor/templates/${template.id}`);
  };

  return (
    <>
      <Navbar />
      <main className="h-full">
        <TemplateGallery onSelectTemplate={handleSelectTemplate} />
      </main>
    </>
  );
}

export default function TemplatesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          Chargement...
        </div>
      }
    >
      <TemplatesContent />
    </Suspense>
  );
}
