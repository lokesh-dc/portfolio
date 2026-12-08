import Link from "next/link";
import { ArrowUpRight, Clapperboard, Dumbbell, Mountain, MoveUpRight } from "lucide-react";

const interests = [
  { icon: Dumbbell, title: "One more rep.", text: "Building strength, one morning at a time.", className: "interest-gym" },
  { icon: Mountain, title: "The scenic route.", text: "Usually thinking about the next mountain trip.", className: "interest-travel" },
  { icon: Clapperboard, title: "Roll the credits.", text: "Always up for a good movie or a familiar sitcom.", className: "interest-movies" },
];

export default function DarkSection() {
  return (
    <>
      <section className="editorial-container work-snapshot">
        <div className="section-heading">
          <div><p className="eyebrow">What I do during the day</p><h2>Building with <span>purpose.</span></h2></div>
          <Link href="/experience" className="text-link">The full experience <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="day-job-card">
          <div className="job-card-top">
            <div className="company-identity"><span className="company-mark" aria-hidden="true">H<span>+</span></span><div><h3>HexaHealth</h3><p>Senior Software Engineer · 2023–present</p></div></div>
            <span className="current-badge"><span /> Currently here</span>
          </div>
          <div className="job-card-body"><h4>Making healthcare<br />a little easier to access.</h4><p>I work on the web experiences that help people find care. From moving an entire platform to Next.js to making the everyday journey faster and clearer.</p></div>
          <div className="job-results">
            <div><strong>40% <MoveUpRight size={16} aria-hidden="true" /></strong><p>Faster page loads</p></div>
            <div><strong>5× <MoveUpRight size={16} aria-hidden="true" /></strong><p>Daily organic traffic growth</p></div>
            <div><strong>3M+</strong><p>Quarterly platform users</p></div>
          </div>
          <p className="results-caption">Results from my work on the HexaHealth platform.</p>
        </div>
      </section>

      <section className="editorial-container off-duty-section">
        <div className="section-heading">
          <div><p className="eyebrow">There’s a person in here, too</p><h2>Not always <span>at my desk.</span></h2></div>
          <Link href="/about" className="text-link">More about me <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="interest-grid">
          {interests.map(({ icon: Icon, title, text, className }) => (
            <article className={`interest-card ${className}`} key={title}>
              <Icon size={28} strokeWidth={1.4} aria-hidden="true" />
              <h3>{title}</h3><p>{text}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
