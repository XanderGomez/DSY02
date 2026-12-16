const { test } = require('node:test');
const assert = require('node:assert/strict');
const { countCategoryTrades, rankTradeCategories } = require('../src/renderer/features/trades/tradeCategories.ts');

const categories = ['Cards', 'Games', 'Dice', 'Miniatures', 'Accessories'].map((name, order) => ({
  id: `category-${order}`, name, order, active: true,
}));
const receipt = (id, kind = 'Trade in', category = 'Historical name') => ({ categoryId: id, category, kind });

test('top three follow completed-trade frequency separately for each direction', () => {
  const transactions = [
    ...Array.from({ length: 4 }, () => receipt('category-4')),
    ...Array.from({ length: 3 }, () => receipt('category-3')),
    ...Array.from({ length: 2 }, () => receipt('category-2')),
    ...Array.from({ length: 5 }, () => receipt('category-1', 'Trade out')),
  ];
  const counts = countCategoryTrades(transactions, categories);
  assert.deepEqual(rankTradeCategories(categories, counts.in).slice(0, 3).map((entry) => entry.name), ['Accessories', 'Miniatures', 'Dice']);
  assert.deepEqual(rankTradeCategories(categories, counts.out).slice(0, 3).map((entry) => entry.name), ['Games', 'Cards', 'Dice']);
  assert.deepEqual(categories.map((entry) => entry.order), [0, 1, 2, 3, 4]);
});

test('category IDs survive renames and legacy receipts fall back to their recorded name', () => {
  const counts = countCategoryTrades([
    receipt('category-2', 'Trade in', 'Old dice name'),
    receipt(undefined, 'Trade in', 'Dice'),
    receipt('removed-id', 'Trade in', 'Dice'),
    receipt(undefined, 'Trade in', 'Unknown category'),
  ], categories);
  assert.equal(counts.in['category-2'], 2);
  assert.equal(counts.in['removed-id'], 1);
  assert.equal(Object.values(counts.in).reduce((sum, count) => sum + count, 0), 3);
  assert.equal(rankTradeCategories(categories, counts.in)[0].name, 'Dice');
});

test('ties and missing history use catalog order, and unavailable categories stay excluded', () => {
  assert.deepEqual(rankTradeCategories([...categories].reverse()).map((entry) => entry.name), categories.map((entry) => entry.name));
  const counts = { 'category-4': 9, 'category-3': 2, 'category-2': 2 };
  const available = categories.filter((entry) => entry.id !== 'category-4');
  assert.deepEqual(rankTradeCategories(available, counts).slice(0, 3).map((entry) => entry.name), ['Dice', 'Miniatures', 'Cards']);
  assert.deepEqual(rankTradeCategories([], counts), []);
});
