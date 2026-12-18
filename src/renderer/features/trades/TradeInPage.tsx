/** @file TradeInPage.tsx
 * @brief Route entry for trade in.
 */
import TradeForm, { type TradeFormProps } from './TradeForm';

/** Supplies the trade direction to the shared entry form. */
export default function TradeInPage(props: TradeFormProps) {
  return <TradeForm {...props} direction="in" />;
}
