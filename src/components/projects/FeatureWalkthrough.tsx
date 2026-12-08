"use client";

import Image from "next/image";
import { useScreenTour } from "./useScreenTour";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import type { ProjectV2 } from "@/types/project-v2";

type Slide = NonNullable<NonNullable<ProjectV2["overview"]>["walkthrough"]>[number];
const INTERVAL = 6000;

export default function FeatureWalkthrough({ slides }: { slides: Slide[] }) {
  const { index, ref, running, wantsPlayback, reducedMotion, choose, toggle } = useScreenTour(slides.length, INTERVAL);
  const slide = slides[index];

  if (!slide) return null;

  return (
    <section className="feature-walkthrough" aria-labelledby="walkthrough-heading">
      <div className="walkthrough-heading">
        <div className="detail-section-heading"><p className="eyebrow">The features, explained</p><h2 id="walkthrough-heading">Walk through the product</h2></div>
        {slides.length > 1 && (
          <button type="button" className="walkthrough-playback" onClick={toggle} aria-label={wantsPlayback ? "Pause screen tour" : "Play screen tour"}>
            {wantsPlayback ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            {wantsPlayback ? "Pause tour" : "Play tour"}
          </button>
        )}
      </div>
      <p className="walkthrough-note" id="screen-tour-note">Animated screen tour using actual project screenshots. Select a step to pause and read.</p>
      <div className="walkthrough-chapters" aria-label="Product walkthrough steps">
        {slides.map((item, step) => (
          <button type="button" key={item.title} onClick={() => choose(step)} aria-pressed={index === step} aria-controls="walkthrough-content">
            <span>{String(step + 1).padStart(2, "0")}</span>{item.title}
          </button>
        ))}
      </div>
      <div id="walkthrough-content" className="walkthrough-content" aria-live={running ? "off" : "polite"}>
        <div className="walkthrough-visual">
          <div ref={ref} className="walkthrough-screen preview-image-stack" data-moving={running && !reducedMotion} aria-describedby="screen-tour-note">
            {slides.map((item, step) => (
              <div key={`${item.image}-${step}`} className="preview-image-layer" data-active={index === step} aria-hidden={index !== step} style={{ transitionDuration: reducedMotion ? "0ms" : undefined }}>
                <Image src={item.image} alt={item.alt} fill sizes="(max-width: 760px) 100vw, 620px" />
              </div>
            ))}
          </div>
          <div className="walkthrough-progress" aria-hidden="true"><span key={`${index}-${running}`} style={{ animationDuration: `${INTERVAL}ms`, animationPlayState: running ? "running" : "paused" }} /></div>
          <div className="walkthrough-navigation">
            <span>{slide.imageNote ?? `Screen ${index + 1} of ${slides.length}`}</span>
            <div><button type="button" aria-label="Previous walkthrough step" onClick={() => choose(index - 1)}><ArrowLeft size={16} aria-hidden="true" /></button><button type="button" aria-label="Next walkthrough step" onClick={() => choose(index + 1)}><ArrowRight size={16} aria-hidden="true" /></button></div>
          </div>
        </div>
        <div className="walkthrough-copy">
          <p className="eyebrow">Feature {String(index + 1).padStart(2, "0")}</p>
          <h3>{slide.title}</h3>
          <p>{slide.summary}</p>
          <div className="walkthrough-example"><strong>{slide.exampleLabel}</strong><p>{slide.example}</p></div>
          <div className="walkthrough-implementation"><h4>How I built it</h4><p>{slide.implementation}</p></div>
          <p className="walkthrough-outcome"><strong>What this gives the user</strong>{slide.outcome}</p>
        </div>
      </div>
    </section>
  );
}
