import type { Metadata } from "next";
import { LegalDocPage, legalDocMetadata } from "@/components/legal-doc";

const DOC_PATH = "acceptable-user-policy";

export const metadata: Metadata = legalDocMetadata(DOC_PATH);

export default function Page() {
  return <LegalDocPage docPath={DOC_PATH} />;
}
