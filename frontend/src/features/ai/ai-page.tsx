import {
  ChartBarIcon,
  ChatCircleIcon,
  CpuIcon,
  KeyIcon,
  LightningIcon,
  PlusIcon,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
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
import { aiBalance } from './data'
import type { AiTab } from './data'
import { QuickStart } from './quick-start'

const tabs: ReadonlyArray<{ value: AiTab; label: string; icon: Icon }> = [
  { value: 'quick-start', label: 'Quick Start', icon: LightningIcon },
  { value: 'chat', label: 'Chat', icon: ChatCircleIcon },
  { value: 'usage', label: 'Usage', icon: ChartBarIcon },
  { value: 'models', label: 'Models', icon: CpuIcon },
  { value: 'api-keys', label: 'API Keys', icon: KeyIcon },
]

const placeholders: Record<Exclude<AiTab, 'quick-start'>, string> = {
  chat: 'Chat with a model from your browser soon.',
  usage: 'No AI usage recorded yet.',
  models: 'The model catalogue is coming soon.',
  'api-keys': 'No API keys yet. Create one to start calling the AI API.',
}

export function AiPage({
  tab,
  onTabChange,
}: {
  tab: AiTab
  onTabChange: (tab: AiTab) => void
}) {
  const toast = useToast()
  return (
    <>
      <PageHeader
        title="AI Models"
        description="Access powerful AI models and manage your usage"
        actions={
          <>
            <Button variant="outline" onClick={() => onTabChange('api-keys')}>
              <KeyIcon size={16} aria-hidden />
              API Key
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
        <h2 className="text-base font-semibold text-rd-text">AI Balance</h2>
        <p className="text-[28px] leading-[1.2] font-semibold break-all text-rd-text">
          {aiBalance}
        </p>
        <p className="text-xs text-rd-muted">
          Available credits for AI services
        </p>
      </section>
      <Tabs value={tab} onValueChange={onTabChange} className="gap-6">
        <TabsList>
          {tabs.map(({ value, label, icon: TabIcon }) => (
            <Tab
              key={value}
              value={value}
              className="rounded-lg border border-transparent data-[active]:border-rd-border data-[active]:shadow-none"
            >
              <TabIcon size={16} aria-hidden />
              {label}
            </Tab>
          ))}
        </TabsList>
        <TabsPanel value="quick-start">
          <QuickStart />
        </TabsPanel>
        {(Object.keys(placeholders) as Array<keyof typeof placeholders>).map(
          (key) => (
            <TabsPanel key={key} value={key}>
              <EmptyState
                title={tabs.find((t) => t.value === key)?.label ?? key}
              >
                {placeholders[key]}
              </EmptyState>
            </TabsPanel>
          ),
        )}
      </Tabs>
    </>
  )
}
