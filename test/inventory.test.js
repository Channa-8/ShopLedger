var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');

test('CURRENT BEHAVIOUR: checkout allows selling exactly the sellable quantity', function () {
  var products = [
    { id: 6, name: 'Ghee', stock: 1, reserved: 0 },
    { id: 11, name: 'Chilli powder', stock: 4, reserved: 3 }
  ];

  assert.deepEqual(inventory.check(products, [{ id: 6, qty: 1 }]), { ok: true });
  assert.deepEqual(inventory.check(products, [{ id: 11, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: checkout rejects quantities above sellable stock and zero availability', function () {
  var products = [
    { id: 6, name: 'Ghee', stock: 1, reserved: 0 },
    { id: 11, name: 'Chilli powder', stock: 4, reserved: 4 }
  ];

  assert.equal(inventory.check(products, [{ id: 6, qty: 2 }]).ok, false);
  assert.equal(inventory.check(products, [{ id: 11, qty: 1 }]).ok, false);
});

test('restoring a cancelled committed order adds stock by item id and preserves reservations', function () {
  var products = [{ id: 6, stock: 1, reserved: 2 }];
  inventory.restore(products, [{ id: 6, qty: 2 }]);
  assert.deepEqual(products, [{ id: 6, stock: 3, reserved: 2 }]);
});
