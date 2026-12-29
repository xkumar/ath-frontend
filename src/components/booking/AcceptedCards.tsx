import { Icon } from "@/icons/Icon";

const CARDS: [icon: string, name: string][] = [["brand-pay-visa", "Visa"], ["brand-pay-mastercard", "Mastercard"], ["brand-pay-amex", "American Express"], ["brand-pay-unionpay", "UnionPay"]];

/** The logos of the cards that are accepted (the booking form and the payment page show the same ones). The styling comes from the page that uses it. */
export function AcceptedCards() {
  return (
    <ul aria-label="Accepted cards">
      {CARDS.map(([icon, name]) => (
        <li key={icon}>
          <Icon name={icon} role="img" aria-hidden={false} aria-label={name} />
        </li>
      ))}
    </ul>
  );
}
