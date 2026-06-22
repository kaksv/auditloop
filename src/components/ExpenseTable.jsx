/*
 * AuditLoop — ExpenseTable Component (CRITICAL)
 *
 * This is the heart of the "Human in the Loop" experience.
 * It displays extracted line items from a receipt in a structured table,
 * allowing the user to review, change categories, and Approve/Reject each item.
 *
 * Props:
 *   items        — Array of expense objects: { id, description, amount, category, status }
 *   onUpdateItem — Callback to update a single item (by id) in the parent state
 */

import { Check, X } from 'lucide-react';

// --- Category options for the dropdown ---
const CATEGORIES = ['Meals', 'Travel', 'Office', 'Software', 'Other'];

/**
 * StatusBadge — Small coloured badge for Pending / Approved / Rejected
 */
function StatusBadge({ status }) {
  const styles = {
    pending:  'bg-gray-100 text-gray-600',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  };

  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
        styles[status] || styles.pending
      }`}
    >
      {status}
    </span>
  );
}

export default function ExpenseTable({ items, onUpdateItem }) {
  /*
   * Render a single table row for each expense item.
   * If the item is rejected we dim the whole row.
   */
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md">
      <table className="min-w-full divide-y divide-gray-100 text-sm">
        {/* --- Table Header --- */}
        <thead className="bg-gray-50">
          <tr>
            <th className="px-3 py-2.5 text-left text-xs font-bold uppercase tracking-wider text-gray-600">
              Item
            </th>
            <th className="px-3 py-2.5 text-left text-xs font-bold uppercase tracking-wider text-gray-600">
              Amount
            </th>
            <th className="px-3 py-2.5 text-left text-xs font-bold uppercase tracking-wider text-gray-600">
              Category
            </th>
            <th className="px-3 py-2.5 text-left text-xs font-bold uppercase tracking-wider text-gray-600">
              Status
            </th>
            <th className="px-3 py-2.5 text-right text-xs font-bold uppercase tracking-wider text-gray-600">
              Actions
            </th>
          </tr>
        </thead>

        {/* --- Table Body --- */}
        <tbody className="divide-y divide-gray-100">
          {items.map((item) => (
            <tr
              key={item.id}
              /* If rejected, visually dim the row */
              className={`transition-opacity ${
                item.status === 'rejected'
                  ? 'opacity-50'
                  : 'opacity-100'
              }`}
            >
              {/* Description */}
              <td className="whitespace-nowrap px-3 py-2.5 text-sm font-semibold text-gray-900">
                {item.description}
              </td>

              {/* Amount — formatted as currency */}
              <td className="whitespace-nowrap px-3 py-2.5 font-mono text-sm font-semibold text-gray-900">
                ${item.amount.toFixed(2)}
              </td>

              {/* Category — editable dropdown */}
              <td className="whitespace-nowrap px-3 py-2.5">
                <select
                  value={item.category}
                  onChange={(e) =>
                    onUpdateItem(item.id, { category: e.target.value })
                  }
                  className="rounded-md border border-gray-200 bg-white px-2 py-1 text-sm text-gray-700 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </td>

              {/* Status badge */}
              <td className="whitespace-nowrap px-3 py-2.5">
                <StatusBadge status={item.status} />
              </td>

              {/* Action buttons: Approve / Reject */}
              <td className="whitespace-nowrap px-3 py-2.5 text-right">
                <div className="flex items-center justify-end gap-1">
                  {/* Approve button — only clickable if not already approved */}
                  <button
                    onClick={() => onUpdateItem(item.id, { status: 'approved' })}
                    disabled={item.status === 'approved'}
                    title="Approve"
                    className={`inline-flex items-center justify-center rounded-md p-1.5 transition-colors ${
                      item.status === 'approved'
                        ? 'cursor-not-allowed text-green-300'
                        : 'text-green-600 hover:bg-green-50'
                    }`}
                  >
                    <Check className="h-4 w-4" strokeWidth={2.5} />
                  </button>

                  {/* Reject button — only clickable if not already rejected */}
                  <button
                    onClick={() => onUpdateItem(item.id, { status: 'rejected' })}
                    disabled={item.status === 'rejected'}
                    title="Reject"
                    className={`inline-flex items-center justify-center rounded-md p-1.5 transition-colors ${
                      item.status === 'rejected'
                        ? 'cursor-not-allowed text-red-300'
                        : 'text-red-600 hover:bg-red-50'
                    }`}
                  >
                    <X className="h-4 w-4" strokeWidth={2.5} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}