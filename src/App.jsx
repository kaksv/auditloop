/*
 * AuditLoop — Main Application
 *
 * Orchestrates the full "Human in the Loop" workflow:
 *   1. User uploads a receipt image.
 *   2. App processes the image via Anna SDK (or falls back to mock data).
 *   3. App populates the ExpenseTable with extracted line items.
 *   4. User reviews each item (change categories, Approve / Reject).
 *   5. Once all items are reviewed, the "Submit Final Report" button activates.
 *   6. Items state is persisted across sessions via Anna's storage API.
 *
 * SDK integration:
 *   - Tool calling: anna.upload.inline() + anna.tools.invoke()
 *   - State persistence: anna.storage.get/set/delete
 *   - Graceful fallback to mock data when SDK is unavailable
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import Header from './components/Header';
import UploadZone from './components/UploadZone';
import ExpenseTable from './components/ExpenseTable';
import SubmitButton from './components/SubmitButton';
import HowItWorks from './components/HowItWorks';
import { processReceiptImage, saveItemsState, loadItemsState, clearItemsState } from './services/annaClient';

export default function App() {
  /* ------------------------------------------------------------------ */
  /*  State                                                             */
  /* ------------------------------------------------------------------ */

  // items: The list of extracted expense line items
  const [items, setItems] = useState([]);

  // isProcessing: true while the Anna tool is running
  const [isProcessing, setIsProcessing] = useState(false);

  // submitted: true once the final report has been submitted
  const [submitted, setSubmitted] = useState(false);

  // dataSource: tracks where the data came from ('anna', 'mock', 'mock_fallback', 'restored')
  const [dataSource, setDataSource] = useState(null);

  // showToast: show a non-intrusive notification
  const [toast, setToast] = useState(null);

  // Flag to prevent double-loading on mount
  const hasLoadedState = useRef(false);

  /* ------------------------------------------------------------------ */
  /*  State Persistence — Restore on Mount                              */
  /* ------------------------------------------------------------------ */

  useEffect(() => {
    if (hasLoadedState.current) return;
    hasLoadedState.current = true;

    async function restore() {
      const savedItems = await loadItemsState();
      if (savedItems) {
        setItems(savedItems);
        setDataSource('restored');
        showToast('📋 Draft restored from your last session');
      }
    }
    restore();
  }, []);

  /* ------------------------------------------------------------------ */
  /*  Toast helper                                                       */
  /* ------------------------------------------------------------------ */

  function showToast(message, type = 'info') {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }

  /* ------------------------------------------------------------------ */
  /*  Handlers                                                          */
  /* ------------------------------------------------------------------ */

  /**
   * Called when the user uploads a receipt image.
   * Uses the Anna SDK to process the image — with fallback to mock data.
   */
  const handleImageUpload = useCallback(async (file) => {
    // Reset previous state
    setItems([]);
    setSubmitted(false);
    setDataSource(null);
    setIsProcessing(true);

    try {
      // Call the Anna SDK client (or mock fallback)
      const { items: newItems, source } = await processReceiptImage(file);

      setItems(newItems);
      setDataSource(source);

      // Show a subtle toast if we're using fallback data
      if (source === 'mock') {
        showToast('🧪 Using demo data — Anna SDK not connected', 'info');
      } else if (source === 'mock_fallback') {
        showToast('⚠️ AI processing failed, using demo data', 'warning');
      }

      // Persist the new items to Anna storage
      await saveItemsState(newItems);
    } catch (err) {
      console.error('[auditloop] Processing error:', err);
      showToast('❌ Something went wrong. Please try again.', 'error');
    } finally {
      setIsProcessing(false);
    }
  }, []);

  /**
   * Update a single item in the items array by id.
   * Persists the updated items to Anna storage.
   */
  const handleUpdateItem = useCallback(async (id, updates) => {
    setItems((prev) => {
      const updated = prev.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      );
      // Debounced persist — fire-and-forget
      saveItemsState(updated);
      return updated;
    });
  }, []);

  /**
   * Handle the final submission.
   */
  const handleSubmit = useCallback(() => {
    setSubmitted(true);
    showToast('✅ Report submitted successfully!', 'success');
  }, []);

  /**
   * Clear all state and start fresh.
   */
  const handleClearDraft = useCallback(async () => {
    setItems([]);
    setSubmitted(false);
    setDataSource(null);
    await clearItemsState();
    showToast('🗑️ Draft cleared', 'info');
  }, []);

  /* ------------------------------------------------------------------ */
  /*  Derived values                                                     */
  /* ------------------------------------------------------------------ */
  const hasItems = items.length > 0;

  /* ------------------------------------------------------------------ */
  /*  Render                                                             */
  /* ------------------------------------------------------------------ */
  return (
    <div className="mx-auto max-w-3xl px-3 py-4 sm:px-4">
      {/* --- Toast notification (top-right, non-intrusive) --- */}
      {toast && (
        <div
          className={`
            fixed right-4 top-4 z-50 animate-slideUp rounded-lg border px-4 py-2.5 text-sm font-medium shadow-lg
            ${
              toast.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-700'
                : toast.type === 'warning'
                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                  : toast.type === 'success'
                    ? 'border-green-200 bg-green-50 text-green-700'
                    : 'border-blue-200 bg-blue-50 text-blue-700'
            }
          `}
        >
          {toast.message}
        </div>
      )}

      {/* --- Header --- */}
      <Header />

      {/* --- How It Works guide (shown before any upload) --- */}
      {!hasItems && !isProcessing && <HowItWorks />}

      {/* --- Upload Zone --- */}
      <section className="mb-4">
        <UploadZone
          onImageUpload={handleImageUpload}
          isProcessing={isProcessing}
        />
      </section>

      {/* --- Data source badge (visible when items are loaded) --- */}
      {dataSource && dataSource.startsWith('mock') && !isProcessing && (
        <div className="mb-3 text-center">
          <span className="inline-block rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-600">
            🧪 Demo mode — data is simulated
          </span>
        </div>
      )}

      {/* --- Processing Indicator --- */}
      {isProcessing && (
        <div className="mb-4 flex animate-fadeIn items-center justify-center gap-2 rounded-lg bg-indigo-50 px-3 py-3 text-indigo-700">
          {/* Animated spinner */}
          <svg
            className="h-5 w-5 animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
          </svg>
          <span className="text-sm font-medium">
            {dataSource === 'mock'
              ? 'Processing receipt...'
              : 'Anna is scanning your receipt...'}
          </span>
        </div>
      )}

      {/* --- Clear Draft button (visible when items exist) --- */}
      {hasItems && !isProcessing && (
        <div className="mb-3 flex justify-end">
          <button
            onClick={handleClearDraft}
            className="rounded-md px-3 py-1.5 text-xs font-medium text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            🗑️ Clear draft
          </button>
        </div>
      )}

      {/* --- Expense Table (only visible when items exist) --- */}
      {hasItems && !isProcessing && (
        <section className="mb-4 animate-fadeIn">
          <h2 className="mb-1 text-sm font-bold uppercase tracking-wider text-gray-600">
            Extracted Line Items
          </h2>
          <p className="mb-3 text-xs text-gray-500">
            Review each item, change categories, and approve or reject each line.
          </p>
          <ExpenseTable items={items} onUpdateItem={handleUpdateItem} />
        </section>
      )}

      {/* --- Submit Button (sticky at the bottom) --- */}
      {hasItems && !isProcessing && (
        <SubmitButton items={items} onSubmit={handleSubmit} />
      )}

      {/* --- Success Message --- */}
      {submitted && (
        <div className="mt-4 animate-slideUp rounded-lg border border-green-200 bg-green-50 px-3 py-3 text-center text-sm font-semibold text-green-700">
          ✅ Report submitted! All {items.length} items reviewed and recorded.
        </div>
      )}
    </div>
  );
}