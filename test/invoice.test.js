var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function item(id, sku, name, hsn, price, qty) {
  return { id: id, sku: sku, name: name, hsn: hsn, price: price, qty: qty };
}

var orders = [
  {
    id: 1001,
    coupon: '',
    items: [
      item(8, 'BEV-001', 'Assam CTC Masala Chai 250g', '0902', 140, 2),
      item(2, 'GRN-002', 'Unpolished Toor Dal 1kg', '0713', 165, 2)
    ],
    expected: { subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9 }
  },
  {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      item(1, 'GRN-001', 'Indrayani Basmati Rice 5kg', '1006', 640, 1),
      item(4, 'OIL-001', 'Cold-Pressed Sunflower Oil 1L', '1512', 190, 2)
    ],
    expected: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9 }
  },
  {
    id: 1003,
    coupon: 'FLAT50',
    items: [
      item(7, 'DRY-002', 'Pasteurized Table Butter 500g', '0405', 260, 1),
      item(8, 'BEV-001', 'Assam CTC Masala Chai 250g', '0902', 140, 1)
    ],
    expected: { subtotal: 400, discount: 50, tax: 49.35, cgst: 24.68, sgst: 24.67, total: 399.35 }
  },
  {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      item(5, 'OIL-002', 'Cold-Pressed Groundnut Oil 5L', '1508', 1120, 2)
    ],
    expected: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  },
  {
    id: 1005,
    coupon: 'FLAT50',
    items: [
      item(1, 'GRN-001', 'Indrayani Basmati Rice 5kg', '1006', 640, 1),
      item(12, 'BEV-003', 'Kokum Sherbet Concentrate 750ml', '2106', 180, 2)
    ],
    expected: { subtotal: 1000, discount: 50, tax: 91.96, cgst: 45.98, sgst: 45.98, total: 1041.96 }
  },
  {
    id: 1006,
    coupon: 'WELCOME',
    items: [
      item(6, 'DRY-001', 'A2 Gir Cow Ghee 500ml', '0405', 450, 2),
      item(9, 'BEV-002', 'Filter Coffee Decoction Blend 500g', '0901', 310, 1)
    ],
    expected: { subtotal: 1210, discount: 60.5, tax: 155.61, cgst: 77.81, sgst: 77.8, total: 1305.11 }
  },
  {
    id: 1007,
    coupon: '',
    items: [
      item(6, 'DRY-001', 'A2 Gir Cow Ghee 500ml', '0405', 450, 2),
      item(4, 'OIL-001', 'Cold-Pressed Sunflower Oil 1L', '1512', 190, 2)
    ],
    expected: { subtotal: 1280, discount: 0, tax: 127, cgst: 63.5, sgst: 63.5, total: 1407 }
  },
  {
    id: 1008,
    coupon: '',
    items: [
      item(8, 'BEV-001', 'Assam CTC Masala Chai 250g', '0902', 140, 1),
      item(12, 'BEV-003', 'Kokum Sherbet Concentrate 750ml', '2106', 180, 2)
    ],
    expected: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590 }
  }
];

var syntheticMixedSlabs = {
  id: 'mixed-slabs',
  coupon: '',
  items: [
    item(2, 'GRN-002', 'Unpolished Toor Dal 1kg', '0713', 165, 2),
    item(7, 'DRY-002', 'Pasteurized Table Butter 500g', '0405', 260, 1)
  ],
  expected: { subtotal: 590, discount: 0, tax: 47.7, cgst: 23.85, sgst: 23.85, total: 637.7 }
};

function assertMatchesCheckout(order, expected) {
  var actual = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);
  var actualTotals = {
    subtotal: actual.subtotal,
    discount: actual.discount,
    tax: actual.tax,
    cgst: actual.cgst,
    sgst: actual.sgst,
    total: actual.total
  };
  var checkoutTotals = {
    subtotal: checkout.subtotal,
    discount: checkout.discount,
    tax: checkout.tax,
    cgst: checkout.cgst,
    sgst: checkout.sgst,
    total: checkout.total
  };

  assert.deepEqual(actualTotals, expected);
  assert.deepEqual(actualTotals, checkoutTotals);
  assert.deepEqual(actual.rows.map(function (row) {
    return {
      hsn: row.hsn,
      gstPercent: row.gstPercent,
      line: row.line,
      lineDiscount: row.lineDiscount,
      taxable: row.taxable,
      lineTax: row.lineTax
    };
  }), checkout.lines.map(function (line) {
    return {
      hsn: line.hsn,
      gstPercent: line.gstPercent,
      line: line.gross,
      lineDiscount: line.discount,
      taxable: line.taxable,
      lineTax: line.tax
    };
  }));
  return actual;
}

orders.forEach(function (order) {
  test('CURRENT BEHAVIOUR: invoice matches checkout for saved order #' + order.id, function () {
    assertMatchesCheckout(order, order.expected);
  });
});

test('CURRENT BEHAVIOUR: invoice resolves 5% and 12% slabs from HSN without gstRate', function () {
  assertMatchesCheckout(syntheticMixedSlabs, syntheticMixedSlabs.expected);
});

test('invoice renders line discounts, taxable values and separate CGST and SGST', function () {
  var order = orders[3];
  order.total = order.expected.total;
  var html = invoice.render(order);

  assert.match(html, /<th class="r">Coupon Discount<\/th>/);
  assert.match(html, /<th class="r">Taxable Value<\/th>/);
  assert.match(html, /<td class="r">₹2240\.00<\/td><td class="r">-₹150\.00<\/td><td class="r">₹2090\.00<\/td><td class="r">5%<\/td><td class="r">₹104\.50<\/td>/);
  assert.match(html, /<tr><td>CGST<\/td><td class="r">₹52\.25<\/td><\/tr>/);
  assert.match(html, /<tr><td>SGST<\/td><td class="r">₹52\.25<\/td><\/tr>/);
  assert.match(html, /<tr><td>GST Total<\/td><td class="r">₹104\.50<\/td><\/tr>/);
  assert.match(html, /<tr class="grand"><td>Invoice Total<\/td><td class="r">₹2194\.50<\/td><\/tr>/);
  assert.doesNotMatch(html, /Reconciliation Notice/);
});
