import { Fragment } from 'react'
import { PageHeader } from '#/components/page-header'
import { buttonClasses } from '#/components/ui'
import { contactChannels, supportTips } from './data'

const cardClasses =
  'flex min-w-0 flex-col gap-5 rounded-2xl border border-rd-border bg-rd-card p-4 sm:p-6'

export function SupportPage() {
  return (
    <>
      <PageHeader
        title="Support"
        description="Get help and support for your Raipod services"
      />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <section className={cardClasses}>
          <header className="flex flex-col gap-0.5">
            <h2 className="text-base font-semibold text-rd-text">Contact us</h2>
            <p className="text-xs text-rd-muted">
              Pick the channel you prefer.
            </p>
          </header>
          {contactChannels.map((channel, i) => (
            <Fragment key={channel.name}>
              {i > 0 ? <hr className="border-rd-border" /> : null}
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-sm font-medium text-rd-text">
                    {channel.name}
                  </span>
                  <span className="truncate text-xs text-rd-muted">
                    {channel.value}
                  </span>
                </div>
                <a
                  href={channel.href}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonClasses({ variant: 'outline' })}
                >
                  {channel.action}
                </a>
              </div>
            </Fragment>
          ))}
        </section>
        <section className={cardClasses}>
          <h2 className="text-base font-semibold text-rd-text">
            Before contacting support
          </h2>
          <ol className="flex flex-col gap-5">
            {supportTips.map((tip, i) => (
              <li key={tip} className="flex gap-3">
                <span className="pt-0.5 text-xs text-rd-muted">{i + 1}</span>
                <span className="text-sm text-rd-text">{tip}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  )
}
