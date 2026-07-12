# PayRecover + LitePDF

Next.js app with two surfaces:

- **PayRecover** — invoice tracking, reminders, Razorpay/PayPal billing (`/`)
- **LitePDF** — affordable PDF toolkit MVP (`/tools`)

## LitePDF MVP

Browser-side PDF tools built with `pdf-lib`:

| Route | Tool |
|-------|------|
| `/en/tools` | Landing |
| `/en/tools/merge` | Merge PDFs |
| `/en/tools/split` | Split by page ranges |
| `/en/tools/compress` | Repack / optimize |
| `/en/tools/pricing` | Free · Pro ₹149 · Team ₹999 |

Hindi locale: swap `en` → `hi`.

### Before launch

1. Replace Razorpay placeholder links in `lib/litepdf-plans.js`
2. Wire auth + real Pro entitlements (currently free quota is `localStorage`)
3. Add server-side compress / OCR / e-sign for Pro

### Dev

```bash
npm install
npm run dev
```

Open [http://localhost:3000/en/tools](http://localhost:3000/en/tools)
