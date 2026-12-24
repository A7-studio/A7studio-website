import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { WorkShell } from '#/components/WorkShell'
import { AUTOMATION_HREF } from '#/content/contact'
import { automationExamples, automationFaq, automationProcess } from '#/content/automations'
import { SITE_URL } from '#/content/work'

export const Route = createFileRoute('/automations')({
  head: () => ({
    meta: [
      { title: 'Business automations | Samuel Gichu' },
      {
        name: 'description',
        content:
          'I find the slowest repeated task in your business and automate it, with a person approving anything that sends a message or moves money. Free first call.',
      },
    ],
    links: [{ rel: 'canonical', href: `${SITE_URL}/automations` }],
  }),
  component: AutomationsPage,
})

function AutomationsPage() {
  const [active, setActive] = useState(automationExamples[0].id)

  return (
    <WorkShell>
      <section className="section-wrap section-spacing" aria-labelledby="automations-title">
        <div className="section-header">
          <span className="section-tag">Business automations</span>
          <h1 id="automations-title" className="section-title">
            Automate the slowest task in your business.
          </h1>
          <p className="section-lead">
            I find one task your team repeats by hand and build the automation for it. A person approves anything that sends a
            message or moves money, so you stay in control.
          </p>
          <p className="auto-actions">
            <a className="btn btn-primary" href={AUTOMATION_HREF}>
              Book a free call <span aria-hidden="true">→</span>
            </a>
            <a className="btn btn-outline" href="#examples">
              See the examples
            </a>
          </p>
          <p className="status-note">
            For small businesses in Kenya and remote. I have 7+ years building payments, mobile and web products, including
            M-PESA and ledger work at Boya and Kakitoo.
          </p>
        </div>

        <div id="examples">
          <h2 className="auto-heading">What I can take off your plate</h2>
          <p className="section-lead auto-lead">
            Pick an area to see the steps. These are demos with made-up data, built to show how I work. I will replace them with
            real client stories once a client agrees.
          </p>

          <div className="auto-tabs" role="group" aria-label="Choose an example">
            {automationExamples.map((example) => (
              <button
                key={example.id}
                type="button"
                className={`catalog-filter${active === example.id ? ' is-active' : ''}`}
                aria-pressed={active === example.id}
                onClick={() => setActive(example.id)}
              >
                {example.tab}
              </button>
            ))}
          </div>

          {automationExamples.map((example) => (
            <article key={example.id} className="auto-card" hidden={active !== example.id} aria-labelledby={`auto-${example.id}`}>
              <p className="auto-demo">Demo · made-up data</p>
              <h3 id={`auto-${example.id}`}>{example.title}</h3>
              <p className="auto-task">
                <strong>Today:</strong> {example.task}
              </p>
              <ol className="auto-steps">
                {example.steps.map((step) => (
                  <li key={step.text} className={step.who === 'person' ? 'is-person' : ''}>
                    <span className="auto-who">{step.who === 'person' ? 'You approve' : 'Automatic'}</span>
                    {step.text}
                  </li>
                ))}
              </ol>
              <p className="auto-measure">
                <strong>What to measure:</strong> {example.measure}
              </p>
            </article>
          ))}
        </div>

        <h2 className="auto-heading">How it works</h2>
        <ol className="auto-process">
          {automationProcess.map((step, index) => (
            <li className="now-card" key={step.title}>
              <span className="process-number">{String(index + 1).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p>{step.line}</p>
            </li>
          ))}
        </ol>

        <h2 className="auto-heading">Before you book</h2>
        <div className="auto-faq">
          {automationFaq.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>

        <div className="now-card offer-hiring auto-cta">
          <h2>Which task slows you down most?</h2>
          <p>The call is free. Tell me the task, how often it happens and who does it, and I will say what I would automate first.</p>
          <a className="btn btn-primary" href={AUTOMATION_HREF}>
            Book a free call <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>
    </WorkShell>
  )
}
