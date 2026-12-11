import { aiBaseUrl, pythonExample } from './data'

export function QuickStart() {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-rd-border bg-rd-card p-4 sm:p-6">
      <header className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-rd-text">
          AI API Quick Start
        </h2>
        <p className="text-sm text-rd-muted">
          Get started with Raipod AI API in minutes. Compatible with OpenAI SDK
          and tools.
        </p>
      </header>
      <p className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-rd-text">Base URL:</span>
        <code className="font-mono text-[13px] break-all text-rd-info">
          {aiBaseUrl}
        </code>
      </p>
      <h3 className="text-base font-semibold text-rd-text">Getting Started</h3>
      <h4 className="text-sm font-medium text-rd-text">1. Authentication</h4>
      <p className="text-sm text-rd-muted">
        Create an API key from the API Keys tab. Set a budget limit to control
        your spending.
      </p>
      <pre className="overflow-x-auto rounded-xl border border-rd-border bg-rd-bg p-4 font-mono text-[13px] leading-[1.6] text-rd-text">
        <code>{pythonExample}</code>
      </pre>
    </section>
  )
}
