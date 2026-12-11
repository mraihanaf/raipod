export const billingTabs = ['transactions', 'payments'] as const

export type BillingTab = (typeof billingTabs)[number]

export const currentCredits = 'IDR 9.000'

export interface Transaction {
  id: string
  date: string
  description: string
  type: 'Usage' | 'Topup'
  /** Signed amount in credits (negative = spent). */
  amount: string
}

export const transactions: ReadonlyArray<Transaction> = [
  {
    id: 'tx-6',
    date: '2/9/2026',
    description: 'Purchase VPS - test-1',
    type: 'Usage',
    amount: '-48.000 credits',
  },
  {
    id: 'tx-5',
    date: '2/9/2026',
    description: 'Purchase VPS - test-2',
    type: 'Usage',
    amount: '-60.000 credits',
  },
  {
    id: 'tx-4',
    date: '2/9/2026',
    description: 'Upgrade VPS - test-3',
    type: 'Usage',
    amount: '-28.000 credits',
  },
  {
    id: 'tx-3',
    date: '2/9/2026',
    description: 'Upgrade VPS - test-4',
    type: 'Usage',
    amount: '-28.000 credits',
  },
  {
    id: 'tx-2',
    date: '2/9/2026',
    description: 'Purchase VPS - test-5',
    type: 'Usage',
    amount: '-90.000 credits',
  },
  {
    id: 'tx-1',
    date: '2/7/2026',
    description: 'Upgrade VPS - test-6',
    type: 'Usage',
    amount: '-18.900 credits',
  },
]
