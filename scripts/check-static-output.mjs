import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const homeHtml = await readFile(new URL('../dist/client/index.html', import.meta.url), 'utf8')
const workIndexHtml = await readFile(new URL('../dist/client/work/index.html', import.meta.url), 'utf8')
const storySlugs = ['boya', 'alvin', 'kakitoo', 'telkom', 'syntax', 'chupachap']
const storyHtml = await Promise.all(
  storySlugs.map((slug) => readFile(new URL(`../dist/client/work/${slug}/index.html`, import.meta.url), 'utf8')),
)
// The experience timeline has its own page, and learning lives on the Lab (spec 0017).
const experienceHtml = await readFile(new URL('../dist/client/experience/index.html', import.meta.url), 'utf8')
const labPageHtml = await readFile(new URL('../dist/client/lab/index.html', import.meta.url), 'utf8')
// Project copy moved from the home page to other pages (specs 0003, 0017), so check them together.
const html = [homeHtml, workIndexHtml, experienceHtml, labPageHtml, ...storyHtml].join('\n')
const stylesheetPath = homeHtml.match(/href="([^"]+\.css)"/)?.[1]
assert.ok(stylesheetPath, 'Prerendered page does not include its stylesheet')
const css = await readFile(new URL(`../dist/client${stylesheetPath}`, import.meta.url), 'utf8')

// Verify the required sections (spec 0004) are present
const expectedSections = [
  'A7Studio',
  'Samuel Gichu',
  'What I can build for you.',
  'How I work with you.',
  'Built to keep working.',
  'Selected work',
  'Where I have worked',
  'What I owned, and where.',
  'What I am learning.',
  'What I built.',
  'Build with me',
  'Contact',
]

for (const section of expectedSections) {
  assert.ok(html.includes(section), `Prerendered page is missing section or brand: ${section}`)
}

// Verify key projects
const expectedProjects = [
  'Boya',
  'BeatBnk',
  'alvin.finance',
  'Chupachap',
  'Telkom',
  'SYNTAX',
  'mb96',
  'Kakitoo',
]

for (const project of expectedProjects) {
  assert.ok(html.includes(project), `Prerendered page is missing project: ${project}`)
}

const expectedCareerCopy = [
  'embeddable React finance widgets',
  'WooCommerce integration',
  '500+ item product catalog',
  'anonymous USSD tipping',
  'KAKITOO ID privacy system',
  '*835*77#',
  'kiDOGO',
  'boost their income securely and anonymously',
  'Liquor Delivery E-commerce Platform',
  'https://chupachap.co.ke',
  'Giraffe Spotter',
  'fur pattern matching',
  'Stripe Connect',
  'Gavtech Solutions',
  'Available now',
  '11 November 2026',
]

for (const phrase of expectedCareerCopy) {
  assert.ok(html.includes(phrase), `Prerendered page is missing career detail: ${phrase}`)
}

// Spec 0004: retired claims must not return
const homeText = [homeHtml, workIndexHtml, experienceHtml, ...storyHtml].join('\n')
// Samuel confirmed two BeatBnk figures on 2026-11-14 (amends spec 0004 AC-5); every other figure stays retired.
// On 2026-11-24 Samuel confirmed the figures in his candidate profile; each is allowed only as its exact phrase.
const allowedFigures = [
  /raised velocity by 35%/g,
  /raising team velocity by 35%/g,
  /by about 40%/g,
  /about 85% automated test coverage/g,
  /cut deployment time by 50%/g,
  /Increased client adoption by 40%/g,
  /cut new-feature development time by 30%/g,
  /cut development time by 25%/g,
]
const textWithoutAllowed = allowedFigures.reduce((text, allowed) => text.replace(allowed, ''), homeText)
assert.ok(!/\b(?:30|35|40|50|60|85)\s?%/.test(textWithoutAllowed), 'Prerendered pages contain a retired figure')
for (const retired of [/Senior Product Engineer/i, /A7Markets/i, /Career OS/i, /Start a Project/, /building mobile, fintech/i, /building mobile, fintech &(?:amp;)? AI/i]) {
  assert.ok(!retired.test(homeText), `Prerendered pages contain retired copy: ${retired}`)
}
// Spec 0006: honest AI wording (AC-3) and the "I" voice (AC-10)
const jobmigoHtml = await readFile(new URL('../dist/client/jobmigo/index.html', import.meta.url), 'utf8').catch(() => '')
const labIndexHtml = await readFile(new URL('../dist/client/lab/index.html', import.meta.url), 'utf8').catch(() => '')
const wordingText = [homeText, jobmigoHtml, labIndexHtml].join('\n')
for (const banned of [/AI (?:expert|specialist|guru)/i, /\bAI Engineer\b/, /\b(?:our team|our clients|our studio|we are a)\b/i, /\bwe (?:build|design|deliver|help|ship)\b/i]) {
  assert.ok(!banned.test(wordingText), `Pages contain wording the spec forbids: ${banned}`)
}
assert.match(homeHtml, /application\/ld\+json/, 'Home page has no structured data')
assert.match(homeHtml, /"jobTitle":"Full-Stack Engineer"/, 'Structured data is missing the job title')
assert.match(homeHtml, /An AI-powered first version/, 'Home page is missing the build types')
assert.match(homeHtml, /Tell me about your idea/, 'Home page is missing the idea action (spec 0008)')
assert.ok(!/\bAI agency\b/i.test(homeHtml), 'No agency claim until stage three')
assert.ok(!/\$\s?\d|\bKES\s?\d|USD\s?\d|per hour/i.test(homeHtml.split('id="services"')[1]?.split('id="contact"')[0] ?? ''), 'Offers must not show prices')
assert.match(homeHtml, /AI-powered app/, 'Contact topics are missing the AI-powered app topic')
assert.match(homeHtml, /Bring me an idea/, 'Home page is missing the pitch')
// The pitch speaks to founders and employers: no tool names above the proof sections (spec 0016).
const pitch = homeHtml.split('<main')[1]?.split('id="work"')[0] ?? ''
const pitchText = pitch.replace(/<div class="room".*?id="services"/s, 'id="services"').replace(/<div class="hero-right-editor">.*?<\/section>/s, '')
for (const tool of [/Flutter/, /React/, /TypeScript/, /Python/, /FastAPI/, /NestJS/, /PostgreSQL/, /\bLLM\b/, /\bRAG\b/]) {
  assert.ok(!tool.test(pitchText.replace(/<[^>]+>/g, ' ')), `The pitch names a tool: ${tool}`)
}
// Home stays a pitch (spec 0017): the history and learning blocks live elsewhere, one link away.
assert.ok(!/What I owned, and where\.|What I am learning\./.test(homeHtml), 'Home page must not carry the timeline or learning section')
assert.match(homeHtml, /href="\/experience"/, 'Home page does not link the experience page')
assert.match(experienceHtml, /rel="canonical" href="https:\/\/a7studio\.dev\/experience"/, 'Missing canonical for /experience')
assert.match(labPageHtml, /What I am learning\./, 'The Lab is missing the learning block')
// The CV changes by role, so it is requested by email and never downloaded.
assert.ok(!/samuel-gichu-cv\.pdf/.test(homeHtml), 'Home page must not link a downloadable CV')
assert.match(homeHtml, /Request a CV/, 'Home page is missing the Request a CV action')

// Verify metadata & links
assert.match(homeHtml, /A7Studio\.dev — Samuel Gichu/)
assert.match(homeHtml, /rel="canonical" href="https:\/\/a7studio\.dev\/"/)
assert.match(html, /https:\/\/kakitoo\.com/)
assert.match(html, /https:\/\/synt\.ax\//)
assert.match(html, /https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.tkashapp&amp;hl=en/)
assert.match(html, /https:\/\/chupachap\.co\.ke/)
assert.match(html, /https:\/\/alvin\.finance/)
assert.match(html, /https:\/\/www\.boyahq\.com/)
assert.match(html, /https:\/\/www\.linkedin\.com\/in\/samuel-gichu-a29695b9\//)
assert.ok(!/hello@a7studio\.io/.test(homeHtml), 'hello@a7studio.io is not a confirmed working address')
assert.match(css, /prefers-reduced-motion/)

// Case study pages (spec 0003)
for (const [index, slug] of storySlugs.entries()) {
  const page = storyHtml[index]
  assert.match(page, new RegExp(`rel="canonical" href="https://a7studio\\.dev/work/${slug}"`), `Missing canonical for /work/${slug}`)
  assert.match(page, /<h1/, `Story /work/${slug} has no h1`)
}
assert.match(workIndexHtml, /rel="canonical" href="https:\/\/a7studio\.dev\/work"/, 'Missing canonical for /work')

// Clearance guard: images may only ship when a story is marked cleared (AC-3, AC-4)
const { workItems } = await import('../src/content/work.ts')
const { existsSync } = await import('node:fs')
for (const item of workItems) {
  if (!item.story) continue
  const images = [item.story.cover, ...[item.story.brief, item.story.myPart, item.story.build, item.story.result].flatMap((chapter) => chapter?.images ?? [])].filter(Boolean)
  if (!item.story.screensCleared) {
    assert.equal(images.length, 0, `${item.id} lists images but screensCleared is false`)
    assert.ok(!/<img /.test(storyHtml[storySlugs.indexOf(item.id)] ?? ''), `${item.id} renders an image without clearance`)
    continue
  }
  for (const image of images) {
    assert.ok(image.alt && image.alt.trim().length > 0, `${item.id} image ${image.src} has no alt text`)
    assert.ok(image.width > 0 && image.height > 0, `${item.id} image ${image.src} has no dimensions`)
    assert.ok(existsSync(new URL(`../public${image.src}`, import.meta.url)), `${item.id} image file missing: ${image.src}`)
  }
}

// Every story must be prerendered and listed in the sitemap (AC-5, AC-6)
const sitemap = await readFile(new URL('../dist/client/sitemap.xml', import.meta.url), 'utf8')
for (const loc of ['', '/work', '/experience', '/automations', ...workItems.filter((item) => item.story).map((item) => `/work/${item.id}`)]) {
  assert.ok(sitemap.includes(`<loc>https://a7studio.dev${loc}`), `Sitemap is missing ${loc || '/'}`)
}
assert.deepEqual(
  workItems.filter((item) => item.story).map((item) => item.id).sort(),
  [...storySlugs].sort(),
  'Story slugs in content do not match the pages this check expects',
)

// Lab gate (spec 0005): unpublished entries must not leak, published ones must be complete
const labModule = await import('../src/content/lab.ts')
const { drafts } = await import('../src/content/lab.drafts.ts')
const { readdir } = await import('node:fs/promises')
const distFiles = (await readdir(new URL('../dist/client/', import.meta.url), { recursive: true }))
  .filter((file) => /\.(html|xml|txt|json|js|css|map)$/.test(file))
const distText = (
  await Promise.all(distFiles.map((file) => readFile(new URL(`../dist/client/${file}`, import.meta.url), 'utf8')))
).join('\n').toLowerCase()
// Drafts must not appear anywhere in the built output, JavaScript bundles included
for (const draft of drafts) {
  for (const needle of [draft.name, draft.slug]) {
    assert.ok(!distText.includes(needle.toLowerCase()), `Draft lab entry leaks into built output: ${needle}`)
  }
}
// No route or component may import the drafts file
const { execSync } = await import('node:child_process')
const importers = execSync("grep -rlE \"(from|import\\()\\s*['\\\"][^'\\\"]*lab\\.drafts\" src || true", { cwd: new URL('..', import.meta.url), encoding: 'utf8' })
  .split('\n')
  .filter((file) => file && !file.endsWith('lab.drafts.ts'))
assert.deepEqual(importers, [], `Drafts file is imported by app code: ${importers.join(', ')}`)

for (const entry of labModule.entries) {
  const href = labModule.entryHref(entry)
  const page = await readFile(new URL(`../dist/client${href}/index.html`, import.meta.url), 'utf8').catch(() => '')
  assert.ok(page, `Published lab entry has no page: ${href}`)
  assert.match(page, new RegExp(`rel="canonical" href="https://a7studio\\.dev${href}"`), `Missing canonical for ${href}`)
  assert.ok(sitemap.includes(`<loc>https://a7studio.dev${href}<`), `Sitemap is missing ${href}`)
  if (entry.path) {
    // One page per product (AC-5): no second page under /lab
    assert.ok(!existsSync(new URL(`../dist/client/lab/${entry.slug}/index.html`, import.meta.url)), `${entry.slug} has a duplicate page under /lab`)
    assert.ok(!labIndexHtml.includes(`href="/lab/${entry.slug}"`), `Lab index links to /lab/${entry.slug}`)
  }
  if (entry.revenue) {
    for (const field of ['amount', 'currency', 'period', 'asOf']) {
      assert.ok(entry.revenue[field], `${entry.slug} revenue is missing ${field}`)
    }
  }
  const labImages = [entry.cover, ...[entry.why, entry.stack, entry.learning].flatMap((chapter) => chapter?.images ?? [])].filter(Boolean)
  if (!entry.screensCleared) {
    assert.equal(labImages.length, 0, `${entry.slug} lists images but screensCleared is false`)
    assert.ok(!/<img /.test(page), `${entry.slug} renders an image without clearance`)
  } else {
    for (const image of labImages) {
      assert.ok(image.alt?.trim(), `${entry.slug} image ${image.src} has no alt text`)
      assert.ok(existsSync(new URL(`../public${image.src}`, import.meta.url)), `${entry.slug} image file missing: ${image.src}`)
    }
  }
}
if (labModule.publishedEntries.length === 0) {
  assert.ok(!existsSync(new URL('../dist/client/lab', import.meta.url)), 'No entries are published but /lab was prerendered')
  assert.ok(!/href="\/lab/.test(homeHtml), 'No entries are published but the home page links to /lab')
  assert.ok(!sitemap.includes('/lab'), 'No entries are published but the sitemap lists /lab')
}

// Offer proof links must point at real pages (AC-8)
const { offers } = await import('../src/content/offers.ts')
const knownPaths = new Set(['', '/work', '/lab', '/experience', '/automations', ...workItems.filter((item) => item.story).map((item) => `/work/${item.id}`), ...labModule.entries.map((entry) => labModule.entryHref(entry))])
for (const offer of offers) {
  assert.ok(offer.proof.length > 0, `Offer ${offer.id} has no proof link`)
  for (const proof of offer.proof) {
    assert.ok(knownPaths.has(proof.href), `Offer ${offer.id} links to a page that does not exist: ${proof.href}`)
  }
}

// Automations page (spec 0020): demos only, no invented proof
const automationsHtml = await readFile(new URL('../dist/client/automations/index.html', import.meta.url), 'utf8')
assert.match(automationsHtml, /rel="canonical" href="https:\/\/a7studio\.dev\/automations"/, 'Missing canonical for /automations')
assert.match(automationsHtml, /made-up data/, 'The automation examples must say they are demos')
const automationsText = automationsHtml.replace(/<[^>]+>/g, ' ')
for (const banned of [/\$\s?\d|\bKES\s?\d|USD\s?\d/, /\b\d+\s?%/, /\b\d+x\b/i, /\b(?:saved|saves|save you)\s+(?:you\s+)?\d/i, /testimonial|\bclients?\s+(?:say|rated)|\d\/5|\d+\+ (?:companies|clients)/i, /\bwe (?:build|design|deliver|help|ship)\b/i, /AI (?:expert|specialist|guru)/i]) {
  assert.ok(!banned.test(automationsText), `The automations page makes a claim it cannot back: ${banned}`)
}

// Image budget (AC-9): WebP or AVIF, at most 200 KB
const { statSync } = await import('node:fs')
const shippedImages = [
  ...workItems.flatMap((item) => (item.story?.screensCleared ? [item.story.cover, ...[item.story.brief, item.story.myPart, item.story.build, item.story.result].flatMap((chapter) => chapter?.images ?? [])] : [])),
  ...labModule.entries.flatMap((entry) => (entry.screensCleared ? [entry.cover, ...[entry.why, entry.stack, entry.learning].flatMap((chapter) => chapter?.images ?? [])] : [])),
].filter(Boolean)
for (const image of shippedImages) {
  assert.match(image.src, /\.(webp|avif)$/, `Image must be WebP or AVIF: ${image.src}`)
  assert.ok(statSync(new URL(`../public${image.src}`, import.meta.url)).size <= 200 * 1024, `Image is over 200 KB: ${image.src}`)
}

console.log('Static portfolio content, sections, and metadata checks passed.')
