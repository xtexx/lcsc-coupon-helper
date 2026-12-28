import assert from "node:assert/strict";
import { after, before, test } from "node:test";

import { createServer } from "vite";

const SCALE = 1_000_000;

let server;
let Product;
let findClosestPurchasePlans;

before(async () => {
    server = await createServer({
        server: { middlewareMode: true, hmr: false },
        appType: "custom",
        logLevel: "error",
    });
    ({ Product } = await server.ssrLoadModule("/src/service/product.svelte.ts"));
    ({ findClosestPurchasePlans } = await server.ssrLoadModule("/src/service/planner.ts"));
});

after(async () => {
    await server?.close();
});

function makeProduct({
    id = "P",
    minBuyCount = 1,
    splitRatio = 1,
    stockCount = 100,
    maxBuyCount,
    prices = [{ minCount: 1, price: 1 }],
    discount,
} = {}) {
    const toRanges = (ranges) =>
        ranges.map(({ minCount, maxCount, price }) => ({
            minCount,
            maxCount,
            discount: 100,
            price,
        }));
    return new Product({
        spn: id,
        name: id,
        mpn: id,
        isMro: false,
        mayUseCoupon: true,
        stockCount,
        splitRatio,
        minBuyCount,
        maxBuyCount,
        prices: toRanges(prices),
        discount: discount && {
            activityName: "test",
            prices: toRanges(discount),
        },
    });
}

function bruteOptions(product) {
    const { minBuyCount, splitRatio, stockCount, maxBuyCount } = product.info;
    const upper = Math.min(stockCount, maxBuyCount ?? Infinity);
    const start = Math.ceil(Math.max(minBuyCount, splitRatio, 1) / splitRatio) * splitRatio;
    const table = product.info.discount ? product.info.discount.prices : product.info.prices;
    const options = [];
    for (let count = start; count <= upper; count += splitRatio) {
        const range = table.find(
            (range) => count >= range.minCount && count <= (range.maxCount ?? Infinity),
        );
        if (!range) continue;
        options.push({ count, ticks: count * Math.round(range.price * SCALE) });
    }
    return options;
}

function brutePlans(products, targetPrice, k) {
    const targetTicks = Math.max(0, Math.ceil(targetPrice * SCALE - 1e-9 * SCALE));
    const options = products.map(bruteOptions);
    const plans = [];
    const counts = Array(products.length).fill(0);
    function walk(index, total) {
        if (index === products.length) {
            if (total >= targetTicks) plans.push({ ticks: total, counts: [...counts] });
            return;
        }
        counts[index] = 0;
        walk(index + 1, total);
        for (const option of options[index]) {
            counts[index] = option.count;
            walk(index + 1, total + option.ticks);
        }
        counts[index] = 0;
    }
    walk(0, 0);
    plans.sort((a, b) => a.ticks - b.ticks);
    return plans.slice(0, Math.max(0, Math.floor(k)));
}

function readPlan(plan, products, optionsByProduct) {
    assert.ok(plan.items.length <= products.length);
    const counts = Array(products.length).fill(0);
    let ticks = 0;
    for (const item of plan.items) {
        const index = products.indexOf(item.product);
        assert.notEqual(index, -1);
        assert.equal(counts[index], 0);
        const option = optionsByProduct[index].find((option) => option.count === item.count);
        assert.ok(option, `非法购买数量${item.count}`);
        counts[index] = item.count;
        ticks += option.ticks;
        assert.equal(item.price, Math.round((option.ticks * 100) / SCALE) / 100);
    }
    return { ticks, counts };
}

function assertMatchesBrute(products, targetPrice, k, label = "") {
    const actual = findClosestPurchasePlans(products, targetPrice, k);
    const expected = brutePlans(products, targetPrice, k);
    const optionsByProduct = products.map(bruteOptions);
    assert.equal(actual.length, expected.length, `${label}方案数量不一致`);
    const reads = actual.map((plan) => {
        const read = readPlan(plan, products, optionsByProduct);
        assert.equal(
            plan.totalPrice,
            Math.round((read.ticks * 100) / SCALE) / 100,
            `${label}总价舍入错误`,
        );
        return read;
    });
    for (let i = 1; i < reads.length; i++) {
        assert.ok(reads[i - 1].ticks <= reads[i].ticks, `${label}方案未按总价排序`);
    }
    const actualTicks = reads.map((read) => read.ticks).sort((a, b) => a - b);
    assert.deepEqual(
        actualTicks,
        expected.map((plan) => plan.ticks),
        `${label}方案总价不一致`,
    );
    const actualCounts = reads.map((read) => read.counts.join(","));
    assert.equal(new Set(actualCounts).size, actualCounts.length, `${label}返回了重复方案`);
    return actual;
}

function randomInt(rng, min, max) {
    return min + Math.floor(rng() * (max - min + 1));
}

function pick(rng, values) {
    return values[randomInt(rng, 0, values.length - 1)];
}

function mulberry32(seed) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let value = state;
        value = Math.imul(value ^ (value >>> 15), value | 1);
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
}

function randomPrice(rng) {
    const factor = 10 ** pick(rng, [0, 1, 2, 2, 3, 4]);
    return Math.max(1, Math.round((0.05 + rng() * 2) * factor)) / factor;
}

function randomTiers(rng, stockCount) {
    const first = { minCount: 1, price: randomPrice(rng) };
    if (stockCount > 1 && rng() < 0.5) {
        const boundary = randomInt(rng, 1, stockCount - 1);
        return [
            { ...first, maxCount: boundary },
            { minCount: boundary + 1, price: randomPrice(rng) },
        ];
    }
    return [first];
}

test("优先使用discount.prices，并按数量选档", () => {
    const product = makeProduct({
        stockCount: 10,
        prices: [
            { minCount: 1, maxCount: 5, price: 2 },
            { minCount: 6, price: 1.5 },
        ],
        discount: [
            { minCount: 1, maxCount: 5, price: 1.2 },
            { minCount: 6, price: 1 },
        ],
    });
    const plans = findClosestPurchasePlans([product], 5, 3);
    assert.deepEqual(
        plans.map((plan) => [plan.totalPrice, plan.items[0].count]),
        [
            [6, 5],
            [6, 6],
            [7, 7],
        ],
    );
    assertMatchesBrute([product], 5, 3, "折扣价格");
});

test("价格精度最多保留六位小数，输出按分四舍五入", () => {
    const product = makeProduct({
        stockCount: 5,
        prices: [{ minCount: 1, price: 0.3333337 }],
    });
    const plans = findClosestPurchasePlans([product], 0.9, 2);
    assert.deepEqual(
        plans.map((plan) => [plan.totalPrice, plan.items[0].count]),
        [
            [1, 3],
            [1.33, 4],
        ],
    );
    assertMatchesBrute([product], 0.9, 2, "价格精度");
});

test("商品行价格与方案总价分别四舍五入", () => {
    const first = makeProduct({
        id: "A",
        stockCount: 1,
        prices: [{ minCount: 1, price: 0.333333 }],
    });
    const second = makeProduct({
        id: "B",
        stockCount: 1,
        prices: [{ minCount: 1, price: 0.333333 }],
    });
    const [plan] = findClosestPurchasePlans([first, second], 0.6, 1);
    assert.equal(plan.totalPrice, 0.67);
    assert.deepEqual(
        plan.items.map((item) => item.price),
        [0.33, 0.33],
    );
});

test("数量按splitRatio递增，并受最小起订、库存和最大购买量限制", () => {
    const stepped = makeProduct({
        minBuyCount: 3,
        splitRatio: 2,
        stockCount: 9,
        prices: [{ minCount: 1, price: 1 }],
    });
    assert.deepEqual(
        findClosestPurchasePlans([stepped], 5, 3).map((plan) => [
            plan.totalPrice,
            plan.items[0].count,
        ]),
        [
            [6, 6],
            [8, 8],
        ],
    );

    const limited = makeProduct({
        stockCount: 10,
        maxBuyCount: 4,
        prices: [{ minCount: 1, price: 1 }],
    });
    assert.deepEqual(
        findClosestPurchasePlans([limited], 3, 5).map((plan) => plan.totalPrice),
        [3, 4],
    );

    const outOfStock = makeProduct({
        minBuyCount: 5,
        stockCount: 2,
        prices: [{ minCount: 1, price: 1 }],
    });
    assert.deepEqual(findClosestPurchasePlans([outOfStock], 0.01, 3), []);
});

test("目标金额向上取整到计算刻度", () => {
    const product = makeProduct({
        stockCount: 20,
        prices: [{ minCount: 1, price: 0.1 }],
    });
    const plans = findClosestPurchasePlans([product], 1.001, 2);
    assert.deepEqual(
        plans.map((plan) => [plan.totalPrice, plan.items[0].count]),
        [
            [1.1, 11],
            [1.2, 12],
        ],
    );
});

test("保留并列方案的重数，方案不足时全部返回", () => {
    const products = ["A", "B", "C"].map((id) =>
        makeProduct({ id, stockCount: 1, prices: [{ minCount: 1, price: 1 }] }),
    );
    const plans = findClosestPurchasePlans(products, 2, 10);
    assert.deepEqual(
        plans.map((plan) => plan.totalPrice),
        [2, 2, 2, 3],
    );
    assert.deepEqual(
        plans.map((plan) => plan.items.length),
        [2, 2, 2, 3],
    );
    assertMatchesBrute(products, 2, 10, "并列方案");
});

test("空输入和无可用购买选项返回空数组", () => {
    const normal = makeProduct();
    assert.deepEqual(findClosestPurchasePlans([], 1, 3), []);
    assert.deepEqual(findClosestPurchasePlans([normal], 1, 0), []);
    assert.deepEqual(findClosestPurchasePlans([normal], 1, -1), []);
    assert.deepEqual(findClosestPurchasePlans([makeProduct({ stockCount: 0 })], 1, 3), []);
    assert.deepEqual(findClosestPurchasePlans([makeProduct({ splitRatio: 0 })], 1, 3), []);
});

test("大库存不会枚举全部购买数量", () => {
    const product = makeProduct({
        stockCount: 1_000_000,
        prices: [{ minCount: 1, price: 0.01 }],
    });
    const plans = findClosestPurchasePlans([product], 1000, 3);
    assert.deepEqual(
        plans.map((plan) => [plan.totalPrice, plan.items[0].count]),
        [
            [1000, 100000],
            [1000.01, 100001],
            [1000.02, 100002],
        ],
    );
});

test("随机数据与暴力枚举一致", () => {
    const rng = mulberry32(0x1234abcd);
    for (let caseIndex = 0; caseIndex < 160; caseIndex++) {
        const products = [];
        const productCount = randomInt(rng, 1, 4);
        for (let i = 0; i < productCount; i++) {
            const splitRatio = pick(rng, [1, 1, 2, 3, 5]);
            const minBuyCount = splitRatio * randomInt(rng, 1, 3);
            const stockCount = randomInt(rng, 1, 10);
            const maxBuyCount =
                rng() < 0.3
                    ? splitRatio *
                      randomInt(rng, minBuyCount / splitRatio, minBuyCount / splitRatio + 3)
                    : undefined;
            products.push(
                makeProduct({
                    id: `R${i}`,
                    minBuyCount,
                    splitRatio,
                    stockCount,
                    maxBuyCount,
                    prices: randomTiers(rng, stockCount),
                    discount: rng() < 0.35 ? randomTiers(rng, stockCount) : undefined,
                }),
            );
        }
        const targetFactor = 10 ** pick(rng, [0, 1, 2, 2, 3]);
        const targetPrice = Math.max(
            0.01,
            Math.round((0.01 + rng() * 3) * targetFactor) / targetFactor,
        );
        const k = randomInt(rng, 1, 5);
        const label = `随机用例${caseIndex},seed=0x1234abcd`;
        try {
            assertMatchesBrute(products, targetPrice, k, label);
        } catch (error) {
            console.error(
                JSON.stringify({
                    caseIndex,
                    targetPrice,
                    k,
                    products: products.map((product) => product.info),
                }),
            );
            throw error;
        }
    }
});
