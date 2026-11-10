# Quote & Invoice Generator: Spec

**Business:** Brightwater Plumbing, Leeds (plumbing and heating)
**Users:** Two plumbers, mostly on their phones on site

## Goal
Let either plumber create a quote on site quickly, turn it into an invoice with one tap, and produce a PDF to email to the customer.

## Must-haves

1. **Mobile first.** Works well on a phone screen. Large buttons and minimal typing.
2. **Shared data.** Both users see the same quotes, invoices and customers.
3. **Customer list.** Save name, address, email and phone. Pick a saved customer when making a quote.
4. **Saved quotes.** Quotes are saved and shown in a list, where each one can be reopened or deleted.
5. **Quote line items:**
   - Labour as one fixed price for the job.
   - Parts, each on its own line, with a quantity and a markup added to the cost price.
6. **VAT.** 20% on its own line. It can be switched on or off for each quote or invoice.
7. **Totals.** Subtotal, an optional discount (%), VAT (if on) and total, worked out automatically and shown in pounds.
8. **Quote validity.** 30 days from the quote date, shown on the PDF.
9. **Convert to invoice.** One tap turns a quote into an invoice and gives it the next invoice number in sequence.
10. **Invoice details:**
   - 14-day payment terms, with the due date shown.
   - Payment by bank transfer, with the business bank details shown.
11. **PDF output.** Quotes and invoices are saved as PDFs. Users email them to customers themselves.
12. **Branding.** Each PDF shows the logo, business address, phone number and VAT number.

## Nice-to-haves (later)
- Edit an invoice before sending, for example to add extra parts used
- Send the PDF by email from inside the app
- Online card payments

## Business details to supply
- Logo file
- Business address and phone number
- VAT registration number
- Bank account name, sort code and account number
- Default parts markup (%)

## Open questions
- What should the default parts markup be, and can it be changed for each line?
- What format should numbers use (for example, Q-0001 and INV-0001)?
- How will the two users sign in?
