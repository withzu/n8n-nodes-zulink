# Zulink for n8n

**Create branded short links and bio pages, connect domains and pull click
analytics in your n8n workflows.**

[Zulink](https://zulink.co) is the link management platform for branded short
links on your own domain: redirects by country and device, A/B tests, links
that open in the app and click analytics without cookies, all hosted in the
EU. This community node brings Zulink into [n8n](https://n8n.io), so every
link your business sends out can be created, updated and measured
automatically.

## What you can automate

- **A short link for every new product, post or listing.** Trigger on your
  shop, CMS or RSS feed and create `go.example.com/<slug>` with UTM parameters
  and tags.
- **Campaign links in bulk.** Turn a Google Sheet or Airtable base into
  branded links in one run.
- **Weekly click reports.** Read the project's analytics on a schedule and post
  the numbers to Slack or email.
- **A bio page that is always up to date.** Add a button for every new video,
  episode or article, without touching the buttons already there.
- **React to new links.** The Zulink Trigger starts a workflow when someone on
  your team creates a short link, for example to announce it in Slack.
- **Smart redirects without code.** Send iPhone users to the App Store,
  Android users to Google Play and every country to its own shop.
- **AI agents that manage links.** The node works as a tool for n8n's AI
  Agent, so an agent can create and look up links on its own.

## Installation

In n8n, open **Settings → Community Nodes → Install**, enter
`n8n-nodes-zulink` and confirm.

## Credentials

1. [Sign up for Zulink](https://zulink.co) for free and create a project.
2. Open **Project settings → API tokens** and create a token. Its role decides
   what the workflow may do.
3. In n8n, create a **Zulink API** credential and paste the token. The token
   belongs to one project, so no operation asks for one.

## Operations

| Resource | Operations                                                             |
| -------- | ---------------------------------------------------------------------- |
| Link     | Create, Get, Get Many (with Return All), Update, Delete, Get Analytics |
| Bio Page | Create, Get, Get Many, Update, Delete, Add Button, Get Analytics       |
| Domain   | Add, Get, Get Many                                                     |
| Project  | Get Analytics                                                          |

Links, bio pages and domains are picked from a searchable list or named by ID.

Workflows built with version 1 of the node keep running unchanged, including
**Domain: Remove** and **Project: Get**, which version 2 no longer offers.

The **Zulink Trigger** node starts a workflow for every new link, optionally
only for one domain or tag. It checks for new links on the schedule you set; the
first check after activation marks the starting point and reports nothing.

When you create a link, you pick one of your verified domains from a list or
write its hostname, for example `go.example.com`. Create and Update cover every
link setting Zulink offers:

- [Geo and device targeting](https://zulink.co/features/geo-targeting) and
  [A/B tests](https://zulink.co/features/ab-testing), as a form or as JSON
- [Open in app](https://zulink.co/features/open-in-app) for YouTube and other
  apps
- [Password protection, country allowlists and bot blocking](https://zulink.co/features/link-firewall)
- [Custom link previews](https://zulink.co/features/link-previews) and
  [OpenGraph Designer](https://zulink.co/features/open-graph-designer)
  templates
- UTM parameters, tags, notes and expiry dates

**Remove Settings** on Update takes settings such as a password, expiry date,
targeting or A/B test off a link again. **Filters** on Get Many narrow the
result by domain, tags, expiry date and settings, for example all links tagged
`sale` that expire this week.

Features outside the project's plan fail with a clear `plan_required` error.
Each token can send 240 requests and 60 changes per minute.

## Example workflow

[`examples/create-short-link.json`](https://github.com/withzu/n8n-nodes-zulink/blob/main/examples/create-short-link.json)
turns the title and URL of a new post into a tagged short link with UTM
parameters:

1. Copy the content of the file and paste it into an empty n8n workflow.
2. In **Create short link**, select your Zulink credential and one of your
   domains.
3. Select **Execute workflow**. The output contains the `shortUrl`.

Replace the first two nodes with your own trigger, for example an RSS feed, a
shop or a form, to create a link for every new item.

## Try Zulink

Zulink is free to start: connect your own domain, create branded short links
and see every click, without cookies and hosted in the EU.

**[Create your free account on zulink.co →](https://zulink.co)**

## Development

```bash
pnpm install
pnpm run dev    # starts n8n with this node loaded
pnpm run lint
pnpm run build
pnpm test       # checks the build
```

The node is declarative wherever one request is enough and has no runtime
dependencies, as n8n requires for verified community nodes. Do not run the linter with `--fix` unchecked: it
rewrites the `url` keys of JSON examples in descriptions to `URL`.

To release, run `pnpm run release` on `main`. It asks for the version, tags it
and pushes; GitHub Actions then publishes to npm with provenance.

---

[Zulink](https://zulink.co) is built by
[The Zu Company](https://thezucompany.com).
