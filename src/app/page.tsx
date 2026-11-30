import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Bone, Camera, Check, Lock, Smartphone, Trophy, TriangleAlert, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/arc/badge/badge";
import { getUser } from "@/lib/auth";
import { BodyLineFig, HandsFig, HeroFrame, PhoneSetupFig } from "@/components/site/figures";
import { BoardPreview } from "./landing/board-preview";
import { Faq } from "./landing/faq";
import { SiteEnd } from "./landing/site-end";
import { SiteNav } from "./landing/site-nav";
import styles from "./landing/landing.module.css";

const FACTS: [LucideIcon, string][] = [[Smartphone, "Runs in your browser"], [Lock, "Video never leaves your phone"], [Check, "Free to use"]];
const STATS: [string, string][] = [["15 fps", "On-device pose tracking"], ["0", "Videos uploaded"], ["3", "Leaderboards: day, week, all time"], ["1 min", "From sign-up to first rep"]];
const FEATURES: [LucideIcon, string, string][] = [
  [Camera, "The Camera Counts", "Prop your phone up and start moving. You never have to touch the screen mid-set."],
  [Bone, "Skeleton On Screen", "Shoulders, elbows and wrists are drawn over the live image, so you see what the camera sees."],
  [TriangleAlert, "Form Feedback In The Moment", "Too shallow, too fast or out of frame? You get a hint right away, and that rep is not counted."],
  [Trophy, "Daily, Weekly And All-Time Boards", "Compete with friends. Only clean reps reach the leaderboard."],
  [Lock, "Private By Design", "Pose tracking runs inside your browser. Only your rep count and session length are stored."],
  [Smartphone, "Nothing To Install", "Open the site, allow the camera and go. Works on current Chrome, Safari and Firefox."],
];
const STEPS: [React.ReactNode, string, string][] = [
  [<PhoneSetupFig key="a" />, "Set Your Phone Down", "Stand it upright on the floor facing your head, about 1.5 to 2 meters away, so your head, shoulders and hands are in frame."],
  [<HandsFig key="b" />, "Hands Under Shoulders", "Palms flat, shoulder-width apart, fingers pointing forward. Wrists sit directly under your shoulders."],
  [<BodyLineFig key="c" />, "Keep One Straight Line", "Hold a line from head to heels. Bend your elbows well past 90 degrees, then fully extend at the top."],
];

export default async function Landing() {
  if (await getUser()) redirect("/home");
  return (
    <>
      <SiteNav />
      <main id="main">
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <Badge tone="neutral" size="md" pill>No install. No ads. Free.</Badge>
            <h1 id="hero-title" className={styles.display}>Push-ups, counted by your camera.</h1>
            <p className={styles.lead}>Prop your phone up and start moving. Pushup Arena counts each clean rep on your device and checks your form as you go.</p>
            <div className={styles.cta}>
              <Link className={styles.btnPrimary} href="/signup">Start Free<ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" /></Link>
              <a className={styles.btnSecondary} href="#how">See How It Works</a>
            </div>
            <ul className={styles.facts}>{FACTS.map(([Icon, text]) => <li key={text}><Icon size={16} strokeWidth={1.75} aria-hidden="true" />{text}</li>)}</ul>
          </div>
          <div className={styles.stage} aria-hidden="false">
            <div className={styles.phone}><HeroFrame /></div>
          </div>
        </section>

        <section className={`page ${styles.stats}`} aria-label="Pushup Arena in numbers">
          <dl className={styles.statGrid}>
            {STATS.map(([n, l]) => <div key={l} className={styles.stat}><dt className="sr-only">{l}</dt><dd className={styles.statNum}>{n}</dd><dd className={styles.statLabel}>{l}</dd></div>)}
          </dl>
        </section>

        <section className={`page ${styles.section}`} id="features" aria-labelledby="features-title">
          <header className={styles.head}>
            <h2 id="features-title" className={styles.h2}>Only Clean Reps Make The Board</h2>
            <p className={styles.sub}>The counter measures your form as well as your reps, so the number you see is a number you earned.</p>
          </header>
          <ul className={styles.cards}>
            {FEATURES.map(([Icon, title, text]) => (
              <li key={title} className={styles.card}>
                <span className={styles.icon}><Icon size={16} strokeWidth={1.75} aria-hidden="true" /></span>
                <h3 className={styles.cardTitle}>{title}</h3>
                <p className={styles.cardText}>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={`page ${styles.section}`} id="how" aria-labelledby="how-title">
          <header className={styles.head}>
            <h2 id="how-title" className={styles.h2}>Three Things Before Your First Rep</h2>
            <p className={styles.sub}>Most miscounts come from where the phone sits and how your hands are placed, not from the push-up itself.</p>
          </header>
          <ol className={styles.steps}>
            {STEPS.map(([fig, title, text], i) => (
              <li key={title} className={styles.card}>
                <div className={styles.fig}>{fig}</div>
                <span className={styles.caption}>Step {i + 1}</span>
                <h3 className={styles.cardTitle}>{title}</h3>
                <p className={styles.cardText}>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={`page ${styles.section} ${styles.split}`} id="boards" aria-labelledby="boards-title">
          <header className={styles.head}>
            <h2 id="boards-title" className={styles.h2}>Race Your Friends</h2>
            <p className={styles.sub}>Every finished session adds to three boards: today, this week and all time. Days reset at midnight and weeks start on Saturday.</p>
            <Link className={styles.btnSecondary} href="/signup">Join The Board</Link>
          </header>
          <BoardPreview />
        </section>

        <section className={`page ${styles.section} ${styles.split}`} id="faq" aria-labelledby="faq-title">
          <header className={styles.head}>
            <h2 id="faq-title" className={styles.h2}>Good Questions</h2>
            <p className={styles.sub}>Short answers about privacy, counting and setup.</p>
          </header>
          <Faq />
        </section>

        <section className={`page ${styles.ctaWrap}`} aria-labelledby="cta-title">
          <div className={styles.cta2}>
            <h2 id="cta-title" className={styles.h2}>Start With One Push-Up</h2>
            <p className={styles.sub}>Create a free account with your mobile number in under a minute.</p>
            <Link className={styles.btnPrimary} href="/signup">Create Free Account<ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" /></Link>
          </div>
        </section>
      </main>
      <SiteEnd />
    </>
  );
}
