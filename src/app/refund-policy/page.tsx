import { redirect } from "next/navigation";

/**
 * The refund policy page previously described online payment refund processing.
 * Since the website no longer has an online payment system, this route redirects
 * to the main Terms & Policies page which contains the current consultation policy.
 */
export default function RefundPolicy() {
  redirect("/terms-and-policies");
}
