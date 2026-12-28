---
title: "The lock on your bank account is from 1977. Here's what replaces it"
slug: post-quantum-what-to-do-now
date: 2026-12-28
summary: "What the December 2026 encryption headlines actually said, why quantum computers matter before they exist, and what a small team can do about it now."
readingMinutes: 5
tags: [security, post-quantum, cryptography, engineering]
cover: /writing/post-quantum-what-to-do-now/1.webp
---

The lock on your bank account is older than the internet. RSA was designed in 1977. Together with its younger cousin, elliptic curve cryptography, it still guards your bank, your chats and your logins, and for almost 50 years it has done the job well.

Then in December 2026 it was suddenly in the news. AI had found weaknesses in encryption, and the US government was telling everyone to move. So is your money safe? Today, yes. The longer answer is worth five minutes, especially if you build or run software.

## What was actually announced

On December 2, the NSA, CISA and the White House cyber office put out a [joint statement](https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities). It says American AI companies have "disclosed discoveries that impact the security of some cryptography currently in use". It doesn't say which cryptography, or how bad the discoveries are.

It also says these advances "do not present an immediate and widespread threat". That sentence got a lot less attention than the first one.

The next day Google [published a statement](https://blog.google/innovation-and-ai/technology/safety-security/post-quantum-cryptography-statement) signed with Amazon, Anthropic, Apple, Cloudflare, Microsoft, OpenAI and Oracle, backing the move to the new post-quantum standards "as soon as possible".

So nothing broke that week. The people who know the most about it said to stop waiting and start moving.

## The slower threat

RSA is safe because multiplying two huge primes is easy and undoing it is not. A normal computer has no practical way back. A big enough quantum computer does, and we've known that since the 1990s.

Nobody has one today. What keeps changing is the estimate of how big it has to be:

| Year | Estimate for breaking RSA-2048 | Source |
|---|---|---|
| 2012 | About 1 billion physical qubits (for a 2,000-bit number) | [Fowler and others](https://arxiv.org/abs/1208.0928) |
| 2019 | 20 million | [Gidney and Ekerå](https://arxiv.org/abs/1905.09749) |
| 2025 | Under 1 million | [Gidney](https://arxiv.org/abs/2505.15917) |
| 2026 | Under 100,000 | [Webster and others](https://arxiv.org/abs/2602.11457), a preprint |

These are estimates on paper, and each one assumes hardware that doesn't exist yet. But the target got about 10,000 times smaller in 14 years, while nobody was touching the lock at all.

## Why it matters before the machine exists

Someone can copy your encrypted traffic today, put it on a disk, and wait. Security people call this "harvest now, decrypt later".

For most data that's fine. Nobody will care about my grocery order in 2036. Medical records, identity documents, contracts and source code are different. If something has to stay private for ten years or more, the clock on it has already started.

## The new locks are already here

In 2024 NIST published three standards built on maths that quantum computers have no known shortcut for. [ML-KEM](https://csrc.nist.gov/pubs/fips/203/final) agrees on keys. ML-DSA and SLH-DSA sign things.

You've probably used the first one today. [Chrome](https://security.googleblog.com/2024/09/a-new-path-for-kyber-on-web.html) ships it. Cloudflare supports it for the sites behind it. [Signal](https://signal.org/blog/pqxdh/) and [iMessage](https://security.apple.com/blog/imessage-pq3/) have their own post-quantum protocols.

Most of these run in hybrid mode, which I think is the smartest part of the whole plan:

```mermaid
flowchart LR
  A["X25519<br/>today's lock"] --> S["One shared secret"]
  B["ML-KEM-768<br/>the new lock"] --> S
  S --> T["Encrypted connection"]
```

The old lock and the new one are used together, and an attacker has to break both. If the new maths turns out to have a flaw, you're no worse off than before.

## The dates

Two sets of dates matter for planning.

NIST's [draft transition plan](https://csrc.nist.gov/pubs/ir/8547/ipd) deprecates the weaker sizes, which includes RSA-2048, after 2030. RSA and elliptic curves of every size are disallowed after 2035. It's still a draft, so check it again before you put it in a contract.

The UK's [NCSC](https://www.ncsc.gov.uk/guidance/pqc-migration-timelines) works backwards from the same year: know what you have and have a plan by 2028, finish the important parts by 2031, finish everything by 2035.

2035 sounds far away until you remember how long it takes to replace anything that signs firmware.

## What I'd do in a small team

You don't need a cryptographer for the first steps. You need a list.

1. **Find where you use it.** TLS, SSH, VPNs, login tokens, signed releases, backups. The code you wrote is usually the small part. Most of it sits in libraries and in services you pay for.
2. **Write down how long each thing must stay secret.** That gives you the order to work in.
3. **Update the boring stuff.** Recent browsers, TLS libraries and CDNs already support hybrid key exchange, so for a normal web app a lot of this is an upgrade and a check that it's on.
4. **Don't write your own.** Use the NIST standards through a library that many other people use.
5. **Ask your vendors one question:** "What is your post-quantum plan?" A good vendor will have a page to send you.

And make the algorithm easy to change. If switching it means touching forty files, that is the thing to fix first, whatever happens with quantum computers.

## I made a guide for this

I wanted people outside security to understand this too, so I put the whole story into a free visual guide, in plain words and nine languages. It has a simulator that shows what breaks and what doesn't, and a ten-step checklist where every step links to official guidance. There's also a prompt you can give your coding agent. It lists the cryptography in your repo and waits for your yes before it changes anything.

<figure><img src="/writing/post-quantum-what-to-do-now/1.webp" alt="The Q-Day guide's first screen." width="1400" height="875" loading="lazy" decoding="async"><figcaption>Q-Day, the guide. It's free and there's nothing to sign up for.</figcaption></figure>

It's at [qday.t21.dev](https://qday.t21.dev). If you work in security, infrastructure or fintech and something in it is wrong or missing, please tell me. I'd rather fix it than be confidently wrong about encryption.
