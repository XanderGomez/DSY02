/**
 * @file TradeAccountContext.tsx
 * @brief Source module for trades functionality.
 */

import type { TradeFields } from '../../../shared/contracts/credit';
import type { TradeCategory } from '../../../shared/contracts/staff';
import type { CustomerAccountDetails } from '../customers/CustomerAccount';

/**
 * @brief Public data contract: TradePageProps.
 */
export type TradePageProps = {
  customer: CustomerAccountDetails;
  categories: TradeCategory[];
  onSubmit: (fields: TradeFields) => Promise<void>;
};

/**
 * TradeAccountContext provides a React UI component.
 * @param props Input values and callbacks; see the function signature.
 * @return The rendered React element.
 */
export default function TradeAccountContext({ customer }: Pick<TradePageProps, 'customer'>) {
  return (
    <div className="mb-6 border-b border-emerald-200 pb-5">
      <p className="break-words text-sm text-stone-600">
        <span className="font-semibold text-emerald-950">{customer.name || customer.phone}</span>
        {' · Available credit: '}{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(customer.balanceCents / 100)}
      </p>
    </div>
  );
}
