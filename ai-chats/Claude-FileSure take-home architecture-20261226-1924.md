# FileSure take-home architecture

**Created:** 12/24/2026 20:05:46  
**Updated:** 12/26/2026 18:17:58  
**Exported:** 12/26/2026 19:24:11  
**Link:** [Original chat](<https://claude.ai/chat/d08ffc44-8e23-3afa-8d0a-3a5c97f2001a>)  

## User:

> 12/24/2026 20:05:46

A company’s story
Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.
FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.
Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.
There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by Saturday, 26 December at 11:59 pm India time.
The task: tell a company’s story
Companies file forms every year, and the raw list is hard to read. Build a page that turns one made-up company’s filings into a story a business owner understands in a minute. It should:

* Show what happened to the company, year by year
* Show how revenue and profit changed
* Find the problems hidden in the data, and tell the reader how you handled them
* Make it work as well on a phone as on a laptop

[Download the filings (JSON)](https://careers.filesure.in/public/data/filings.json)
Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).
Design counts as much as the code. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

* How clear and pleasant it is to use, the first time, with no instructions
* Layout, typography, spacing and colour
* How it looks and works on a phone as well as on a laptop
* What it shows when the input is empty, wrong, or very long

What to send

1. Live link to the page. It must open for anyone, without signing in.
2. Code repository. A public GitHub link, with all your code pushed.
3. Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a file in a folder named ai-chats in your repository. The easiest way is a chat-export browser extension, which saves the whole chat as Markdown or PDF in one click. Or open the chat, press Ctrl+P (Cmd+P on a Mac) and choose “Save as PDF”. Check the file shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
4. A video, 10 minutes or less, with your screen, face and voice. Show the page working, explain one design decision you are proud of, walk through the code, and show at least one place the AI got something wrong and how you caught it.

Without the AI chats and the video, the project is not reviewed.
The next round: live, with your AI tools
If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.
What we look at

* Does it work? We know every problem we put in the data. We’ll check which ones you found.
* Is it well designed? Would a first-time visitor understand it and enjoy it?
* How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
* Do you understand what you built? Can you explain it simply?

here is an assessment i got from filessure explain it to me, i already know but i want you to clear eveything and tell me the archite cture and the pipeline

## Assistant:

> 12/24/2026 20:06:08 · claude-sonnet-5-6

> Noting the deadline and what must be shared.

I'll check the data file first, so the architecture fits what's actually in it.

## What they're asking

FileSure holds government filing records for Indian companies. Raw filing lists are hard to read, so you turn **one made-up company's filings into a one-minute story** for a business owner.

**The page must show**
- What happened, year by year
- How revenue and profit changed
- The problems hidden in the data, and how you handled each one
- A good layout on both phone and laptop
- Sensible behaviour with empty, wrong or very long input

**You send** a live link, a public GitHub repo, all your AI chats, and a video of 10 minutes or less with your screen, face and voice.

**Deadline:** Saturday, 26 December, 11:59 pm IST.

**What they're really testing:** whether you catch bad data, design clearly, steer AI well and can explain your own code.

## Architecture

You need no backend, database or LLM API. It's a static site, and everything runs in the browser.

I suggest **React, Vite and plain CSS or Tailwind**, hosted on Vercel. If you can't comfortably explain React, use plain HTML and JavaScript, because they'll ask you to change the code live.

## Pipeline

```
filings.json (preloaded sample, or user upload/paste)
      ↓
1. Load       parse JSON, catch broken files
      ↓
2. Validate   check required fields and types
      ↓
3. Normalise  one format for dates, money, years
      ↓
4. Detect     find problems, record each as an "issue"
      ↓
5. Derive     yearly events, revenue, profit, % change
      ↓
6. Narrate    plain sentences from fixed templates
      ↓
7. Render     summary → chart → timeline → data issues
```

Steps 1–6 are plain functions, separate from the UI. That makes them easy to test and explain. Writing the sentences from templates means the page can't invent facts.

```
src/
  data/        sample filings.json
  lib/         parse, validate, normalise, detect, derive, narrate
  components/  Summary, RevenueChart, Timeline, Issues, FileInput
  App.jsx
ai-chats/
README.md
```

## Problems to look for

I couldn't open the data file, so these are **common possibilities, not findings**:
- Duplicate or revised filings for the same year
- A missing year
- Money in mixed units (rupees, lakh, crore)
- Mixed date formats, or numbers stored as text
- Impossible values, such as profit higher than revenue
- Events in an impossible order

Never fix anything silently. For each issue, show what was wrong, what you did and which number it affects.

## Order of work

1. Read the JSON yourself and note anything odd (20 min)
2. Build the logic, steps 1–6 (60 min)
3. Build the UI, phone layout first (60 min)
4. Test empty, broken and huge input, then deploy (40 min)
5. Record the video and export the chats (separate from the 3 hours)

While you work, write down every mistake the AI makes, since the video needs at least one. **This chat counts too**, so export it unedited with the others.

**Next step:** attach `filings.json` here, and we'll go through the actual problems before writing any code.

## User:

> 12/24/2026 20:06:16

> File: filings.json

## Assistant:

> 12/24/2026 20:06:36 · claude-sonnet-5-6

> Checking the figures for each year against the filings.

I found **6 problems to handle** and 2 more worth a note.

## Problems and how to handle them

| # | What's wrong | What the page should do |
|---|---|---|
| 1 | `S1081` appears twice, with two date formats | Count it once |
| 2 | Money is in rupees, lakhs and crores | Convert everything to one unit, then display lakh or crore |
| 3 | **2023-24 says 8.91 lakhs** revenue, between ₹6.38 crore and ₹11.25 crore. It's very likely crores | Show ₹8.91 crore, marked "unit corrected, please verify", with the filed value visible |
| 4 | **2020-21 accounts are missing** | Leave a visible gap in the chart, with no estimate |
| 5 | 2021-22 was filed again as "Revised": revenue 402.9 → 412.9 lakh, profit 31.5 → 29.8 lakh | Use the revised figures and show the originals |
| 6 | **Loan "repaid" in June 2019, before it was registered** in January 2020 | Flag the date as doubtful and don't calculate how long the loan ran |

On number 6, the ID `S1190` falls between filings from December 2022 and October 2023, so the year may really be 2023. IDs aren't perfectly in date order, so call this a clue, not a fact.

**Worth a note**
- **Annual returns** appear only for 2016-17, 2017-18 and 2022-23. There are no 2025-26 accounts either, though they'd normally be due by now. Say "not in this data", not "the company didn't file".
- **2016-17 is a part year** because the company started in July 2016, so growth from it looks inflated.

## The story in numbers

| Year | Revenue | Profit or loss |
|---|---|---|
| 2016-17 | ₹18.4 lakh | −₹3.1 lakh |
| 2017-18 | ₹96.4 lakh | ₹4.1 lakh |
| 2018-19 | ₹2.15 crore | ₹18.2 lakh |
| 2019-20 | ₹1.98 crore | −₹22.6 lakh |
| 2020-21 | missing | missing |
| 2021-22 | ₹4.13 crore | ₹29.8 lakh |
| 2022-23 | ₹6.38 crore | ₹54 lakh |
| 2023-24 | ₹8.91 crore* | ₹77 lakh* |
| 2024-25 | ₹11.25 crore | ₹1.02 crore |

\*unit corrected

**Headline for the page:** "From ₹18 lakh to ₹11 crore in revenue, with two loss-making years along the way."

## Page layout
1. Company name and headline
2. Three figures: latest revenue, latest profit, years on record
3. Revenue and profit charts, with the gap and corrected year marked
4. Year-by-year timeline: directors, share money (₹45 lakh) and the ₹1.2 crore loan
5. "Things to check" with the problems above

On the timeline, place accounts by **financial year**, not filing date.

**Next step:** I can build the logic first (`normalise` and `detect`), so you can check it against this table before we touch the design.

## User:

> 12/24/2026 20:19:29

yeah sure, go through each step one by one

## Assistant:

> 12/24/2026 20:19:40 · claude-sonnet-5-6

> Planning the first step of the program.

Step 1 is loading the file. I'll run the code here before giving it to you.

## Step 1: Load

**Its job:** take the raw file text and return either the filings or a clear error message. It never crashes the page.

First create the project:

```bash
npm create vite@latest filesure-story -- --template react
cd filesure-story
npm install
```

Then add `src/lib/load.js`:

```js
const MAX_CHARS = 2_000_000;

export function load(text) {
  if (!text || !text.trim()) return fail("The file is empty.");
  if (text.length > MAX_CHARS) return fail("The file is too large (over 2 million characters).");

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return fail("This is not valid JSON.");
  }

  if (!Array.isArray(data?.filings)) return fail("No list of filings found in this file.");
  if (data.filings.length === 0) return fail("This file has no filings.");

  return {
    ok: true,
    company: String(data.company || "Unnamed company"),
    filings: data.filings,
  };
}

function fail(error) {
  return { ok: false, error };
}
```

**How to explain it in your video**
- It takes **text**, not a file, so the sample, an upload and pasted JSON all use the same function.
- `data?.filings` stops a crash when the file contains only `null`.
- It returns `{ ok: false, error }` instead of throwing, so the screen can simply show the message.
- The size limit covers the "very long input" case. The number is my choice, so you can change it.

I tested empty text, broken JSON, `null`, `{}` and an empty list, and each returned an error message. A file containing one blank filing, `[{}]`, **still passes**. That's intentional: checking individual records is step 2's job.

**Next is step 2, Validate:** check each filing and set aside bad ones with a reason, without rejecting the whole file. Run step 1 first, then say "next".

## User:

> 12/24/2026 20:22:27

lets make a simple hyml css one

## Assistant:

> 12/24/2026 20:22:41 · claude-sonnet-5-6

> Choosing the web stack and checking how the files load.

Good choice, it'll be easier to explain and change live. You'll still need a little JavaScript for loading and checking the data, and the `load.js` from step 1 works unchanged.

**Step 1 is now plain HTML, CSS and JavaScript**, in `company-story-step1.zip`. No React and no build tool.

```
index.html       the page
style.css        the styling
app.js           connects the page to the logic
src/lib/load.js  step 1: load
filings.json     the sample data
```

**Run it**

Unzip it, open a terminal in that folder and run:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`. You should see **Tarangini Packaging Private Limited** and **19 filings loaded**. Double-clicking `index.html` won't work, because browsers block these JavaScript files when opened that way.

**Try breaking it:** upload an empty file, then a text file renamed to `.json`. Each should show a red error message.

**What `app.js` does**
1. Fetches the sample when the page opens.
2. Listens for an uploaded file.
3. Sends both through the same `load()` function.
4. Shows either the company name or the error.

It uses `textContent`, not `innerHTML`, so text inside an uploaded file can't run as code on your page. That's a good point for your video.

I checked the JavaScript and loaded the sample from the command line, but I haven't viewed the page in a browser. Check it on your laptop, then say **"next"** for step 2, Validate.

> File: [company-story-step1.zip](https://claude.ai/api/organizations/04d6a7fa-b23a-421a-ab1b-c115d2bcb970/files/600ee391-925e-457b-8585-b3fa18164132/contents)

## User:

> 12/24/2026 20:26:44

[![Screenshot 2026-12-24 202627.png](https://claude.ai/api/04d6a7fa-b23a-421a-ab1b-c115d2bcb970/files/b0c54ba5-3dc9-49c9-a4f5-b76fa8850a1f/preview)](https://claude.ai/api/organizations/04d6a7fa-b23a-421a-ab1b-c115d2bcb970/files/b0c54ba5-3dc9-49c9-a4f5-b76fa8850a1f/contents)

[![Screenshot 2026-12-24 202616.png](https://claude.ai/api/04d6a7fa-b23a-421a-ab1b-c115d2bcb970/files/e179fcf3-5dd2-46b9-a1dd-27f4e86f9f96/preview)](https://claude.ai/api/organizations/04d6a7fa-b23a-421a-ab1b-c115d2bcb970/files/e179fcf3-5dd2-46b9-a1dd-27f4e86f9f96/contents)

## Assistant:

> 12/24/2026 20:27:04 · claude-sonnet-5-6

> Writing the validation script next.

Step 1 works. The `404` for `favicon.ico` only means there's no tab icon yet, so ignore it. I'll build step 2 now.

## Step 2: Validate

**Its job:** check each filing, skip the unusable ones and say why. One bad record no longer breaks the whole file.

Unzip `company-story.zip` into a new folder, run the same server command there, and refresh with Ctrl+F5.

| Try this | You should see |
|---|---|
| The sample | 19 filings ready, 0 skipped |
| Upload `bad.json` | 1 filing ready, 5 skipped, each with a reason |

**What's new**
- `validate.js` returns two lists: `valid` and `rejected`.
- `date.js` accepts both `2019-10-29` and `29/10/2019`, and rejects impossible dates such as 31 February.
- The screen lists at most 20 skipped rows, so a huge bad file doesn't flood the page.

**Say this in your video:** "Invalid and suspicious are different things." All 19 sample filings are **valid**, meaning they can be read. The duplicate, the wrong unit and the odd loan date are **suspicious**, and step 4 catches those.

**Before recording:** close your other browser tabs. Your screenshot shows personal ones that the reviewers would see.

**Next is step 3, Normalise:** convert all money to rupees and all dates to one format. Say **"next"** when this works.

> File: [company-story.zip](https://claude.ai/api/organizations/04d6a7fa-b23a-421a-ab1b-c115d2bcb970/files/4da2da66-fd8f-4975-8189-cfad69ba81f9/contents)

## User:

> 12/24/2026 20:29:10

Need the whole steps at once cause it break the continunity of the project then i will thorough the whole code and check something is wrong or not

## Assistant:

> 12/24/2026 20:30:46 · claude-sonnet-5-6

> Checking the dates and amounts for errors.

Here's the whole thing in one go. I'll build it, test it and look at it at phone and laptop sizes before sending.

> Fixing where the annual return is filed in the timeline.

One mistake of mine shows up in the screenshots: annual returns are listed under the year they were **filed**, not the year they **cover**. I'm fixing that now.

The whole project is built and in `company-story.zip`. Unzip it into a new folder and run `python -m http.server 8000` as before.

It shows a headline and key figures, revenue and profit charts, a year-by-year timeline and a "Things to check" list. In a test browser at phone and laptop widths, there were no errors or sideways scrolling. Empty, broken and very long input were handled too.

**Read the code in this order**

| File | What to check |
|---|---|
| `load.js`, `validate.js`, `date.js` | Which input gets rejected, and why |
| `normalise.js` | Lakh and crore conversion |
| `detect.js` | **The most important one**: every data problem |
| `story.js` | The sentences and chart rows |
| `app.js` | Putting it on screen |
| `style.css` | Phone rules at the bottom |

**Judgement calls you should agree with**
- **2023-24 is changed** from lakhs to crores. It's our inference, so the page marks it and shows the filed value.
- **The unit check** can't catch a mistake in the first or last year.
- **"Accounts due by 30 October"** is an approximation that ignores extensions.
- **Loans** are matched by lender and amount, so part repayments would be flagged wrongly.

**For your video:** my first version put the 2022-23 annual return under 2023-24, because it grouped by filing date. I caught it in the screenshot and fixed it in `story.js`. You can use it, but say honestly that the AI caught its own error. It's stronger if you also find one yourself.

**Before you submit**
1. Test it on your actual phone once it's online.
2. Push to a public GitHub repo, and add an `ai-chats` folder with this full chat.
3. Turn on GitHub Pages under Settings → Pages, then open the link in a private window.
4. Change some of the design so it reflects your choices, and be ready to explain why.

Once you've read through it, send me anything that looks wrong or that you can't explain.

> File: [company-story.zip](https://claude.ai/api/organizations/04d6a7fa-b23a-421a-ab1b-c115d2bcb970/files/2a761c18-83aa-40a1-87cc-85c9f635d212/contents)

## User:

> 12/25/2026 22:40:02

generate me a demo file of JSON so that i can check on diff files also there is a need to improve the Frontend of the webpage so it showcase every angle clearly and there is need of some graphs and charts too and then the need to deploy it  so that it can work on both phone and desktop

## Assistant:

> 12/25/2026 22:41:19 · claude-sonnet-5-6

> Planning the demo files and chart layout.

I'll add test files, redraw the page with proper graphs, then check it at phone and laptop sizes.

> Fixing how the charts fit a phone screen.

On the phone screenshot the latest year is cut off, which is the most important column. Fixing that.

I've added the graphs and the demo files to `company-story.zip`. **It isn't online yet**, because it has to go into your GitHub account. The steps are below.

**What's new on the page**
- Five headline figures, including profit margin and profitable years
- Charts for revenue, profit and loss, and profit margin, plus a full table
- Directors, shares and loans at a glance
- Jump links, and a menu at the top to switch between test files

**Test files** (in `demos/`)

| Menu choice | What it tests |
|---|---|
| Steady growth | Clean company, no losses |
| Falling company | Losses, directors leaving, loans |
| Messy data | Duplicate, wrong unit, missing years, unreadable rows |
| Only one year | Too little data for trends |
| Thirty years | Long history and a very long name |
| No filings / Broken file | Error messages |

I ran all of them at phone and laptop widths with no page errors.

**Put it online with GitHub Pages**

1. On github.com, create a **public**, empty repository called `filesure-story`.
2. Unzip into a new folder, open a terminal there and run:
```bash
git init
git add .
git commit -m "Company story page"
git branch -M main
git remote add origin https://github.com/Priyansh07J/filesure-story.git
git push -u origin main
```
3. In the repo, open **Settings → Pages**. Choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
4. After a minute or two, open `https://priyansh07j.github.io/filesure-story/` on your phone and laptop.

**Before adding `ai-chats`:** your earlier screenshots show browser tabs and your chat list, and a public repo lets anyone see them. FileSure wants the chats unedited, so you could ask them whether a private way to send these is acceptable.

You have until **tomorrow (Saturday) at 11:59 pm**, so deploy tonight and keep tomorrow for the video. Send me the live link once it's up, or the error if a step fails.

> File: [company-story.zip](https://claude.ai/api/organizations/04d6a7fa-b23a-421a-ab1b-c115d2bcb970/files/fdea1f16-dde7-4ccc-a07e-31cb432bc29a/contents)

## User:

> 12/25/2026 22:54:10

https://github.com/Priyansh07J/filesure-story

now check this repo i havent deployed it yet

## Assistant:

> 12/25/2026 22:54:33 · claude-sonnet-5-6

> Comparing the live deployment steps with the README.

Your repo looks good. All the project files match the latest version I tested, and it's **ready to deploy**.

**Deploy now**
1. Open [Settings → Pages](https://github.com/Priyansh07J/filesure-story/settings/pages).
2. Under **Source**, choose **Deploy from a branch**.
3. Pick **main** and **/ (root)**, then click **Save**.
4. Wait a minute or two, then open `https://priyansh07j.github.io/filesure-story/`.

The page uses relative file paths, so it should work under that address without code changes.

**Small fixes before you submit**
- **`bad.json`** is a leftover from step 2 and isn't in the page's menu. Remove it.
- **`ai-chats/`** isn't there yet, and FileSure says they won't review the project without the chats.
- **The README** should have the live link near the top. Add this line under the title:
```
Live: https://priyansh07j.github.io/filesure-story/
```

To remove the file and push your README edit, run this in your project folder:

```bash
git rm bad.json
git add README.md
git commit -m "Add live link, remove leftover test file"
git push
```

Once it's live, check on your phone that the charts show the latest year and the company menu works. Then send me a screenshot if anything looks off.

## User:

> 12/26/2026 17:53:34

Need another way to deploy like render or something cause i dont have premium of github

## Assistant:

> 12/26/2026 17:53:44 · claude-sonnet-5-6

> Checking the deployment settings for the site.

Render works well for this, and a static site there is free. It's listed at $0 static site compute, with workspace allowances, and static sites stay available without the idle spin-down of free web services.

1. Sign in at [dashboard.render.com](https://dashboard.render.com).
2. Click **New → Static Site**. Don't pick "Web Service".
3. Connect `Priyansh07J/filesure-story`.
4. Fill in:

| Setting | Value |
|---|---|
| Name | `filesure-story` |
| Branch | `main` |
| Build Command | leave empty |
| Publish Directory | `.` (a single dot) |

5. Click **Deploy Static Site**.

Render will give you an address ending in `.onrender.com`. Use the exact one it shows, since it may add extra letters to the name. Open it in a private window and on your phone.

GitHub Pages itself doesn't need a paid plan for a **public** repo. If GitHub asked you to upgrade, check whether the repo was switched to private. It must be public for your submission anyway.

**The deadline is tonight at 11:59 pm**, so finish in this order:
1. Deploy, and add the live link to the README.
2. Export this chat into `ai-chats/` and push it.
3. Record the video (10 minutes or less, with screen, face and voice).
4. Submit by about **11 pm**, to leave room for upload problems.

If the deploy fails, send me a screenshot of the Render log.

## User:

> 12/26/2026 17:58:43

Done with deployment give me another morphed file to check this on my deployed website also there should have been a download option too so that one can download the whole report

## Assistant:

> 12/26/2026 17:59:23 · claude-sonnet-5-6

> Adjusting the SVG charts for print scaling.

I'll check your latest repo first, then add the download button and test it.

I made you a new test company and added a **Download report** button.

**Test on your live site:** click **Open file** and pick `vasundhara-test.json`. You should see:

| Planted problem | What the page should say |
|---|---|
| 2018-19 filed twice | Counted once |
| 2020-21 in the wrong unit | Shown as ₹2.51 crore, marked * |
| 2021-22 missing | A gap in the charts |
| 2022-23 revised | Uses ₹3.72 crore |
| Loan repaid before registration | Date doubtful |
| 2025-26 in "dollars" | 1 filing could not be read |

**Download report** opens the print window. Choose **Save as PDF** to get the whole report, including charts, table and problems. I checked the PDF layout in a test browser, not on a real phone, so try it on yours.

**Push the update**

Unzip `report-download-update.zip` into your project folder, replacing the old files, then run:

```bash
git pull
git add .
git commit -m "Add report download"
git push
```

Render should redeploy on its own after the push.

**Fix your README:** it has no live link, and the "Run" instructions are gone. Add this under the title, with your real Render address:

````markdown
Live: https://YOUR-SITE.onrender.com

## Run
    python -m http.server 8000
Then open http://localhost:8000
````

Then stop adding features. With about six hours left, the **AI chats and video** matter most, because the project isn't reviewed without them.

> File: [report-download-update.zip](https://claude.ai/api/organizations/04d6a7fa-b23a-421a-ab1b-c115d2bcb970/files/23f019d2-5dc5-43d1-9d86-7d591d5e120e/contents)

> File: [vasundhara-test.json](https://claude.ai/api/organizations/04d6a7fa-b23a-421a-ab1b-c115d2bcb970/files/e5b6021e-b9bf-4d7b-9e3c-b79c5e946147/contents)

## User:

> 12/26/2026 18:12:33

the project is done i tested everything and its working fine

## Assistant:

> 12/26/2026 18:12:43 · claude-sonnet-5-6

Great work. Now finish the submission.

**Video plan (aim for 7–8 minutes)**

| Time | Show |
|---|---|
| 1 min | The live page on laptop, then on phone |
| 1 min | Upload `vasundhara-test.json`, then the broken file |
| 1 min | One design choice: **nothing is changed silently**, so corrections are marked and explained |
| 3 min | The code: `load → validate → normalise → detect → story → render`, spending most time on `detect.js` |
| 1 min | An AI mistake: annual returns were listed under the filing year instead of the year they cover |

For that mistake, say the AI noticed it in its own screenshot test. Don't claim you found it unless you did.

**Checklist before you send**
- [ ] The live link opens in a private window
- [ ] The README has the live link
- [ ] The latest code is pushed
- [ ] This chat, and any other AI chat used for the task, is saved in `ai-chats/` and pushed
- [ ] Your own messages show in full in the export
- [ ] Share links for the chats are ready
- [ ] The video has your screen, face and voice, is 10 minutes or less, and its link opens without access requests
- [ ] Everything is sent from the **Send your work** tab

Try to submit by **11 pm**. All the best, Priyanshu!

## User:

> 12/26/2026 18:17:51

Export this whole chat so that i can create a folder in the main one name ai chats and save it there

## Assistant:

> 12/26/2026 18:17:58 · claude-sonnet-5-6

> Listing privacy-sensitive items to check before sharing.

I shouldn't write it out for you. FileSure's instructions say a chat written out by the AI is a rewrite and isn't the real chat, so you need to export it from the browser.

**Export it**
1. Open this chat on your laptop and scroll to the top, then back down, so every message loads.
2. Use a chat-export browser extension to save it as **Markdown or PDF**. Or press **Ctrl+P → Save as PDF**.
3. Open the file and check that it starts with the assessment you pasted, ends with the latest message and shows all your messages in full.

If Ctrl+P cuts off parts of the chat, use an extension. Also create a **share link** with the Share button, since they ask for that too.

**Add it to your project**

The folder must be named `ai-chats`, with a hyphen. Create it inside your project folder, put the file there, then run:

```bash
git pull
git add ai-chats
git commit -m "Add AI chat export"
git push
```

**Check for private details before pushing**

Your repo is public. Look through both the exported file and the share link (open it in a private window) for:
- The screenshots showing your browser tabs and chat list
- Notes the assistant looked up about your job search, which may appear in expandable tool steps
- Phone number, email or other applications

FileSure wants the chats **unedited**, so don't cut anything yourself. If something private shows, email them and ask whether you can send the chat privately instead. With the deadline tonight, send that email now and submit on time either way.

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
