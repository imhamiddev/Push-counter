"use client";
import { Accordion } from "@/components/arc/accordion/accordion";

const ITEMS = [
  { title: "Is my video saved or uploaded?", content: "No. The camera feed is processed on your phone, inside the browser. Only the number of reps and the length of the session are saved to your account." },
  { title: "What counts as a rep?", content: "Both elbows bend deep enough, then straighten fully, at a controlled pace. Half reps and bouncing reps are not counted, so the number you see is the number you earned." },
  { title: "Where should I put my phone?", content: "Stand it upright on the floor in front of your head, about one meter away, so your head, shoulders and hands are all in frame. Seeing your legs is not required." },
  { title: "Which browsers are supported?", content: "Current versions of Chrome, Safari and Firefox on phones and laptops. You only need to allow camera access when asked." },
  { title: "Does it cost anything?", content: "No. Pushup Arena is free, with no ads and nothing to install." },
];

export function Faq() {
  return <Accordion items={ITEMS} size="lg" defaultOpen={0} />;
}
