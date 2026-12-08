import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { TALLY_ACCOUNT_DELETION_FORM_ID } from "@/config/site";
import { AccountDeletion } from "./account-deletion";

export const metadata: Metadata = buildMetadata({
  pathname: "/account-deletion/",
  pageTitle: "Account Deletion",
  description: "Request deletion of your OZQR account.",
});

export default function Page() {
  return <AccountDeletion tallyFormId={TALLY_ACCOUNT_DELETION_FORM_ID} />;
}
