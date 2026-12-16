/**
 * @file TradeInPage.tsx
 * @brief Source module for trades functionality.
 */

import { useRef, useState, type FormEvent } from 'react';
import TradeAccountContext, { type TradePageProps } from './TradeAccountContext';
import AmountInput from './AmountInput';
import { rankTradeCategories, type CategoryTradeCounts } from './tradeCategories';

const fieldClass = 'mt-2 block w-full rounded-md border border-emerald-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20';
const buttonClass = 'rounded-md bg-emerald-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800';
/**
 * @brief filterClass performs a documented application operation.
 * @param selected Input value used or supplied to filterClass.
 * @return The operation-specific result, UI output, or no value as defined by the signature.
 */
function filterClass(selected: boolean) {
  return `min-h-11 rounded-md border px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 ${selected ? 'border-emerald-800 bg-emerald-800 text-white' : 'border-emerald-200 bg-white text-emerald-950 hover:bg-emerald-100'}`;
}

/**
 * TradeInPage provides a React UI component.
 * @param props Input values and callbacks; see the function signature.
 * @return The rendered React element.
 */
export default function TradeInPage({ customer, onSubmit, categories, categoryTradeCounts = {} }: TradePageProps & { categoryTradeCounts?: CategoryTradeCounts }) {
  const [category, setCategory] = useState('');
  const [showMoreCategories, setShowMoreCategories] = useState(false);
  const [categoryQuery, setCategoryQuery] = useState('');
  // Each page receives counts for its own trade direction only.
  const rankedCategories = rankTradeCategories(categories, categoryTradeCounts);
  const selectedCategory = categories.find((entry) => entry.id === category);
  const topCategories = rankedCategories.slice(0, 3);
  const moreCategories = rankedCategories.slice(3);
  const categoryTerm = categoryQuery.trim().toLowerCase();
  const filteredCategories = moreCategories.filter((entry) => entry.name.toLowerCase().includes(categoryTerm));
  const [itemName, setItemName] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [posTransactionId, setPosTransactionId] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const submitted = useRef(false);
/**
 * @brief clearSelection provides the implementation of this operation.
 * @return The operation result or a resolved UI element.
 */
  function clearSelection() {
    setError('');
  }

/**
 * @brief submitTrade provides the implementation of this operation.
 * @param event Input value or dependency used by submitTrade.
 * @return The operation result or a resolved UI element.
 */
  async function submitTrade(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitted.current) return;
    submitted.current = true;
    setSaving(true);
    try {
      if (!selectedCategory) throw new Error('Choose an available category.');
      await onSubmit({ category: selectedCategory.name, categoryId: selectedCategory.id, item: itemName, description, amount, posTransactionId });
    } catch (cause) {
      submitted.current = false;
      setSaving(false);
      setError(cause instanceof Error ? cause.message : 'Unable to record this trade.');
    }
  }

/**
 * @brief resetForm provides the implementation of this operation.
 * @return The operation result or a resolved UI element.
 */
  function resetForm() {
    setCategory('');
    setShowMoreCategories(false);
    setCategoryQuery('');
    setItemName('');
    setDescription('');
    setAmount('');
    setPosTransactionId('');
    clearSelection();
  }

  return (
    <main className="bg-[#e6f0e5] pb-12 text-stone-900">
      <section className="mx-auto mt-8 w-full max-w-3xl rounded-xl border border-emerald-200 bg-[#f3f8f1] p-5 shadow-sm sm:mt-12 sm:p-8">
        <TradeAccountContext customer={customer} />
        <h1 className="text-2xl font-semibold tracking-tight text-emerald-950 sm:text-3xl">Trade in</h1>
        <p className="mt-2 text-sm text-stone-600">Describe the item the customer is trading in and enter the store credit offered.</p>
        <form className="mt-7" onSubmit={submitTrade}>
          <fieldset className="mt-4">
            <legend className="text-sm font-medium text-emerald-950">Category <span className="text-red-700">*</span></legend>
            <p className="mt-2 text-sm text-stone-600">Choose the item type from the available categories.</p>
            {!categories.length && <p role="status" className="mt-3 text-sm text-stone-600">No trade categories are available. Ask your manager to add one.</p>}
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {topCategories.map((value) => <button type="button" key={value.id} className={filterClass(category === value.id)} aria-pressed={category === value.id} onClick={() => { setCategory(value.id); clearSelection(); }}>{value.name}</button>)}
            </div>
            <button type="button" className="mt-2 rounded px-2 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2" aria-expanded={showMoreCategories} aria-controls="more-trade-in-categories" onClick={() => setShowMoreCategories((current) => !current)}>{showMoreCategories ? 'Show less' : 'Show more'}</button>
            <div id="more-trade-in-categories" hidden={!showMoreCategories}>
              <label className="mt-2 block text-sm font-medium text-emerald-950" htmlFor="trade-in-category-search">Filter more categories</label>
              <input id="trade-in-category-search" className={fieldClass} type="search" placeholder="Type a category name" value={categoryQuery} onChange={(event) => setCategoryQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') event.preventDefault(); }} />
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {filteredCategories.map((value) => <button type="button" key={value.id} className={filterClass(category === value.id)} aria-pressed={category === value.id} onClick={() => { setCategory(value.id); clearSelection(); }}>{value.name}</button>)}
              </div>
              <p role="status" className="mt-2 text-sm text-stone-600">{filteredCategories.length === 0 ? 'No matching categories.' : categoryTerm ? `${filteredCategories.length} matching ${filteredCategories.length === 1 ? 'category' : 'categories'}` : ''}</p>
            </div>
            {moreCategories.some((entry) => entry.id === category) && (!showMoreCategories || !filteredCategories.some((entry) => entry.id === category)) && <p className="mt-2 text-sm text-emerald-900">Selected: {selectedCategory?.name}</p>}
          </fieldset>
          <label className="mt-6 block text-sm font-medium text-emerald-950" htmlFor="trade-in-item-name">Item name <span className="text-red-700">*</span></label>
          <input id="trade-in-item-name" className={fieldClass} required maxLength={200} placeholder="Enter the item being traded in" value={itemName} onChange={(event) => { setItemName(event.target.value); clearSelection(); }} />
          <label className="mt-5 block text-sm font-medium text-emerald-950" htmlFor="trade-in-description">Condition / notes <span className="font-normal text-stone-500">(optional)</span></label>
          <textarea id="trade-in-description" className={fieldClass} rows={3} maxLength={2000} placeholder="Condition, edition, missing pieces, or other details about the item" value={description} onChange={(event) => { setDescription(event.target.value); clearSelection(); }} />
          <label className="mt-5 block text-sm font-medium text-emerald-950" htmlFor="trade-in-credit-amount">Store credit offered (USD) <span className="text-red-700">*</span></label>
          <AmountInput id="trade-in-credit-amount" describedBy="trade-in-credit-amount-help" value={amount} onChange={(value) => { setAmount(value); clearSelection(); }} />
          <p id="trade-in-credit-amount-help" className="mt-2 text-xs text-stone-600">Enter the employee-determined store credit for accepting this item, in dollars and cents.</p>
          <label className="mt-5 block text-sm font-medium text-emerald-950" htmlFor="trade-in-pos-transaction-id">POS transaction ID <span className="text-red-700">*</span></label>
          <input id="trade-in-pos-transaction-id" name="posTransactionId" className={fieldClass} type="text" required maxLength={200} placeholder="Enter the related POS transaction ID" aria-describedby="trade-in-pos-transaction-id-help" value={posTransactionId} onChange={(event) => { setPosTransactionId(event.target.value); clearSelection(); }} />
          <p id="trade-in-pos-transaction-id-help" className="mt-2 text-xs text-stone-600">Reference the POS transaction associated with this trade in.</p>
          {saving && <p role="status">Saving trade…</p>}
          {error && <p className="mt-4 text-sm text-red-700" role="alert">{error}</p>}
          <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-emerald-200 pt-5">
            <button className="rounded-md px-4 py-2.5 text-sm font-medium text-emerald-900 hover:bg-emerald-100 focus-visible:outline-2" type="button" onClick={resetForm}>Clear form</button>
            <button className={buttonClass} type="submit" disabled={saving || !selectedCategory}>Issue credit</button>
          </div>
        </form>
      </section>
    </main>
  );
}
