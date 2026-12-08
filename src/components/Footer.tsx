import { ArrowUpRight, Asterisk } from "lucide-react";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="editorial-container">
        <div className="footer-top">
          <div><p className="eyebrow">Good things start with a conversation.</p><h2>Have a thought?<br /><span>Let’s make something of it.</span></h2></div>
          <a href="mailto:lokesh.cdewanand@gmail.com" className="footer-contact">Say hello <ArrowUpRight size={18} aria-hidden="true" /></a>
        </div>
        <div className="footer-bottom">
          <span className="footer-signoff"><Asterisk size={20} aria-hidden="true" /> Made with curiosity. By Lokesh.</span>
          <div>
            <a href="mailto:lokesh.cdewanand@gmail.com">Email <ArrowUpRight size={12} aria-hidden="true" /></a>
            <a href="https://www.linkedin.com/in/choudhary-lokesh" target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={12} aria-hidden="true" /></a>
            <a href="https://github.com/lokesh-dc" target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={12} aria-hidden="true" /></a>
            <span>© {new Date().getFullYear()}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
