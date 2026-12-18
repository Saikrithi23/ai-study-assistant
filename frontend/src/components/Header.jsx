export default function Header() {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand-badge">
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
          </svg>
          <span>AI Study Assistant</span>
        </div>
        <h1>Learn any topic faster, at your own pace</h1>
        <p className="subtitle">
          Enter a subject, pick your study format and difficulty level, and get
          tailored study material generated with Google Gemini.
        </p>
      </div>
    </header>
  );
}
