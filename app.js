const VAT_RATE = 0.2;

const partsBody = document.querySelector('#parts tbody');
const partTemplate = document.getElementById('part-row');

const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

function numberFrom(input) {
  return parseFloat(input.value) || 0;
}

// Round to the nearest penny so the totals add up as shown.
function roundPence(amount) {
  return Math.round(amount * 100) / 100;
}

function updateRow(row) {
  const qty = numberFrom(row.querySelector('.part-qty'));
  const cost = roundPence(numberFrom(row.querySelector('.part-cost')));
  const markup = numberFrom(row.querySelector('.part-markup'));
  const price = roundPence(cost * (1 + markup / 100));
  const lineTotal = roundPence(qty * price);
  row.querySelector('.part-price').textContent = pounds.format(price);
  row.querySelector('.part-total').textContent = pounds.format(lineTotal);
  return lineTotal;
}

function updateTotals() {
  let subtotal = roundPence(numberFrom(document.getElementById('labour')));
  for (const row of partsBody.rows) {
    subtotal += updateRow(row);
  }
  subtotal = roundPence(subtotal);

  const discountPercent = Math.min(numberFrom(document.getElementById('discount')), 100);
  const discount = roundPence(subtotal * discountPercent / 100);
  const vatOn = document.getElementById('vat-on').checked;
  const vat = vatOn ? roundPence((subtotal - discount) * VAT_RATE) : 0;
  const total = roundPence(subtotal - discount + vat);

  document.getElementById('subtotal').textContent = pounds.format(subtotal);
  document.getElementById('discount-amount').textContent = '−' + pounds.format(discount);
  document.getElementById('vat').textContent = pounds.format(vat);
  document.getElementById('total').textContent = pounds.format(total);
}

function addPart() {
  const row = partTemplate.content.firstElementChild.cloneNode(true);
  partsBody.appendChild(row);
  row.querySelector('.part-desc').focus();
}

document.getElementById('add-part').addEventListener('click', addPart);

partsBody.addEventListener('click', (event) => {
  if (event.target.classList.contains('remove-part')) {
    event.target.closest('tr').remove();
    updateTotals();
  }
});

// Any change to labour, parts, discount or the VAT switch updates the totals.
document.querySelector('main').addEventListener('input', updateTotals);

updateTotals();
