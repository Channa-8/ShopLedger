var test = require('node:test');
var assert = require('node:assert/strict');
var ledger = require('../lib/ledger');

function sampleDb() {
  return {
    nextSettlementId: 505,
    settlements: [],
    customers: [{
      id: 1,
      name: 'Meera Joshi',
      openingBalance: 450,
      totalBilled: 1982.01,
      totalSettled: 1200,
      balance: 1232.01
    }]
  };
}

test('CURRENT BEHAVIOUR: string settlement amounts add numerically and retain numeric storage', function () {
  var db = sampleDb();
  var result = ledger.recordSettlement(db, 1, '500', 'upi', 'test payment');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(typeof result.customer.totalSettled, 'number');
  assert.equal(result.settlement.amount, 500);
  assert.equal(db.nextSettlementId, 506);
});

test('CURRENT BEHAVIOUR: valid settlements may exceed the current balance', function () {
  var db = sampleDb();
  var result = ledger.recordSettlement(db, 1, '2000', 'cash');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 3200);
  assert.equal(result.customer.balance, -767.99);
  assert.equal(result.settlement.amount, 2000);
});

test('invalid settlement amounts are rejected without changing the ledger', function () {
  ['0', '-1', '', 'not-a-number', 'Infinity', '0.004', true, false, null].forEach(function (amount) {
    var db = sampleDb();
    var original = JSON.stringify(db);
    var result = ledger.recordSettlement(db, 1, amount, 'upi');
    assert.equal(result.ok, false);
    assert.equal(JSON.stringify(db), original);
  });
});

test('settlement amounts retain cents and round the resulting balance', function () {
  var db = sampleDb();
  var result = ledger.recordSettlement(db, 1, '500.25', 'upi');
  assert.equal(result.customer.totalSettled, 1700.25);
  assert.equal(result.customer.balance, 731.76);
  assert.equal(result.settlement.amount, 500.25);
});

test('settlement amounts with extra fractional digits are rounded once to cents', function () {
  var db = sampleDb();
  var result = ledger.recordSettlement(db, 1, '1.005', 'upi');
  assert.equal(result.settlement.amount, 1.01);
  assert.equal(result.customer.totalSettled, 1201.01);
  assert.equal(result.customer.balance, 1231);
});
