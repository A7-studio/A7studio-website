/**
 * Business automations (spec 0020). Every example is a demo with made-up data.
 * No result, saving, client or time frame is claimed.
 */
export interface AutomationStep {
  text: string
  /** Who does it: the workflow, or a person who approves. */
  who: 'workflow' | 'person'
}

export interface AutomationExample {
  id: string
  tab: string
  title: string
  task: string
  steps: AutomationStep[]
  /** What the owner would measure to see if it helped. */
  measure: string
}

export const automationExamples: AutomationExample[] = [
  {
    id: 'payments',
    tab: 'Payments',
    title: 'Match M-PESA payments to invoices',
    task: 'Someone checks the M-PESA statement against the invoice list by hand.',
    steps: [
      { text: 'A payment arrives with its amount and reference.', who: 'workflow' },
      { text: 'It is matched to the right invoice.', who: 'workflow' },
      { text: 'Partial, duplicate and unknown payments are flagged.', who: 'workflow' },
      { text: 'A person decides what to do with each flag.', who: 'person' },
      { text: 'The sheet is updated and the owner is told.', who: 'workflow' },
    ],
    measure: 'Hours spent on reconciliation each week, and payments found late.',
  },
  {
    id: 'invoices',
    tab: 'Invoices',
    title: 'Read supplier invoices',
    task: 'Supplier invoices are typed into a spreadsheet one by one.',
    steps: [
      { text: 'A photo or PDF of an invoice arrives.', who: 'workflow' },
      { text: 'AI reads the supplier, date and total.', who: 'workflow' },
      { text: 'The lines are added up in code, not trusted to the AI.', who: 'workflow' },
      { text: 'A person approves, especially when the totals do not match.', who: 'person' },
      { text: 'The approved row is added to the sheet.', who: 'workflow' },
    ],
    measure: 'Invoices entered per hour, and mistakes found later.',
  },
  {
    id: 'customers',
    tab: 'Customers',
    title: 'Sort and answer customer messages',
    task: 'The same questions arrive all day and each one is answered by hand.',
    steps: [
      { text: 'A message arrives by email or chat.', who: 'workflow' },
      { text: 'It is tagged: price, booking, complaint or other.', who: 'workflow' },
      { text: 'A reply is drafted from your own price list and answers.', who: 'workflow' },
      { text: 'A person reads it, edits it and sends it.', who: 'person' },
      { text: 'The conversation is logged.', who: 'workflow' },
    ],
    measure: 'Time to first reply, and messages that slip through.',
  },
  {
    id: 'reports',
    tab: 'Reports',
    title: 'A weekly summary on Monday',
    task: 'The owner pulls sales and expenses together every week to see how the business is doing.',
    steps: [
      { text: 'Sales and expenses are read from your sheets.', who: 'workflow' },
      { text: 'The week is compared with the one before.', who: 'workflow' },
      { text: 'AI writes a short summary in plain language.', who: 'workflow' },
      { text: 'The summary is sent on Monday morning.', who: 'workflow' },
      { text: 'The owner reads it and asks about anything odd.', who: 'person' },
    ],
    measure: 'Time spent preparing numbers, and how often the summary is actually read.',
  },
]

export const automationProcess = [
  { title: 'Talk it through', line: 'A free call. You tell me what slows your team down, and we pick one task worth automating first.' },
  { title: 'Map the task', line: 'I write down each step as it happens today, who does it, and where a mistake would cost you.' },
  { title: 'Build it with approvals', line: 'The first workflow runs with a person approving anything that sends a message or moves money.' },
  { title: 'Hand it over', line: 'You see it work on real examples and know when to check it and when to step in.' },
]

export const automationFaq = [
  { q: 'Do I need to know what to automate?', a: 'No. Bring me the task that annoys you most. We will find the first one on the call.' },
  { q: 'Do I have to replace my software?', a: 'No. I connect to what you already use, such as email, spreadsheets, M-PESA statements and chat.' },
  { q: 'Who owns the workflow?', a: 'It should run in your own accounts, so you keep it. I will put that in writing before I start.' },
  { q: 'What does it cost?', a: 'It depends on the task. I quote after the call, so there is no price on this page yet.' },
  { q: 'What about my customers’ data?', a: 'I only use real data with your permission, and my demos use made-up data. I will tell you what each step reads and stores.' },
  { q: 'Will it save me money?', a: 'I do not promise a saving. We agree what to measure first, then check it after the first workflow has run.' },
]
