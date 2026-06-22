# AuditLoop 🧾🔍

**Human-in-the-loop expense auditor built for the Anna AI platform.**

AuditLoop demonstrates a complete "Human in the Loop" workflow where an AI extracts line items from a receipt image, and a human reviews, categorizes, and approves/rejects each item before final submission.

Built for hackathon judging — the UI is the star, with explicit human approval steps at every stage.

---

## ✨ Features

- **📸 Receipt Upload** — Drag-and-drop or click-to-browse image upload with live preview
- **🤖 AI Processing** — Simulated Anna tool call with animated "Processing..." state (2s timeout, ready for real SDK)
- **📊 Structured Review Table** — Clean, responsive table with 5 columns: Item Description, Amount, Category (editable dropdown), Status badge, and Actions
- **✅ Human Approval Steps** — Each line item must be explicitly Approved (green check) or Rejected (red X) by the user
- **👁️ Visual Feedback** — Rejected rows are dimmed; status badges show Pending (gray), Approved (green), Rejected (red)
- **🔒 Gated Submission** — "Submit Final Report" button stays disabled with a remaining-count badge until every item is reviewed
- **📱 Responsive** — Works on desktop, tablet, and mobile via Tailwind CSS

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🧱 Tech Stack

| Technology | Purpose |
|---|---|
| [React](https://react.dev/) + [Vite](https://vite.dev/) | UI framework & build tool |
| [Tailwind CSS v4](https://tailwindcss.com/) | Utility-first styling |
| [Lucide React](https://lucide.dev/) | Icon library (Check, X, Send, ImageUp) |

---

## 📁 Project Structure

```
auditloop/
├── index.html                  # HTML entry point
├── vite.config.js              # Vite config with Tailwind CSS plugin
├── package.json
├── README.md
└── src/
    ├── main.jsx                # React entry point
    ├── index.css               # Tailwind import + global styles
    ├── App.jsx                 # Main orchestrator (state, handlers, layout)
    └── components/
        ├── Header.jsx          # Title + subtitle
        ├── UploadZone.jsx      # Drag-and-drop image upload with preview
        ├── ExpenseTable.jsx    # Core human-review table (THE key component)
        └── SubmitButton.jsx    # Sticky footer with gated submission
```

---

## 🔄 Workflow

```
1. Upload Receipt Image
        │
        ▼
2. "Anna is processing..." (2s simulated AI call)
        │
        ▼
3. ExpenseTable populates with extracted line items
        │
        ▼
4. USER REVIEWS EACH ITEM:
   ┌──────────────────────────────────────────┐
   │ • Read description                       │
   │ • Change category if needed (dropdown)   │
   │ • Click ✅ Approve or ❌ Reject           │
   └──────────────────────────────────────────┘
        │
        ▼
5. All items reviewed → Submit button activates
        │
        ▼
6. "Report submitted successfully!" ✅
```

---

## 🧪 Mock AI Data

When you upload an image, the app simulates an Anna Tool call with a 2-second delay and returns these hardcoded items:

| # | Description | Amount | Category |
|---|---|---|---|
| 1 | Coffee & Bagel | $12.50 | Meals |
| 2 | Uber to Airport | $45.00 | Travel |
| 3 | Figma Annual License | $144.00 | Software |

To replace with real Anna SDK integration, update the `setTimeout` block in `src/App.jsx`.

---

## 🔌 Connecting the Real Anna SDK

Find this code in `src/App.jsx` (~line 47):

```js
// Current mock implementation:
setTimeout(() => {
  setItems([...mockData]);
  setIsProcessing(false);
}, 2000);
```

Replace with:

```js
// Real Anna SDK integration:
const result = await anna.tools.call('extract-receipt', { image: file });
setItems(result.items);
setIsProcessing(false);
```

Similarly, the submit handler would call an Anna action:

```js
// Current mock:
setSubmitted(true);

// Real Anna integration:
await anna.actions.trigger('submit-expense-report', { items });
```

---

## 🏗️ Component API

### `UploadZone`
| Prop | Type | Description |
|---|---|---|
| `onImageUpload` | `(file: File) => void` | Called when user selects an image |
| `isProcessing` | `boolean` | Disables interactions during AI processing |

### `ExpenseTable`
| Prop | Type | Description |
|---|---|---|
| `items` | `Array<{id, description, amount, category, status}>` | Line items to display |
| `onUpdateItem` | `(id: number, updates: object) => void` | Callback for category/status changes |

### `SubmitButton`
| Prop | Type | Description |
|---|---|---|
| `items` | `Array<{status: string}>` | Items array to compute review completeness |
| `onSubmit` | `() => void` | Called when all items are reviewed and button is clicked |

---

## 🧑‍💻 Development

```bash
# Start dev server (HMR)
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

---

## 🏁 Hackathon Judging Notes

This project was built for the **Anna AI Platform** hackathon. Key judging criteria addressed:

1. **Human in the Loop** ✅ — Every single line item requires explicit human approval or rejection before submission is allowed
2. **Clean UI** ✅ — Subtle gray background, white card layout, indigo accent color, responsive design
3. **Modular Code** ✅ — Components are separated and heavily commented
4. **Mock-first Architecture** ✅ — setTimeout-based mock ready to swap for real Anna SDK calls
5. **Visual Feedback** ✅ — Processing spinner, status badges, dimmed rejected rows, count of remaining items

---

## 📄 License

MIT — Built for the Anna AI Platform Hackathon.