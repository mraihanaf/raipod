import { DataTable, Td, Th } from '#/components/data-table'
import { EmptyState } from '#/components/states'
import { cn } from '#/lib/cn'
import type { Transaction } from './data'

export function TransactionsTable({
  rows,
}: {
  rows: ReadonlyArray<Transaction>
}) {
  if (rows.length === 0) {
    return <EmptyState title="No transactions yet" />
  }
  return (
    <DataTable minWidth="min-w-[640px]">
      <thead>
        <tr>
          <Th className="w-[140px]">Date</Th>
          <Th>Description</Th>
          <Th className="w-[120px]">Type</Th>
          <Th className="w-[160px] text-right">Amount</Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((tx) => (
          <tr key={tx.id}>
            <Td className="h-[52px] text-rd-muted">{tx.date}</Td>
            <Td className="h-[52px] font-medium">{tx.description}</Td>
            <Td className="h-[52px]">
              <span className="inline-flex h-[22px] items-center rounded-md text-xs font-medium">
                {tx.type}
              </span>
            </Td>
            <Td
              className={cn(
                'h-[52px] text-right font-medium whitespace-nowrap',
                tx.amount.startsWith('-') ? 'text-rd-err' : 'text-rd-ok',
              )}
            >
              {tx.amount}
            </Td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  )
}
