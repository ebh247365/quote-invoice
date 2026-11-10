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

// Selling price of one part (cost plus markup) and the total for the line.
function partPrices(qty, cost, markup) {
  const price = roundPence(roundPence(cost) * (1 + markup / 100));
  return { price, lineTotal: roundPence(qty * price) };
}

function updateRow(row) {
  const { price, lineTotal } = partPrices(
    numberFrom(row.querySelector('.part-qty')),
    numberFrom(row.querySelector('.part-cost')),
    numberFrom(row.querySelector('.part-markup')),
  );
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
  return { subtotal, discountPercent, discount, vatOn, vat, total };
}

function addPart() {
  const row = partTemplate.content.firstElementChild.cloneNode(true);
  partsBody.appendChild(row);
  row.querySelector('.part-desc').focus();
  return row;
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

// Saving: quotes and customers are kept in this browser's localStorage.
const savedList = document.getElementById('saved-quotes');
const savedTemplate = document.getElementById('saved-quote');
const saveMessage = document.getElementById('save-message');
const clientFields = ['name', 'address', 'email', 'phone'];

// The quote being edited, or null for a new one.
let currentId = null;

function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function store(key, items) {
  localStorage.setItem(key, JSON.stringify(items));
}

function readForm() {
  const client = {};
  for (const field of clientFields) {
    client[field] = document.getElementById('client-' + field).value.trim();
  }
  const parts = [...partsBody.rows].map((row) => ({
    desc: row.querySelector('.part-desc').value,
    qty: row.querySelector('.part-qty').value,
    cost: row.querySelector('.part-cost').value,
    markup: row.querySelector('.part-markup').value,
  }));
  return {
    client,
    labour: document.getElementById('labour').value,
    parts,
    discount: document.getElementById('discount').value,
    vatOn: document.getElementById('vat-on').checked,
  };
}

function fillForm(quote) {
  for (const field of clientFields) {
    document.getElementById('client-' + field).value = quote.client[field] || '';
  }
  document.getElementById('labour').value = quote.labour;
  partsBody.replaceChildren();
  for (const part of quote.parts) {
    const row = addPart();
    row.querySelector('.part-desc').value = part.desc;
    row.querySelector('.part-qty').value = part.qty;
    row.querySelector('.part-cost').value = part.cost;
    row.querySelector('.part-markup').value = part.markup;
  }
  document.getElementById('discount').value = quote.discount;
  document.getElementById('vat-on').checked = quote.vatOn;
  updateTotals();
}

// Add the client to the customer list, or update them if the name is already there.
function saveCustomer(client) {
  if (!client.name) return;
  const customers = load('customers');
  const index = customers.findIndex((c) => c.name.toLowerCase() === client.name.toLowerCase());
  if (index >= 0) {
    customers[index] = client;
  } else {
    customers.push(client);
  }
  store('customers', customers);
}

function saveQuote() {
  const quote = readForm();
  if (!quote.client.name) {
    saveMessage.textContent = 'Enter the client name before saving.';
    return null;
  }
  quote.total = updateTotals().total;
  quote.savedAt = new Date().toISOString();

  const quotes = load('quotes');
  const index = quotes.findIndex((q) => q.id === currentId);
  if (index >= 0) {
    quote.id = currentId;
    // Keep the invoice number if this quote already has one.
    quote.invoiceNumber = quotes[index].invoiceNumber;
    quote.invoiceDate = quotes[index].invoiceDate;
    quotes[index] = quote;
  } else {
    quote.id = Date.now().toString();
    quotes.unshift(quote);
    currentId = quote.id;
  }
  store('quotes', quotes);
  saveCustomer(quote.client);
  saveMessage.textContent = 'Quote saved.';
  showSavedQuotes();
  return quote;
}

function newQuote() {
  currentId = null;
  fillForm({ client: {}, labour: '', parts: [], discount: '', vatOn: true });
  saveMessage.textContent = '';
  window.scrollTo(0, 0);
}

function showSavedQuotes() {
  const quotes = load('quotes');
  document.getElementById('no-quotes').hidden = quotes.length > 0;
  savedList.replaceChildren();
  for (const quote of quotes) {
    const item = savedTemplate.content.firstElementChild.cloneNode(true);
    item.dataset.id = quote.id;
    item.querySelector('.saved-name').textContent = quote.client.name;
    const date = new Date(quote.savedAt).toLocaleDateString('en-GB');
    item.querySelector('.saved-details').textContent = date + ' · ' + pounds.format(quote.total);
    savedList.appendChild(item);
  }
}

savedList.addEventListener('click', (event) => {
  const item = event.target.closest('li');
  if (!item) return;
  const quotes = load('quotes');
  const quote = quotes.find((q) => q.id === item.dataset.id);
  if (!quote) return;

  if (event.target.classList.contains('open-quote')) {
    currentId = quote.id;
    fillForm(quote);
    saveMessage.textContent = '';
    window.scrollTo(0, 0);
  } else if (event.target.classList.contains('delete-quote')) {
    if (!confirm('Delete the quote for ' + quote.client.name + '?')) return;
    store('quotes', quotes.filter((q) => q.id !== quote.id));
    if (currentId === quote.id) currentId = null;
    showSavedQuotes();
  }
});

// PDF invoice. Business and bank details are placeholders until step 2.
const BUSINESS = {
  name: 'Brightwater Plumbing',
  address: ['[Business address]', 'Leeds', '[Postcode]'],
  phone: '[Phone number]',
  vatNumber: '[VAT number]',
  bankName: '[Account name]',
  sortCode: '[Sort code]',
  accountNumber: '[Account number]',
};
const PAYMENT_DAYS = 14;
const ACCENT = [31, 111, 178];
const ACCENT_TINT = [232, 241, 250];

const ukDate = (date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

// Give the quote the next invoice number, unless it already has one.
function giveInvoiceNumber(quote) {
  if (quote.invoiceNumber) return;
  const next = (parseInt(localStorage.getItem('lastInvoiceNumber'), 10) || 0) + 1;
  localStorage.setItem('lastInvoiceNumber', next);
  quote.invoiceNumber = 'INV-' + String(next).padStart(4, '0');
  quote.invoiceDate = new Date().toISOString();
  const quotes = load('quotes');
  quotes[quotes.findIndex((q) => q.id === quote.id)] = quote;
  store('quotes', quotes);
}

// jsPDF's built-in fonts only cover Western European letters, so names like
// "Łukasz Żółć" come out garbled. DejaVu Sans covers them, so embed it instead.
const PDF_FONT = 'DejaVuSans';
const PDF_FONT_URL = 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/';
let pdfFontFiles;

async function fetchFontBase64(file) {
  const response = await fetch(PDF_FONT_URL + file);
  if (!response.ok) throw new Error('Font download failed: ' + file);
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

// Download the fonts once, then reuse them for every PDF.
function loadPdfFonts() {
  if (!pdfFontFiles) {
    pdfFontFiles = Promise.all([fetchFontBase64('DejaVuSans.ttf'), fetchFontBase64('DejaVuSans-Bold.ttf')]);
    pdfFontFiles.catch(() => { pdfFontFiles = null; });
  }
  return pdfFontFiles;
}

function addPdfFonts(doc, [regular, bold]) {
  doc.addFileToVFS('DejaVuSans.ttf', regular);
  doc.addFont('DejaVuSans.ttf', PDF_FONT, 'normal');
  doc.addFileToVFS('DejaVuSans-Bold.ttf', bold);
  doc.addFont('DejaVuSans-Bold.ttf', PDF_FONT, 'bold');
}

async function downloadInvoice() {
  if (!window.jspdf) {
    saveMessage.textContent = 'The PDF tool did not load. Check your internet connection and reload the page.';
    return;
  }
  let fonts;
  try {
    fonts = await loadPdfFonts();
  } catch {
    saveMessage.textContent = 'The PDF font did not load. Check your internet connection and try again.';
    return;
  }
  const quote = saveQuote();
  if (!quote) return;
  giveInvoiceNumber(quote);

  const totals = updateTotals();
  const invoiceDate = new Date(quote.invoiceDate);
  const dueDate = new Date(invoiceDate);
  dueDate.setDate(dueDate.getDate() + PAYMENT_DAYS);

  const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
  addPdfFonts(doc, fonts);
  doc.setFont(PDF_FONT, 'normal');
  const left = 20;
  const right = 190;
  const bottom = 272;
  let y;

  // Logo placeholder and business details.
  doc.setDrawColor(180);
  doc.setLineWidth(0.2);
  doc.rect(left, 20, 40, 20);
  doc.setFontSize(10);
  doc.setTextColor(150);
  doc.text('LOGO', left + 20, 31.5, { align: 'center' });
  doc.setTextColor(0);
  doc.setFont(PDF_FONT, 'bold');
  doc.setFontSize(16);
  doc.text(BUSINESS.name, right, 25, { align: 'right' });
  doc.setFont(PDF_FONT, 'normal');
  doc.setFontSize(9);
  doc.setTextColor(90);
  doc.text([...BUSINESS.address, 'Tel: ' + BUSINESS.phone, 'VAT no: ' + BUSINESS.vatNumber], right, 31, { align: 'right', lineHeightFactor: 1.4 });
  doc.setTextColor(0);

  // Thin accent line under the header.
  doc.setDrawColor(...ACCENT);
  doc.setLineWidth(0.6);
  doc.line(left, 58, right, 58);

  // Invoice number and dates.
  doc.setFont(PDF_FONT, 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...ACCENT);
  doc.text('INVOICE', left, 78);
  doc.setTextColor(0);
  doc.setFontSize(10);
  doc.text(['Invoice number', 'Invoice date', 'Due date'], 125, 70, { lineHeightFactor: 1.6 });
  doc.setFont(PDF_FONT, 'normal');
  doc.text([quote.invoiceNumber, ukDate(invoiceDate), ukDate(dueDate)], right, 70, { align: 'right', lineHeightFactor: 1.6 });

  // Client.
  y = 100;
  doc.setFont(PDF_FONT, 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...ACCENT);
  doc.text('BILL TO', left, y);
  doc.setTextColor(0);
  doc.setFont(PDF_FONT, 'normal');
  doc.setFontSize(10);
  const client = quote.client;
  const clientLines = [client.name, ...client.address.split('\n'), client.email, client.phone].filter(Boolean);
  doc.text(clientLines, left, y + 6, { lineHeightFactor: 1.4 });
  y += 6 + clientLines.length * 5.6 + 14;

  // Line items.
  doc.setDrawColor(200);
  doc.setLineWidth(0.2);
  const cols = { qty: 125, price: 157, total: right };
  const header = () => {
    doc.setFont(PDF_FONT, 'bold');
    doc.setFontSize(9);
    doc.setTextColor(90);
    doc.text('DESCRIPTION', left, y);
    doc.text('QTY', cols.qty, y, { align: 'right' });
    doc.text('UNIT PRICE', cols.price, y, { align: 'right' });
    doc.text('TOTAL', cols.total, y, { align: 'right' });
    doc.setTextColor(0);
    doc.line(left, y + 3, right, y + 3);
    doc.setFont(PDF_FONT, 'normal');
    doc.setFontSize(10);
    y += 10;
  };
  const line = (desc, qty, price, lineTotal) => {
    const descLines = doc.splitTextToSize(desc, cols.qty - left - 20);
    if (y + descLines.length * 5 > bottom) {
      doc.addPage();
      y = 25;
      header();
    }
    doc.text(descLines, left, y);
    doc.text(String(qty), cols.qty, y, { align: 'right' });
    doc.text(pounds.format(price), cols.price, y, { align: 'right' });
    doc.text(pounds.format(lineTotal), cols.total, y, { align: 'right' });
    y += descLines.length * 5;
    doc.line(left, y - 1, right, y - 1);
    y += 6;
  };
  header();
  const labour = roundPence(parseFloat(quote.labour) || 0);
  if (labour > 0) line('Labour', 1, labour, labour);
  for (const part of quote.parts) {
    const qty = parseFloat(part.qty) || 0;
    const { price, lineTotal } = partPrices(qty, parseFloat(part.cost) || 0, parseFloat(part.markup) || 0);
    line(part.desc || 'Part', qty, price, lineTotal);
  }

  // Payment terms on the left, totals on the right, with the amount due in a box.
  const totalRows = [['Subtotal', pounds.format(totals.subtotal)]];
  if (totals.discount > 0) totalRows.push([`Discount (${totals.discountPercent}%)`, '-' + pounds.format(totals.discount)]);
  if (totals.vatOn) totalRows.push(['VAT (20%)', pounds.format(totals.vat)]);
  if (y + 56 > bottom) {
    doc.addPage();
    y = 25;
  }
  y += 10;

  doc.setFont(PDF_FONT, 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...ACCENT);
  doc.text('PAYMENT TERMS', left, y);
  doc.setTextColor(0);
  doc.setFont(PDF_FONT, 'normal');
  doc.setFontSize(10);
  doc.text([
    ...doc.splitTextToSize(`Please pay within ${PAYMENT_DAYS} days, by ${ukDate(dueDate)}, by bank transfer.`, 80),
    '',
    'Account name: ' + BUSINESS.bankName,
    'Sort code: ' + BUSINESS.sortCode,
    'Account number: ' + BUSINESS.accountNumber,
    'Reference: ' + quote.invoiceNumber,
  ], left, y + 6, { lineHeightFactor: 1.4 });

  for (const [label, amount] of totalRows) {
    doc.text(label, 157, y, { align: 'right' });
    doc.text(amount, right, y, { align: 'right' });
    y += 7;
  }
  y += 2;
  doc.setFillColor(...ACCENT_TINT);
  doc.setDrawColor(...ACCENT);
  doc.setLineWidth(0.4);
  doc.rect(115, y, right - 115, 14, 'FD');
  doc.setFont(PDF_FONT, 'bold');
  doc.setFontSize(12);
  doc.text('Total due', 120, y + 9);
  doc.setFontSize(14);
  doc.text(pounds.format(totals.total), right - 5, y + 9.2, { align: 'right' });

  doc.save(quote.invoiceNumber + '.pdf');
  saveMessage.textContent = 'Invoice ' + quote.invoiceNumber + ' downloaded.';
}

document.getElementById('download-invoice').addEventListener('click', downloadInvoice);
document.getElementById('save-quote').addEventListener('click', saveQuote);
document.getElementById('new-quote').addEventListener('click', newQuote);

updateTotals();
showSavedQuotes();
