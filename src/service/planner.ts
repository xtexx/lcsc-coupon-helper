import { Product } from "./product.svelte";

type PlanOption = {
  tier: number;
  index: number;
  count: number;
  cost: number;
};

export type PurchasePlanItem = {
  product: Product;
  count: number;
  price: number;
};

export type PurchasePlan = {
  items: PurchasePlanItem[];
  totalPrice: number;
};

type PriceTier = {
  firstCount: number;
  skip: number;
  length: number;
  firstCost: number;
  step: number;
};

const MAX_PRICE_PRECISION = 6;

function decimalPlaces(value: number): number {
  const [mantissa, exponentText] = value.toString().toLowerCase().split("e");
  const fraction = mantissa.split(".")[1] ?? "";
  const exponent = exponentText ? Number(exponentText) : 0;
  return Math.max(0, fraction.length - exponent);
}

function buildTiers(product: Product, scale: number): PriceTier[] {
  const { minBuyCount, splitRatio, stockCount, maxBuyCount } = product.info;
  if (splitRatio <= 0) return [];
  const upper = Math.min(stockCount, maxBuyCount ?? Infinity);
  const table = product.info.discount ? product.info.discount.prices : product.info.prices;
  const tiers: PriceTier[] = [];
  for (const range of table) {
    const low = Math.max(range.minCount, minBuyCount, splitRatio, 1);
    const high = Math.min(range.maxCount ?? Infinity, upper);
    if (low > high) continue;
    const firstCount = Math.ceil(low / splitRatio) * splitRatio;
    if (firstCount > high) continue;
    const unitTicks = Math.round(range.price * scale);
    if (!Number.isFinite(unitTicks) || unitTicks <= 0) continue;
    tiers.push({
      firstCount,
      skip: splitRatio,
      length: Math.floor((high - firstCount) / splitRatio),
      firstCost: firstCount * unitTicks,
      step: splitRatio * unitTicks,
    });
  }
  return tiers;
}

function optionAt(tier: PriceTier, tierIndex: number, index: number): PlanOption {
  return {
    tier: tierIndex,
    index,
    count: tier.firstCount + index * tier.skip,
    cost: tier.firstCost + index * tier.step,
  };
}

function cheapOptionsFor(tiers: PriceTier[], limit: number): PlanOption[] {
  const options: PlanOption[] = [];
  for (let tierIndex = 0; tierIndex < tiers.length; tierIndex++) {
    const tier = tiers[tierIndex];
    const take = Math.min(limit, tier.length + 1);
    for (let index = 0; index < take; index++) options.push(optionAt(tier, tierIndex, index));
  }
  options.sort((a, b) => a.cost - b.cost || a.tier - b.tier || a.index - b.index);
  return options.slice(0, limit);
}

type CountArray = Uint8Array | Uint16Array | Uint32Array;

function createCounts(length: number, limit: number): CountArray {
  if (limit <= 0xff) return new Uint8Array(length);
  if (limit <= 0xffff) return new Uint16Array(length);
  return new Uint32Array(length);
}

function insertCopies(
  costs: Float64Array,
  count: number,
  limit: number,
  cost: number,
  copies: number,
): number {
  if (count >= limit && cost >= costs[limit - 1]) return count;
  let lo = 0;
  let hi = count;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >>> 1);
    if (costs[mid] <= cost) lo = mid + 1;
    else hi = mid;
  }
  const pos = lo;
  let take = copies;
  if (take > 1) {
    lo = 0;
    hi = pos;
    while (lo < hi) {
      const mid = lo + ((hi - lo) >>> 1);
      if (costs[mid] < cost) lo = mid + 1;
      else hi = mid;
    }
    take = Math.min(take, limit - lo);
  }
  const nextCount = Math.min(limit, count + take);
  costs.copyWithin(pos + take, pos, Math.max(pos, nextCount - take));
  costs.fill(cost, pos, Math.min(pos + take, nextCount));
  return nextCount;
}

function addTierCounts(
  previous: CountArray,
  next: CountArray,
  tier: PriceTier,
  target: number,
  limit: number,
) {
  const firstCost = tier.firstCost;
  if (firstCost >= target) return;
  const step = tier.step;
  const window = (tier.length + 1) * step;
  const residueCount = Math.min(step, target);
  for (let residue = 0; residue < residueCount; residue++) {
    const firstAdd = residue + Math.max(0, Math.ceil((firstCost - residue) / step)) * step;
    const firstRemove =
      residue + Math.max(0, Math.ceil((firstCost + window - residue) / step)) * step;
    let sum = 0;
    let state = firstAdd;
    const addOnlyEnd = Math.min(target, firstRemove);
    for (; state < addOnlyEnd; state += step) {
      sum += previous[state - firstCost];
      if (sum > 0) {
        const value = next[state] + sum;
        next[state] = value >= limit ? limit : value;
      }
    }
    for (; state < target; state += step) {
      sum += previous[state - firstCost] - previous[state - firstCost - window];
      if (sum > 0) {
        const value = next[state] + sum;
        next[state] = value >= limit ? limit : value;
      }
    }
  }
}

type Layer = {
  counts: CountArray;
  targetCosts: Float64Array;
  targetCount: number;
};

function findCostRange(costs: Float64Array, count: number, value: number) {
  let lo = 0;
  let hi = count;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >>> 1);
    if (costs[mid] < value) lo = mid + 1;
    else hi = mid;
  }
  if (lo === count || costs[lo] !== value) return [-1, 0] as const;
  const first = lo;
  hi = count;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >>> 1);
    if (costs[mid] <= value) lo = mid + 1;
    else hi = mid;
  }
  return [first, lo - first] as const;
}

export function findClosestPurchasePlans(
  products: Product[],
  targetPrice: number,
  planCount: number,
): PurchasePlan[] {
  const k = Math.floor(planCount);
  if (!Number.isFinite(k) || k <= 0 || products.length === 0) return [];

  let precision = 0;
  for (const product of products) {
    const table = product.info.discount ? product.info.discount.prices : product.info.prices;
    for (const range of table) {
      if (range.price > 0 && Number.isFinite(range.price)) {
        precision = Math.max(precision, decimalPlaces(range.price));
      }
    }
  }
  precision = Math.min(precision, MAX_PRICE_PRECISION);
  const scale = 10 ** precision;
  const target = Math.max(0, Math.ceil(targetPrice * scale - 1e-9 * scale));
  if (!Number.isFinite(target)) return [];

  const tiersList = products.map((product) => buildTiers(product, scale));
  const cheapOptions = tiersList.map((tiers) => cheapOptionsFor(tiers, k));

  const initialCounts = createCounts(target, k);
  if (target > 0) initialCounts[0] = 1;
  const initialTargetCosts = new Float64Array(target === 0 ? 1 : 0);
  const initialTargetCount = target === 0 ? 1 : 0;
  const layers: Layer[] = [
    { counts: initialCounts, targetCosts: initialTargetCosts, targetCount: initialTargetCount },
  ];
  const targetScratch = new Float64Array(k);

  for (let i = 0; i < products.length; i++) {
    const previous = layers[i];
    const tiers = tiersList[i];
    if (tiers.length === 0) {
      layers.push(previous);
      continue;
    }

    const counts = createCounts(target, k);
    counts.set(previous.counts);
    for (const tier of tiers) addTierCounts(previous.counts, counts, tier, target, k);

    const previousTargetCount = previous.targetCount;
    targetScratch.set(previous.targetCosts);
    let targetCount = previousTargetCount;

    if (targetCount < k || targetScratch[k - 1] > target) {
      const options = cheapOptions[i];
      const optionCount = options.length;
      if (optionCount > 0) {
        const cheapest = options[0].cost;
        for (let r = 0; r < previousTargetCount; r++) {
          const base = previous.targetCosts[r];
          if (targetCount === k && base + cheapest >= targetScratch[k - 1]) break;
          for (let o = 0; o < optionCount; o++) {
            const value = base + options[o].cost;
            if (targetCount === k && value >= targetScratch[k - 1]) break;
            targetCount = insertCopies(targetScratch, targetCount, k, value, 1);
          }
        }
      }

      outer: for (let state = 0; state < target; state++) {
        if (targetCount === k && targetScratch[k - 1] === target) break;
        const multiplicity = previous.counts[state];
        if (multiplicity === 0) continue;
        for (let t = 0; t < tiers.length; t++) {
          const tier = tiers[t];
          const firstCost = tier.firstCost;
          const step = tier.step;
          const tierLength = tier.length;
          const need = target - state;
          const start = need <= firstCost ? 0 : Math.ceil((need - firstCost) / step);
          if (start > tierLength) continue;
          const baseCost = state + firstCost;
          if (targetCount === k && baseCost + start * step >= targetScratch[k - 1]) continue;
          for (let index = start; index <= tierLength; index++) {
            const value = baseCost + index * step;
            if (targetCount === k && value >= targetScratch[k - 1]) break;
            targetCount = insertCopies(targetScratch, targetCount, k, value, multiplicity);
          }
          if (targetCount === k && targetScratch[k - 1] === target) break outer;
        }
      }
    }

    layers.push({
      counts,
      targetCosts: targetScratch.slice(0, targetCount),
      targetCount,
    });
  }

  function reconstructBelow(
    startLayer: number,
    startState: number,
    startRank: number,
    picked: (PlanOption | undefined)[],
  ) {
    let layer = startLayer;
    let state = startState;
    let rank = startRank;
    while (layer > 0) {
      const previous = layers[layer - 1];
      const productIndex = layer - 1;
      const skip = previous.counts[state];
      if (rank >= skip) {
        rank -= skip;
        const tiers = tiersList[productIndex];
        let found = false;
        for (let tierIndex = 0; tierIndex < tiers.length && !found; tierIndex++) {
          const tier = tiers[tierIndex];
          const maxIndex = Math.min(tier.length, Math.floor((state - tier.firstCost) / tier.step));
          for (let index = 0; index <= maxIndex; index++) {
            const previousState = state - tier.firstCost - index * tier.step;
            const count = previous.counts[previousState];
            if (rank < count) {
              picked[productIndex] = optionAt(tier, tierIndex, index);
              state = previousState;
              found = true;
              break;
            }
            rank -= count;
          }
        }
        if (!found) throw new Error("无法重构方案");
      }
      layer--;
    }
  }

  function reconstructTarget(
    startLayer: number,
    startRank: number,
    picked: (PlanOption | undefined)[],
  ) {
    let layer = startLayer;
    let rank = startRank;
    while (layer > 0) {
      const current = layers[layer];
      const previous = layers[layer - 1];
      const productIndex = layer - 1;
      const value = current.targetCosts[rank];
      const [currentFirst] = findCostRange(current.targetCosts, current.targetCount, value);
      rank -= currentFirst;
      const previousTargetCount = previous.targetCount;
      const [firstValue, valueCount] = findCostRange(
        previous.targetCosts,
        previousTargetCount,
        value,
      );
      if (rank < valueCount) {
        rank = firstValue + rank;
        layer--;
        continue;
      }
      rank -= valueCount;

      let handled = false;
      for (let previousRank = 0; previousRank < previousTargetCount; previousRank++) {
        const base = previous.targetCosts[previousRank];
        if (base > value) break;
        for (const option of cheapOptions[productIndex]) {
          const total = base + option.cost;
          if (total > value) break;
          if (total !== value) continue;
          if (rank === 0) {
            picked[productIndex] = option;
            rank = previousRank;
            handled = true;
            break;
          }
          rank--;
        }
        if (handled) break;
      }
      if (handled) {
        layer--;
        continue;
      }

      const tiers = tiersList[productIndex];
      for (let state = 0; state < target; state++) {
        const count = previous.counts[state];
        if (count === 0) continue;
        const cost = value - state;
        if (cost <= 0) continue;
        for (let tierIndex = 0; tierIndex < tiers.length; tierIndex++) {
          const tier = tiers[tierIndex];
          if (cost < tier.firstCost) continue;
          const diff = cost - tier.firstCost;
          if (diff % tier.step !== 0) continue;
          const index = diff / tier.step;
          if (index > tier.length) continue;
          if (rank < count) {
            picked[productIndex] = optionAt(tier, tierIndex, index);
            reconstructBelow(layer - 1, state, rank, picked);
            return;
          }
          rank -= count;
        }
      }
      throw new Error("无法重构方案");
    }
  }

  const finalLayer = layers[products.length];
  const results: PurchasePlan[] = [];
  const toPrice = (ticks: number) => Math.round((ticks * 100) / scale) / 100;
  for (let rank = 0; rank < finalLayer.targetCount; rank++) {
    const picked: (PlanOption | undefined)[] = Array.from({ length: products.length });
    reconstructTarget(products.length, rank, picked);
    const items: PurchasePlanItem[] = [];
    for (let i = 0; i < products.length; i++) {
      const option = picked[i];
      if (option)
        items.push({
          product: products[i],
          count: option.count,
          price: toPrice(option.cost),
        });
    }
    results.push({ items, totalPrice: toPrice(finalLayer.targetCosts[rank]) });
  }
  return results;
}
