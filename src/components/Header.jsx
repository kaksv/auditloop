/*
 * AuditLoop — Header Component
 * Displays the app title and subtitle.
 */

export default function Header() {
  return (
    <header className="mb-4 text-center">
      {/* Main Title — with a subtle fade-in animation on mount */}
      <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl animate-fadeIn">
        AuditLoop
      </h1>
      {/* Subtitle */}
      <p className="mt-1 text-sm font-medium text-gray-500">
        Human-in-the-loop expense auditor
      </p>
    </header>
  );
}
