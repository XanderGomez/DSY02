/** @file TradeOutPage.tsx
 * @brief Route entry for trade out.
 */
import TradeForm, { type TradeFormProps } from './TradeForm';

/** Supplies the trade direction to the shared entry form. */
export default function TradeOutPage(props: TradeFormProps) {
  return <TradeForm {...props} direction="out" />;
}
