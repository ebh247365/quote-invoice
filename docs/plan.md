# Build plan: Quote & Invoice Generator

## Context
Brightwater Plumbing needs a phone-friendly tool to make quotes, turn them into invoices and produce PDFs (see `docs/spec.md`). Tech rules in `CLAUDE.md`: plain HTML, CSS and JavaScript, no build tools. Each step covers only what the spec asks for. We build one step at a time and stop after each one.

## Steps

1. **Folder structure and blank page.** (Done)

Built early, at the user's request: client details fields (name, address, email, phone) and a line-items section with labour as a fixed price and a parts table (description, cost, markup, price) with add and remove buttons. Also built early: quotes and customers are saved in the browser (localStorage) when a quote is saved, and a Saved Quotes list lets the user reopen or delete a quote. Picking a saved customer on the quote (step 4) is still to do. localStorage only keeps data on one device, so sharing between both users (step 9) is still to do.

Also built early (parts of steps 7 and 8): a Download PDF Invoice button, using jsPDF loaded from cdnjs. It saves the quote and gives it the next invoice number (INV-0001, INV-0002 and so on). That number stays with the quote if the invoice is downloaded again. The PDF shows the business name, a logo placeholder, address, phone and VAT number, the invoice number, invoice date and due date (14 days), the line items, the totals and the bank transfer details. Business and bank details are placeholders until step 2. Quote PDFs are still to do.

2. **Business details.** Logo, address, phone number, VAT number and bank details, plus the default parts markup.
3. **Customer list.** Save name, address, email and phone.
4. **Quote form.** Pick a saved customer, enter the fixed labour price, and add parts on separate lines with a markup.
5. **VAT and totals.** (Done early) Quantity on each part line. Subtotal, optional discount %, VAT at 20% on its own line (switched on or off for each quote) and total, worked out live and shown in pounds.
6. **Quote validity.** Quote date and a "valid until" date 30 days later.
7. **Convert to invoice.** One tap turns a quote into an invoice with the next invoice number, 14-day terms, a due date and bank transfer details.
8. **PDF output.** Quotes and invoices as PDFs showing the logo, address, phone number and VAT number.
9. **Shared data.** Both users see the same quotes, invoices and customers.

## Step 1 detail
```
quote-invoice/
├── index.html   blank page with a phone viewport tag, linking styles.css and app.js
├── styles.css   empty
└── app.js       empty
```

## Verification (step 1)
Open `index.html` in a browser. It should show a blank page with no errors in the console.
