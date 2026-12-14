/**
 * @file StoreSelection.tsx
 * @brief Source module for session functionality.
 */

import type { StoreLocation } from '../../../shared/contracts/staff';
import { storeBanner } from './session';

/**
 * StoreSelection provides a React UI component.
 * @param props Input values and callbacks; see the function signature.
 * @return The rendered React element.
 */
export default function StoreSelection({ stores, onSelect }: { stores: StoreLocation[]; onSelect: (store: StoreLocation) => void }) {
  return (
    <main className="px-4 pb-12 sm:px-6">
      <section className="mx-auto mt-8 max-w-3xl rounded-xl border border-emerald-200 bg-[#f3f8f1] p-5 shadow-sm sm:mt-12 sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-emerald-950 sm:text-3xl">Choose your store</h1>
        <p className="mt-2 text-sm text-stone-600">Select the location where you are working today.</p>
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          {stores.map((store) => (
            <button key={store.id} type="button" onClick={() => onSelect(store)} className="overflow-hidden rounded-lg border border-stone-300 bg-white text-left transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800">
              <span aria-hidden="true" className={`block h-3 ${storeBanner(store)}`} />
              <span className="block p-5">
                <span className="block text-base font-semibold text-emerald-950">{store.name}</span>
                <span className="mt-2 block text-sm text-stone-600">{store.address}</span>
                <span className="mt-1 block text-sm text-stone-600">{store.phone}</span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
