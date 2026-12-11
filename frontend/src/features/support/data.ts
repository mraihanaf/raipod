export interface ContactChannel {
  name: string
  value: string
  action: string
  href: string
}

export const contactChannels: ReadonlyArray<ContactChannel> = [
  {
    name: 'Email',
    value: 'rai@siotics.org',
    action: 'Send Email',
    href: 'mailto:rai@siotics.org',
  },
  {
    name: 'WhatsApp',
    value: '+6281238383838',
    action: 'Chat on WhatsApp',
    href: 'https://wa.me/6281238383838',
  },
]

export const supportTips: ReadonlyArray<string> = [
  'Please include your service ID or name when reporting issues',
  'Describe the problem in detail with steps to reproduce',
  "Include any error messages you're seeing",
  'Let us know what you were trying to accomplish',
]
