import type { Metadata } from "next";
import { loadLegalDoc, findLegalDocMeta } from "@/lib/legal-docs";
import { buildMetadata } from "@/lib/seo";

interface LegalDocPageProps {
  docPath: string;
}

/** Metadata for a legal page: "OZQR PAYMENTS WEBSITE | PRIVACY POLICY", as the old site produced. */
export function legalDocMetadata(docPath: string): Metadata {
  const meta = findLegalDocMeta(docPath);
  return buildMetadata({
    pathname: `/${meta.path}/`,
    pageTitle: meta.title,
    description: `OZQR ${meta.title.toLowerCase()}`,
  });
}

/**
 * Server component: the markdown is rendered to HTML at build time, so the
 * full document is in the static HTML that crawlers read (the old site fetched
 * it client-side and showed a skeleton/"Error" instead).
 */
export function LegalDocPage({ docPath }: LegalDocPageProps) {
  const doc = loadLegalDoc(docPath);
  return (
    <main className="container w-full px-4 h-auto py-10 lg:px-20">
      <h1 className="text-2xl font-bold mb-6">{doc.title}</h1>
      {/* First-party content committed to this repo (content/legal), rendered at build time. */}
      <article className="legal-content" dangerouslySetInnerHTML={{ __html: doc.html }} />
    </main>
  );
}
