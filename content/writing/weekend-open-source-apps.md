---
title: "I spent my weekends building small apps. Now they have a home"
slug: weekend-open-source-apps
date: 2026-12-28
summary: "Almost every weekend this year I built a small app I wanted to use. What they are, the rules they share, what's still rough, and why I made Tool Directory."
readingMinutes: 5
tags: [open-source, rust, desktop, side-projects]
cover: /projects/plugged.webp
---

Almost every weekend this year, I've been building small apps. I wasn't trying to fill a portfolio. I wanted things I would enjoy using every day.

Near the end of the year I counted them and got to somewhere between 10 and 12, depending on what you call an app. Every one is free and open source.

## Where they came from

Most of them start with a question my computer should have been able to answer.

**[Plugged](https://plugged.t21.dev)** came from "is this SSD actually running at full speed?" Device Manager lists your hardware, but it won't tell you that a fast drive is stuck in a slow port. Plugged puts every device next to the link it's using and says what's wrong in one sentence. It only reads, so it can't break anything.

<figure><img src="/projects/plugged.webp" alt="Plugged showing every connected device, grouped by port, with slow links marked." width="1400" height="903" loading="lazy" decoding="async"><figcaption>Plugged. The sound card at the top left has a driver problem, and it says so.</figcaption></figure>

**[Porter](https://porter.t21.dev)** came from "who is sitting on port 3000?" I wrote about [building it](/blog/porter-port-monitor) already.

**[Kitab](https://kitab.t21.dev)** reads PDFs, books and Markdown. It's written in Rust, draws on the GPU, and has no browser engine inside.

<figure><img src="/projects/kitab.webp" alt="Kitab Reader with a PDF open and its contents on the left." width="1400" height="903" loading="lazy" decoding="async"><figcaption>Kitab with a PDF open.</figcaption></figure>

**Turbo Reader** is an RSS reader, and it also has [its own post](/blog/turbo-reader-under-5mb). **Dev Cleaner** finds the caches and old build folders that eat a developer's disk, and removes nothing until you confirm. **[rKey](https://rkey.t21.dev)** gives Windows global hotkeys from a background process of about 1.7 MB. **[Printty](https://printty.t21.dev)** lets every phone on your Wi-Fi use one home printer, and nothing prints until you approve it.

Two are forks, and the credit for the hard parts belongs to the original projects. **tTorrent** builds on qBittorrent. **VLZ** builds on VLC.

## The rules they share

All of them follow the same three:

- **Fast and light.** It should open before I finish the thought, and use almost nothing while it waits.
- **Nice to use.** Small tools get a pass on looking bad. I don't think they should.
- **Free and open source.** No account and no subscription. Your files stay on your computer.

The first rule is why so many of them are in Rust. Turbo Reader, Porter and Dev Cleaner have a Rust core with a web interface, using Tauri. For Kitab, Plugged and rKey I went further and drew the interface with GPUI, so there's no web page in there at all. Tauri is quicker to build with. GPUI is more work, and there is less running underneath. Printty is the odd one out: it's in Go, because I wanted one file you can drop on any computer and forget.

Some of them also talk to AI agents. Plugged has a read-only MCP server, so you can ask Claude why your external drive is slow and it can go and look. tTorrent has one too. It's off by default, and agents can't delete your downloaded files.

## What's still rough

I'm one person with weekends, so here is the honest part.

Most downloads aren't code-signed yet, which means Windows and antivirus tools may warn you about them. Kitab's README opens with a note saying it's not malware, which is a sentence I never planned to write. The Microsoft Store version of Kitab is signed, and the release files come with checksums if you want to be sure.

VLZ is early. The design is done and the interface isn't, so what you see on its page are previews of where it's going. tTorrent is Windows only.

## Tool Directory

Ten apps in ten repos is a bad way to find anything, so I built [Tool Directory](https://tools.t21.dev). It reads GitHub every hour and shows versions, downloads and stars, so I don't type any of it by hand.

By late December our own apps there had passed 23,000 downloads.

It isn't only for my projects. You can:

- suggest a tool you wish existed, and vote for other people's ideas
- submit your own open source project, which gets the same kind of page as ours
- get a short email when a new app or a big release ships

The first community app is already in, and it's one of the most downloaded on the list.

Everything there will stay free, In Sha Allah, with optional ways to support it.

If you've built something small, fast and open source, [submit it](https://tools.t21.dev). And if there's a small thing on your computer that annoys you every day, put it on the ideas board. I have weekends.
