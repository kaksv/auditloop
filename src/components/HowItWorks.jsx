/*
 * AuditLoop — HowItWorks Component
 *
 * A visually compelling step-by-step guide that explains the workflow
 * to users. Uses icons, arrows, and cards to make the instructions
 * engaging and easy to follow. Subtle slide-up animations on each step.
 */

import { ImageUp, Sparkles, ClipboardCheck } from 'lucide-react';

/**
 * A single step in the instructions flow.
 * Each step has a number, icon, title, and description.
 */
/**
 * Stagger delay classes for the 3 steps.
 */
const DELAYS = ['delay-100', 'delay-200', 'delay-300'];

function Step({ number, icon: Icon, title, description, delayClass }) {
  return (
    <div className={`flex flex-col items-center text-center animate-slideUp ${delayClass}`}>
      {/* Step number badge */}
      <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">
        {number}
      </div>
      {/* Icon circle */}
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 shadow-sm">
        <Icon className="h-7 w-7 text-indigo-500" strokeWidth={1.5} />
      </div>
      {/* Title */}
      <h3 className="mb-1 text-sm font-semibold text-gray-800">{title}</h3>
      {/* Description */}
      <p className="max-w-40 text-xs leading-relaxed text-gray-500">
        {description}
      </p>
    </div>
  );
}

/**
 * Arrow connector between steps.
 * Hidden on mobile, shown on md+ screens.
 */
function Arrow() {
  return (
    <div className="hidden items-center md:flex">
      <svg
        className="h-6 w-8 text-gray-300"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
        />
      </svg>
    </div>
  );
}

export default function HowItWorks() {
  const steps = [
    {
      icon: ImageUp,
      title: 'Upload Receipt',
      description: 'Drag & drop or click to upload a receipt image.',
    },
    {
      icon: Sparkles,
      title: 'AI Extracts Items',
      description:
        'Anna reads your receipt and extracts every line item automatically.',
    },
    {
      icon: ClipboardCheck,
      title: 'You Review & Approve',
      description:
        'Check each item, change categories, and approve or reject before submitting.',
    },
  ];

  return (
    <section className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      {/* Section header */}
      <div className="mb-5 text-center">
        <h2 className="text-sm font-bold text-gray-800">
          How AuditLoop Works
        </h2>
        <p className="mt-0.5 text-xs text-gray-400">
          Three simple steps — AI does the heavy lifting, you stay in control
        </p>
      </div>

      {/* Steps grid */}
      <div className="flex flex-col items-center gap-6 md:flex-row md:justify-center">
        {steps.map((step, index) => (
          <div key={step.title} className="flex items-center gap-6">
            <Step
              number={index + 1}
              icon={step.icon}
              title={step.title}
              description={step.description}
              delayClass={DELAYS[index]}
            />
            {/* Arrow between steps (not after the last one) */}
            {index < steps.length - 1 && <Arrow />}
          </div>
        ))}
      </div>

      {/* Bottom tip */}
      <div className="mt-4 rounded-lg bg-amber-50 px-2 py-2 text-center text-xs font-medium text-amber-700">
        💡 <span className="font-medium">Tip:</span> You must approve or reject{' '}
        <strong>every single item</strong> before the submit button unlocks.
      </div>
    </section>
  );
}