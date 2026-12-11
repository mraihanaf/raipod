import {
  ArrowsLeftRightIcon,
  CreditCardIcon,
  PlusIcon,
  TicketIcon,
} from '@phosphor-icons/react'
import { PageHeader } from '#/components/page-header'
import { EmptyState } from '#/components/states'
import {
  Button,
  Tab,
  Tabs,
  TabsList,
  TabsPanel,
  useToast,
} from '#/components/ui'
import { currentCredits, transactions } from './data'
import type { BillingTab } from './data'
import { TransactionsTable } from './transactions-table'

const tabClasses =
  'rounded-lg border border-transparent data-[active]:border-rd-border data-[active]:shadow-none'

export function BillingPage({
  tab,
  onTabChange,
}: {
  tab: BillingTab
  onTabChange: (tab: BillingTab) => void
}) {
  const toast = useToast()
  return (
    <>
      <PageHeader
        title="Billing"
        description="Manage your balance and view transaction history"
        actions={
          <>
            <Button
              variant="outline"
              onClick={() =>
                toast.add({ title: 'Redeem is not available yet' })
              }
            >
              <TicketIcon size={16} aria-hidden />
              Redeem
            </Button>
            <Button
              onClick={() => toast.add({ title: 'Topup is not available yet' })}
            >
              <PlusIcon size={16} aria-hidden />
              Topup
            </Button>
          </>
        }
      />
      <section className="flex flex-col gap-4 rounded-2xl border border-rd-border bg-rd-card p-4 sm:p-6">
        <h2 className="text-base font-semibold text-rd-text">
          Current Credits
        </h2>
        <p className="text-[28px] leading-[1.2] font-semibold text-rd-text">
          {currentCredits}
        </p>
        <p className="text-xs text-rd-muted">Available for use</p>
      </section>
      <Tabs value={tab} onValueChange={onTabChange} className="gap-6">
        <TabsList>
          <Tab value="transactions" className={tabClasses}>
            <ArrowsLeftRightIcon size={16} aria-hidden />
            Transactions
          </Tab>
          <Tab value="payments" className={tabClasses}>
            <CreditCardIcon size={16} aria-hidden />
            Payments
          </Tab>
        </TabsList>
        <TabsPanel value="transactions">
          <TransactionsTable rows={transactions} />
        </TabsPanel>
        <TabsPanel value="payments">
          <EmptyState title="No payments yet">
            Topups you pay for will appear here.
          </EmptyState>
        </TabsPanel>
      </Tabs>
    </>
  )
}
