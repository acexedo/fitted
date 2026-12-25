# Fitted

Paste a CV and see which open jobs fit, measured line by line. Each job is a strip of measuring tape: the longer it is, the
better the fit. Open one to see what it asks for, which line of the CV answers it, and what is missing.

- **The CV stays in the browser.** PDF, Word and text files are read there too. Only the kind of work and where to look are sent.
- **The score can be explained.** Half is the skills a job names (rarer skills count for more, close ones count for half), then
  the kind of work, the years asked for, and how alike the wording is.
- **One more skill, more jobs.** It works out which single skill would bring the most openings within reach.
- **Fresh openings only.** Nothing older than a month is shown, and it can be narrowed to 7 days, 3 days or one.
- **Likely ghosts are set aside, with the reason.** Talent pools, closing dates that have passed, old posts given a new date,
  "worldwide" jobs that turn out to want one country, requests for money, and posts with several smaller warning signs.
- **Filters.** Full time, part time, contract and more; remote, hybrid or in person; city or state. Part-time work and
  internships are rare, so choosing one searches for exactly that.
- Keep jobs, mark the ones applied to, and hide the rest.

## Run it

```
npm install
npm run dev
npm test
```

The openings come through `netlify/functions/jobs.ts`, which `npm run dev` also runs. No key is needed. If the feed starts
refusing requests, get a free key from Himalayas and set `HIMALAYAS_API_KEY` in Netlify, never in the code.

## Where the jobs come from

Jobs open worldwide come first: [Himalayas](https://himalayas.app), [Remotive](https://remotive.com),
[Jobicy](https://jobicy.com) and [Remote OK](https://remoteok.com), each named, linked to and applied to through its own page as
they ask. Choosing a country adds the jobs open to people there, and the boards of companies that hire in Nigeria (Moniepoint,
M-KOPA, LemFi, Yassir) and Canada (Wealthsimple, Jobber, Cohere, 1Password, Fullscript), which is where cities come from.

On Netlify, whole feeds are kept for a few hours so they are asked rarely, and the date each post was first seen is remembered in
Netlify Blobs. That needs no setup. It is what catches old posts with new dates, so it gets better after the site has been live
for a few weeks.

To add a company, look at the address of its careers page and add a line to `boards` in `src/engine/feeds.ts`. Pages on
`greenhouse.io`, `jobs.ashbyhq.com` and `jobs.lever.co` work.

`src/engine/ghost.ts` has every warning sign. `src/engine/` also holds the skill and role lists, the CV reader and the matching.
