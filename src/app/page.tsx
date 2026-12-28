import Link from "next/link";
import { bio, certifications, education, facts, headlines, log, person, work } from "@/data/site";
import { getCalendars, getProjects, getTotalStars } from "@/lib/github";
import { getPosts, postHref } from "@/lib/posts";
import { Icon, type IconId } from "@/components/site/icons";
import { HeroArt } from "@/components/site/hero-art";
import { Headline } from "@/components/site/headline";
import { Photo } from "@/components/site/photo";
import { Activity } from "@/components/site/activity";
import { Work } from "@/components/site/work";
import { WhatIDo } from "@/components/site/what-i-do";
import { ProjectCards, ProjectDialogs } from "@/components/site/projects";
import { Effects, Log } from "@/components/site/effects";
import { OffClock } from "@/components/site/off-clock";

export const revalidate = 21600;

function Head({ id, icon, title, aside }: { id: string; icon: IconId; title: string; aside?: React.ReactNode }) {
  return <div className="sh"><h2 id={id}><Icon id={icon} />{title}</h2>{aside && <small>{aside}</small>}</div>;
}

export default async function Home() {
  const [calendars, projects, stars, posts] = await Promise.all([getCalendars(), getProjects(), getTotalStars(), Promise.resolve(getPosts())]);
  const today = new Date().toISOString().slice(0, 10);
  const cards = work.map(({ detail, ...w }) => ({ ...w, hasDetail: Boolean(detail) }));

  return (
    <main id="top">
      <Effects />
      <section className="intro" aria-label="Introduction">
        <HeroArt />
        <div className="who">
          <Photo src={person.photo} name={person.name} />
          <div>
            <h1>{person.name}</h1>
            <p className="role">{person.roles.map((r, i, all) => <span className="r" key={r}>{r}{i < all.length - 1 && <span className="sep" aria-hidden="true">·</span>}</span>)}</p>
          </div>
        </div>
        <Headline lines={headlines} />
        <p className="bio">{bio}</p>
        <ul className="facts">{facts.map(f => <li key={f.text}><Icon id={f.icon as IconId} />{f.text}</li>)}</ul>
        <div className="actions">
          <a className="chip pri" href={person.resume} target="_blank" rel="noopener"><Icon id="i-filedown" />Resume</a>
          <a className="chip" href={person.mailto}><Icon id="i-mail" />Email me</a>
          <span className="soc" role="group" aria-label="Profiles">
            <a className="soc-i" href={person.social.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn" data-tip="LinkedIn"><Icon id="i-in" fill /></a>
            <a className="soc-i" href={person.social.github} target="_blank" rel="noopener" aria-label="GitHub" data-tip="GitHub"><Icon id="i-gh" fill /></a>
            <a className="soc-i" href={person.social.x} target="_blank" rel="noopener" aria-label="X (Twitter)" data-tip="X"><Icon id="i-x-logo" fill /></a>
          </span>
        </div>
        <p className="consult2"><span className="pulse" aria-hidden="true" />Open for consulting and advisory work. <Link href="/#contact">Get in touch<Icon id="i-right" /></Link></p>
      </section>

      <ProjectDialogs projects={projects}>
      <div className="stack">
        <Activity calendars={calendars} today={today} stars={stars} />

        <section id="focus" aria-labelledby="h-focus">
          <Head id="h-focus" icon="i-target" title="What I do" />
          <WhatIDo projects={projects} />
        </section>

        <section id="work" aria-labelledby="h-work">
          <Head id="h-work" icon="i-brief" title="Work" aside="5+ years" />
          <Work cards={cards} />
        </section>

        <section id="projects" aria-labelledby="h-projects">
          <Head id="h-projects" icon="i-layers" title="Projects" aside="open source and side projects" />
          <ProjectCards projects={projects} />
          <a className="viewall" href="https://tools.t21.dev" target="_blank" rel="noopener"><Icon id="i-layers" />See every app on Tool Directory<Icon id="i-arrow" /></a>
        </section>

        <section id="blog" aria-labelledby="h-blog">
          <Head id="h-blog" icon="i-pen" title="Blog" aside="how things got built" />
          <div className="posts">
            {posts.slice(0, 3).map(p => (
              <Link className="post" href={postHref(p)} key={p.slug} {...(p.external ? { target: "_blank", rel: "noopener" } : {})}>
                <time dateTime={p.date}>{p.dateLabel}</time>
                <div><h3>{p.external && <span className="press">Press · {p.source}</span>}{p.title}</h3><p>{p.summary}</p></div>
                <span className="m"><Icon id="i-clock" />{p.minutes} min<Icon id="i-right" className="go" /></span>
              </Link>
            ))}
          </div>
          <Link className="viewall" href="/blog"><Icon id="i-pen" />All posts <span className="vc">({posts.length})</span><Icon id="i-right" /></Link>
        </section>

        <section id="log" aria-labelledby="h-log">
          <Head id="h-log" icon="i-history" title="Log" aside="newest first" />
          <Log entries={log} />
        </section>

        <section id="education" aria-labelledby="h-edu">
          <Head id="h-edu" icon="i-cap" title="Education" />
          <div className="edu">
            {education.map(e => (
              <div className="edu-c" key={e.degree}>
                <span className="edu-k">{e.level} · {e.when}</span>
                <h3>{e.field}</h3>
                <span className="edu-s">{e.school}</span>
                <div className="edu-f"><span className="edu-g">{e.gpa}<small>CGPA</small></span><span className="edu-n">{e.tag}</span></div>
              </div>
            ))}
          </div>
        </section>

        <section id="certifications" aria-labelledby="h-cert">
          <Head id="h-cert" icon="i-award" title="Certifications" />
          <div className="rows">
            {certifications.map(c => <div className="row" key={c.name}><span className="n">{c.name} <small>{c.issuer}</small></span><span className="t">{c.year}</span></div>)}
          </div>
        </section>
      </div>
      </ProjectDialogs>

      <section className="contact-cta" id="contact" aria-labelledby="h-contact">
        <div className="cc-glow" aria-hidden="true" />
        <p className="cc-k">Hiring, or have a product that needs building?</p>
        <h2 id="h-contact">Let&apos;s work together.</h2>
        <p className="cc-d">Full-time roles, consulting and advisory work. I usually reply within a day.</p>
        <div className="cc-a">
          <a className="chip pri" href={person.mailto}><Icon id="i-mail" />Email me</a>
          <a className="chip" href={person.social.linkedin} target="_blank" rel="noopener"><Icon id="i-in" fill />Message on LinkedIn</a>
          <a className="chip" href={person.social.x} target="_blank" rel="noopener"><Icon id="i-x-logo" fill />Follow on X</a>
          <a className="chip" href={person.resume} target="_blank" rel="noopener"><Icon id="i-filedown" />Resume</a>
        </div>
        <p className="cc-mail">{person.email} · <a href={person.social.x} target="_blank" rel="noopener">@Tripto_Afsin</a></p>
      </section>
      <OffClock>
        <div className="egg-b">
            <p>When I&apos;m not shipping, I&apos;m usually halfway through a TV series, catching a movie or playing a video game, all very casually. And I&apos;ll never say no to a game of cricket.</p>
            <ul className="off-tags" aria-label="Interests">
              <li><Icon id="i-tv" />TV series</li>
              <li><Icon id="i-film" />Movies</li>
              <li><Icon id="i-game" />Video games</li>
              <li><Icon id="i-cricket" />Cricket</li>
            </ul>
          </div>
      </OffClock>
    </main>
  );
}
