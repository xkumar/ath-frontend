import type { Metadata } from "next";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { PayForm } from "@/components/pay/PayForm";
import { Icon } from "@/icons/Icon";
import { pageMeta } from "@/lib/seo";
import { getPayConfig } from "@/lib/pay";
import "../mockup-pages.css";

export const metadata: Metadata = pageMeta({ title: "Online Payment", description: "Make a secure card payment to Ace the Himalaya for your trip or services.", path: "/pay/", noindex: true });

export default async function PayPage() {
  const config = await getPayConfig();
  return (
    <main className="tp pg pay-page" id="top">
      <div className="tp-wrap">
        <Breadcrumb title="Online payment" />
        <header className="pg-head">
          <h1>Online payment</h1>
          <p className="ds-lead">Use this form to make secure payments using credit or debit cards, including VISA, MasterCard, UnionPay, and American Express.</p>
        </header>
        <div className="pay-wrap">
          {config ? (
            <PayForm config={config} />
          ) : (
            <p className="inq-err">The payment form is not available right now. Please try again shortly or contact us.</p>
          )}
          <aside className="pay-note">
            <Icon name="ui-lock" />
            <p>
              You will be taken to our bank&rsquo;s secure page to enter your card details. We never see or store your card number. The card processing fee is shown before you pay.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
