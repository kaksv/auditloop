/*
 * AuditLoop — SubmitButton Component
 *
 * A sticky footer button that remains disabled until every expense item
 * has been explicitly reviewed (approved or rejected). Shows a count of
 * remaining items to help the user understand what's left.
 */

import { Send } from 'lucide-react';

export default function SubmitButton({ items, onSubmit }) {
  // Count how many items are still pending (not yet approved or rejected)
  const pendingCount = items.filter(
    (item) => item.status !== 'approved' && item.status !== 'rejected'
  ).length;

  // All items are reviewed when pendingCount is 0 and there is at least 1 item
  const allReviewed = items.length > 0 && pendingCount === 0;

  return (
    <div className="sticky bottom-0 z-10 bg-white/80 backdrop-blur-sm transition-shadow duration-200">
      <div className="border-t border-gray-200 px-3 py-3">
        <button
          disabled={!allReviewed}
          onClick={onSubmit}
          className={`
            flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition-all duration-150
            ${
              allReviewed
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-[0.98]'
                : 'cursor-not-allowed bg-gray-200 text-gray-400'
            }
          `}
        >
          <Send className="h-4 w-4" />
          Submit Final Report
          {/* Show count of remaining items when some are still pending */}
          {pendingCount > 0 && (
            <span className="ml-1 rounded-full bg-gray-300 px-2 py-0.5 text-xs text-gray-500">
              {pendingCount} remaining
            </span>
          )}
        </button>
      </div>
    </div>
  );
}