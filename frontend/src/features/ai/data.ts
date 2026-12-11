export const aiTabs = [
  'quick-start',
  'chat',
  'usage',
  'models',
  'api-keys',
] as const

export type AiTab = (typeof aiTabs)[number]

export const aiBalance = '$4.0889107'

export const aiBaseUrl = 'https://ai.raipod.com'

export const pythonExample = `# Python example
from openai import OpenAI

client = OpenAI(
    api_key="your_api_key",
    base_url="https://ai.raipod.com/v1"
)

response = client.chat.completions.create(
    model="llama-3-8b",
    messages=[{"role": "user", "content": "Hello!"}]
)`
