"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useScreenTour } from "./useScreenTour";

type Screen = { image: string; title: string; alt: string };

export default function ProjectPreview({ screens }: { screens: Screen[] }) {
  const { index, ref, running, wantsPlayback, reducedMotion, choose, toggle } = useScreenTour(screens.length, 4500);
  return (
    <div ref={ref} className="project-hero-preview">
      <div className="detail-hero-image preview-image-stack" data-moving={running && !reducedMotion}>
        {screens.map((screen, step) => (
          <div key={`${screen.image}-${step}`} className="preview-image-layer" data-active={step === index} aria-hidden={step !== index} style={{ transitionDuration: reducedMotion ? "0ms" : undefined }}>
            <Image src={screen.image} alt={screen.alt} fill sizes="(max-width: 760px) 100vw, 560px" preload={step === 0} />
          </div>
        ))}
      </div>
      <div className="project-preview-controls">
        <span aria-live={running ? "off" : "polite"}>{index + 1} / {screens.length} · {screens[index]?.title}</span>
        {screens.length > 1 && <div>
          <button type="button" onClick={() => choose(index - 1)} aria-label="Previous hero preview"><ArrowLeft size={14} aria-hidden="true" /></button>
          <button type="button" onClick={toggle} aria-label={wantsPlayback ? "Pause hero preview" : "Play hero preview"}>{wantsPlayback ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}</button>
          <button type="button" onClick={() => choose(index + 1)} aria-label="Next hero preview"><ArrowRight size={14} aria-hidden="true" /></button>
        </div>}
      </div>
    </div>
  );
}
