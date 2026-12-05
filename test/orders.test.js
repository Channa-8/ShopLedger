var test = require('node:test');
var assert = require('node:assert/strict');
var dates = require('../lib/dates');
var orders = require('../lib/orders');

test('CURRENT BEHAVIOUR: order history sorts calendar dates newest first and breaks same-day ties by id', function () {
  var db = { orders: [
    { id: 1001, date: '28/12/2021' },
    { id: 1004, date: '30/01/2022' },
    { id: 1008, date: '15/03/2022' },
    { id: 1009, date: '2022-03-15' },
    { id: 1010, date: 'bad date' }
  ] };

  assert.deepEqual(orders.list(db, {}).map(function (order) { return order.id; }), [1009, 1008, 1004, 1001, 1010]);
});

test('CURRENT BEHAVIOUR: order date filters are inclusive for stored and ISO dates', function () {
  var db = { orders: [
    { id: 1001, date: '28/12/2021' },
    { id: 1004, date: '30/01/2022' },
    { id: 1007, date: '04/03/2022' },
    { id: 1008, date: '15/03/2022' }
  ] };

  assert.deepEqual(orders.list(db, { from: '2022-01-30', to: '15/03/2022' }).map(function (order) { return order.id; }), [1008, 1007, 1004]);
  assert.deepEqual(orders.list(db, { from: '01/02/2022' }).map(function (order) { return order.id; }), [1008, 1007]);
  assert.deepEqual(orders.list(db, { to: '2022-01-30' }).map(function (order) { return order.id; }), [1004, 1001]);
});

test('date parser accepts valid ISO and DD/MM/YYYY values and rejects impossible dates', function () {
  assert.equal(dates.toDateKey('2022-03-15'), '2022-03-15');
  assert.equal(dates.toDateKey('15/03/2022'), '2022-03-15');
  assert.equal(dates.toDateKey('29/02/2024'), '2024-02-29');
  assert.equal(dates.toDateKey('29/02/2023'), '');
  assert.equal(dates.toDateKey('2022-13-01'), '');
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
});

test('invalid date filters fail closed in the order list', function () {
  var db = { orders: [{ id: 1001, date: '28/12/2021' }] };
  assert.deepEqual(orders.list(db, { from: 'not-a-date' }), []);
});

test('GET /api/orders rejects malformed date filters without reading the datastore', async function (t) {
  var express = require('express');
  var orderRoutes = require('../routes/orders');
  var app = express();
  app.use('/api', orderRoutes);
  var server = app.listen(0);
  t.after(function () {
    return new Promise(function (resolve) { server.close(resolve); });
  });
  await new Promise(function (resolve, reject) {
    server.once('listening', resolve);
    server.once('error', reject);
  });

  var response = await fetch('http://127.0.0.1:' + server.address().port + '/api/orders?from=2022-02-30');
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'Invalid from date' });
});

test('CURRENT BEHAVIOUR: cancelling a pending Khata order restores stock and reverses its debit once', function () {
  var db = {
    products: [{ id: 6, stock: 1, reserved: 0 }],
    customers: [{ id: 4, openingBalance: 1200, totalBilled: 1407, totalSettled: 1000 }],
    orders: [{
      id: 1007,
      status: 'pending',
      paymentMode: 'khata',
      customerId: 4,
      total: 1407,
      items: [{ id: 6, qty: 2 }]
    }]
  };

  var result = orders.cancel(db, 1007, 'test cancellation');
  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.equal(db.products[0].stock, 3);
  assert.equal(db.customers[0].totalBilled, 0);
  assert.equal(db.customers[0].balance, 200);

  var secondAttempt = orders.cancel(db, 1007);
  assert.equal(secondAttempt.ok, false);
  assert.equal(db.products[0].stock, 3);
  assert.equal(db.customers[0].totalBilled, 0);
});

test('completed orders cannot be cancelled or have their stock and ledger changed', function () {
  var db = {
    products: [{ id: 6, stock: 1, reserved: 0 }],
    customers: [{ id: 4, openingBalance: 1200, totalBilled: 1407, totalSettled: 1000 }],
    orders: [{
      id: 1006,
      status: 'completed',
      paymentMode: 'khata',
      customerId: 4,
      total: 1407,
      items: [{ id: 6, qty: 2 }]
    }]
  };

  var result = orders.cancel(db, 1006);
  assert.deepEqual(result, { ok: false, error: 'Only pending orders can be cancelled' });
  assert.equal(db.orders[0].status, 'completed');
  assert.equal(db.products[0].stock, 1);
  assert.equal(db.customers[0].totalBilled, 1407);
});
