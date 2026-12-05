// Date utilities for ShopLedger (Indian DD/MM/YYYY format)

function pad2(n) {
  return ('0' + n).slice(-2);
}

function parseDate(str) {
  if (!str) return null;
  var value = String(str).trim();
  var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  var year;
  var month;
  var day;

  if (match) {
    year = Number(match[1]);
    month = Number(match[2]);
    day = Number(match[3]);
  } else {
    match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
    if (!match) return null;
    day = Number(match[1]);
    month = Number(match[2]);
    year = Number(match[3]);
  }

  if (year < 1000 || year > 9999) return null;
  var date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;

  return {
    year: year,
    month: month,
    day: day,
    key: year + '-' + pad2(month) + '-' + pad2(day),
    timestamp: date.getTime()
  };
}

exports.parseDate = parseDate;

exports.toDateKey = function (str) {
  var parsed = parseDate(str);
  return parsed ? parsed.key : '';
};

exports.today = function () {
  var d = new Date();
  return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
};

// Added for date-picker filtering (Vikram, Oct 2021)
// Accepts either supported date format and normalizes to stored DD/MM/YYYY form
exports.normalizeDateKey = function (str) {
  if (!str) return '';
  var parsed = parseDate(str);
  return parsed ? pad2(parsed.day) + '/' + pad2(parsed.month) + '/' + parsed.year : '';
};

exports.getFiscalYear = function (dateStr) {
  var s = exports.normalizeDateKey(dateStr);
  var parts = s.split('/');
  if (parts.length !== 3) return 'FY21-22';
  var month = parseInt(parts[1], 10);
  var year = parseInt(parts[2], 10);
  if (month >= 4) {
    return 'FY' + String(year).slice(-2) + '-' + String(year + 1).slice(-2);
  }
  return 'FY' + String(year - 1).slice(-2) + '-' + String(year).slice(-2);
};
