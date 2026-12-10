import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Atom,
  Braces,
  BriefcaseBusiness,
  Code2,
  Command,
  Database,
  Github,
  Globe2,
  GraduationCap,
  Linkedin,
  Menu,
  ShieldCheck,
  Sprout,
  X,
  Zap,
} from 'lucide-react';
import { experience, personalInfo, projects, skillGroups } from './data/portfolio.js';
import { supabase } from './lib/supabase.js';

const navigation = [
  ['Home', 'home'],
  ['About', 'about'],
  ['Skills', 'skills'],
  ['Projects', 'projects'],
  ['Journey', 'journey'],
  ['Contact', 'contact'],
];

const visualIcons = {
  pulse: Command,
  cognitive: Atom,
  hydro: Sprout,
  nexa: ShieldCheck,
};

const skillIcons = [Code2, Braces, Command, Database, BriefcaseBusiness];

function SocialLink({ href, label, children }) {
  return href ? (
    <a className="social-link" href={href} target="_blank" rel="noreferrer" aria-label={label}>
      {children}
    </a>
  ) : (
    <span className="social-link social-link--muted" aria-label={`${label} profile not configured`} title="Add your profile URL in src/data/portfolio.js">
      {children}
    </span>
  );
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <nav className="nav-shell container" aria-label="Main navigation">
        <a className="brand" href="#home" aria-label={`${personalInfo.name} — home`}>
          <span className="brand-mark">{personalInfo.initials}</span>
          <span>{personalInfo.name}<span className="brand-period">.</span></span>
        </a>
        <div className={`nav-links${menuOpen ? ' nav-links--open' : ''}`}>
          {navigation.map(([label, target]) => (
            <a key={target} href={`#${target}`} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
          {personalInfo.resume ? (
            <a className="nav-mobile-resume" href={personalInfo.resume} download>Resume <ArrowDownRight size={14} /></a>
          ) : (
            <span className="nav-mobile-resume nav-mobile-resume--disabled" title="Add a resume file path in src/data/portfolio.js">Resume <ArrowDownRight size={14} /></span>
          )}
        </div>
        {personalInfo.resume ? (
          <a className="resume-link" href={personalInfo.resume} download>Resume <ArrowDown size={14} /></a>
        ) : (
          <button className="resume-link resume-link--disabled" type="button" disabled title="Add a resume file path in src/data/portfolio.js">Resume <ArrowDown size={14} /></button>
        )}
        <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </nav>
    </header>
  );
}

function ProjectArtwork({ project, index }) {
  const Icon = visualIcons[project.variant];
  return (
    <div className={`project-art project-art--${project.variant}`} aria-hidden="true">
      <span className="art-grain" />
      <span className="art-orbit art-orbit--one" />
      <span className="art-orbit art-orbit--two" />
      <div className="art-panel">
        <div className="art-panel-top"><span /><span /><span /><i>PROJECT / 0{index + 1}</i></div>
        <div className="art-panel-body">
          <div className="art-icon"><Icon size={28} strokeWidth={1.5} /></div>
          <div className="art-lines"><span /><span /><span /></div>
        </div>
        <div className="art-chart">
          {[36, 57, 43, 76, 52, 89, 68, 96, 75, 100, 82, 91].map((height, i) => <span key={i} style={{ height: `${height}%` }} />)}
        </div>
      </div>
      <span className="art-index">0{index + 1} <ArrowUpRight size={15} /></span>
    </div>
  );
}

function ProjectCard({ project, index }) {
  return (
    <article className="project-card">
      <ProjectArtwork project={project} index={index} />
      <div className="project-content">
        <div className="project-meta"><span>{project.category}</span><span className="project-number">0{index + 1} / 04</span></div>
        <h3>{project.name}</h3>
        <p>{project.description}</p>
        <div className="project-bottom">
          <div className="tag-list">
            {project.stack.length ? project.stack.map((item) => <span className="tech-tag" key={item}>{item}</span>) : <span className="tech-tag tech-tag--placeholder">Add tech stack</span>}
          </div>
          <div className="project-actions">
            {project.repository ? <a href={project.repository} target="_blank" rel="noreferrer" aria-label={`${project.name} source code`}><Github size={17} /></a> : <span aria-label="Repository link not configured" title="Add a repository URL in src/data/portfolio.js"><Github size={17} /></span>}
            {project.demo ? <a href={project.demo} target="_blank" rel="noreferrer" aria-label={`${project.name} live demo`}><Globe2 size={17} /></a> : <span aria-label="Live demo link not configured" title="Add a demo URL in src/data/portfolio.js"><Globe2 size={17} /></span>}
          </div>
        </div>
      </div>
    </article>
  );
}

function SectionHeading({ eyebrow, title, detail }) {
  return (
    <div className="section-heading">
      <div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>
      {detail && <p>{detail}</p>}
    </div>
  );
}

function App() {
  const emailHref = personalInfo.email ? `mailto:${personalInfo.email}` : undefined;
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState(null);
  const submissionInProgress = useRef(false);

  function handleContactChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setFormStatus(null);
  }

  async function handleContactSubmit(event) {
    event.preventDefault();
    if (submissionInProgress.current) return;

    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    if (!name || !email || !message) {
      setFormStatus({ type: 'error', message: 'Please complete all fields before sending your message.' });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }

    submissionInProgress.current = true;
    setIsSubmitting(true);
    setFormStatus(null);

    try {
      const { error } = await supabase.from('contact_messages').insert({ name, email, message });
      if (error) throw error;

      setFormData({ name: '', email: '', message: '' });
      setFormStatus({ type: 'success', message: 'Message sent successfully. Thanks for reaching out!' });
    } catch {
      setFormStatus({ type: 'error', message: 'We couldn’t send your message right now. Please try again in a moment.' });
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Navbar />
      <main>
        <section className="hero container" id="home">
          <div className="hero-copy">
            <div className="availability"><span className="status-dot" /> {personalInfo.location}</div>
            <p className="hero-overline">HELLO, I’M {personalInfo.name.toUpperCase()}</p>
            <h1>Building digital<br />experiences that <span>matter.</span></h1>
            <p className="hero-description">{personalInfo.introduction}</p>
            <div className="hero-actions">
              <a className="button button--primary" href="#projects">Explore my work <ArrowUpRight size={16} /></a>
              <a className="button button--secondary" href="#contact">Let’s connect <ArrowRight size={16} /></a>
            </div>
            <div className="hero-socials">
              <span>FIND ME ON</span>
              <SocialLink href={personalInfo.github} label="GitHub"><Github size={17} /></SocialLink>
              <SocialLink href={personalInfo.linkedin} label="LinkedIn"><Linkedin size={17} /></SocialLink>
              <span className="hero-role">{personalInfo.role}</span>
            </div>
          </div>
          <div className="hero-visual" aria-label="Abstract code-inspired illustration">
            <div className="visual-orbit visual-orbit--outer" />
            <div className="visual-orbit visual-orbit--inner" />
            <div className="visual-core"><span>&lt;</span><i /><span>/&gt;</span></div>
            <div className="visual-card visual-card--top"><span className="visual-dot" /><span>thoughtful by design</span><ArrowUpRight size={14} /></div>
            <div className="visual-card visual-card--bottom"><span className="visual-card-icon"><Zap size={15} /></span><span>always learning<span className="visual-card-sub">Building what's next</span></span></div>
            <div className="visual-coordinate">18° / 27°<br />CREATIVE SYSTEMS</div>
            <span className="visual-star visual-star--one">✳</span><span className="visual-star visual-star--two">✳</span>
          </div>
          <a className="scroll-cue" href="#about"><span>SCROLL TO EXPLORE</span><span className="scroll-line" /></a>
        </section>

        <section className="about section-pad" id="about">
          <div className="container">
            <SectionHeading eyebrow="01 — A LITTLE ABOUT ME" title={<>Curious by nature.<br /><span>Builder by choice.</span></>} />
            <div className="about-grid">
              <div className="about-copy">
                <p className="about-lead">{personalInfo.about}</p>
                <p className="about-secondary">I’m drawn to software development, full-stack engineering, problem solving, and the ideas shaping what comes next in technology.</p>
                <div className="about-facts">
                  <div><span className="fact-icon"><Code2 size={17} /></span><span><strong>Build with purpose</strong><small>Thoughtful software, real-world ideas</small></span></div>
                  <div><span className="fact-icon"><GraduationCap size={18} /></span><span><strong>Learn every day</strong><small>Growing through curiosity and practice</small></span></div>
                </div>
              </div>
              <div className="education-card">
                <div className="education-top"><span className="fact-icon"><GraduationCap size={19} /></span><span className="card-kicker">CURRENTLY STUDYING</span><span className="education-dot" /></div>
                <h3>{personalInfo.education.degree}</h3>
                <p>{personalInfo.education.institution}</p>
                <div className="education-divider" />
                <div className="education-foot"><span>Education</span><span>{personalInfo.education.period}</span></div>
                <div className="education-watermark">01</div>
              </div>
            </div>
          </div>
        </section>

        <section className="skills section-pad" id="skills">
          <div className="container">
            <SectionHeading eyebrow="02 — THE TOOLKIT" title={<>Tools for making<br /><span>things work.</span></>} detail="A growing set of languages and tools I use to explore, build, and bring ideas to life." />
            <div className="skills-grid">
              {skillGroups.map((group, index) => {
                const Icon = skillIcons[index];
                return <article className="skill-card" key={group.title}><div className="skill-card-head"><span className="skill-icon"><Icon size={18} /></span><span className="skill-count">0{index + 1}</span></div><h3>{group.title}</h3><div className="skill-items">{group.items.map((skill) => <span key={skill}>{skill}</span>)}</div></article>;
              })}
            </div>
          </div>
        </section>

        <section className="projects section-pad" id="projects">
          <div className="container">
            <SectionHeading eyebrow="03 — SELECTED PROJECTS" title={<>A few things<br /><span>in the works.</span></>} detail="A selection of ideas and applications. Project links and technology details can be added as they become available." />
            <div className="projects-grid">{projects.map((project, index) => <ProjectCard project={project} index={index} key={project.name} />)}</div>
            <div className="projects-note"><span className="note-line" /><span>MORE PROJECTS, ALWAYS IN PROGRESS</span><span className="note-line" /></div>
          </div>
        </section>

        <section className="journey section-pad" id="journey">
          <div className="container">
            <SectionHeading eyebrow="04 — THE JOURNEY" title={<>Learning as I<br /><span>go forward.</span></>} detail="A simple timeline, ready to grow as I take on new opportunities." />
            <div className="timeline">
              {experience.map((item, index) => <article className="timeline-item" key={item.type}><div className="timeline-marker">{index === 0 ? <GraduationCap size={17} /> : <BriefcaseBusiness size={16} />}</div><div className="timeline-content"><div className="timeline-meta"><span>{item.type}</span><span>{item.period}</span></div><h3>{item.title}</h3><p className="timeline-org">{item.organization}</p><p className="timeline-description">{item.description}</p></div></article>)}
            </div>
          </div>
        </section>

        <section className="contact section-pad" id="contact">
          <div className="container">
            <div className="contact-panel">
              <div className="contact-copy"><span className="eyebrow">05 — YOUR NEXT MOVE</span><h2>Have something<br />good in <span>mind?</span></h2><p>I’m always open to a thoughtful conversation, new ideas, and opportunities to build something meaningful.</p><div className="contact-actions">{emailHref ? <a className="button button--primary" href={emailHref}>Say hello <ArrowUpRight size={16} /></a> : <button className="button button--primary button--disabled" type="button" disabled title="Add your email in src/data/portfolio.js">Say hello <ArrowUpRight size={16} /></button>}<SocialLink href={personalInfo.linkedin} label="LinkedIn"><Linkedin size={17} /></SocialLink><SocialLink href={personalInfo.github} label="GitHub"><Github size={17} /></SocialLink></div><p className="contact-hint">{personalInfo.email || 'Add your email and profile URLs in src/data/portfolio.js to activate contact links.'}</p></div>
              <form className="contact-form" onSubmit={handleContactSubmit} noValidate aria-busy={isSubmitting}>
                <div className="form-top"><span>DROP A NOTE</span></div>
                <label>Your name<input name="name" type="text" placeholder="How should I address you?" autoComplete="name" value={formData.name} onChange={handleContactChange} required /></label>
                <label>Email address<input name="email" type="email" placeholder="you@company.com" autoComplete="email" value={formData.email} onChange={handleContactChange} required /></label>
                <label>Your message<textarea name="message" placeholder="Tell me a little about it..." rows="3" value={formData.message} onChange={handleContactChange} required /></label>
                <button className="button button--form" type="submit" disabled={isSubmitting} style={{ cursor: isSubmitting ? 'wait' : 'pointer' }}>
                  {isSubmitting ? 'Sending...' : 'Send message'} <ArrowRight size={15} />
                </button>
                {formStatus && <p className="form-note" role={formStatus.type === 'error' ? 'alert' : 'status'} aria-live="polite" style={{ color: formStatus.type === 'success' ? '#9ad9b7' : '#f0a2a2' }}>{formStatus.message}</p>}
              </form>
              <span className="contact-decoration" aria-hidden="true">✳</span>
            </div>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="container footer-inner">
          <a className="brand footer-brand" href="#home"><span className="brand-mark">{personalInfo.initials}</span><span>{personalInfo.name}<span className="brand-period">.</span></span></a>
          <span className="footer-copy">Designed with intention. © {new Date().getFullYear()} {personalInfo.name}</span>
          <div className="footer-socials"><SocialLink href={personalInfo.github} label="GitHub"><Github size={16} /></SocialLink><SocialLink href={personalInfo.linkedin} label="LinkedIn"><Linkedin size={16} /></SocialLink><a className="back-top" href="#home">BACK TO TOP <ArrowUpRight size={13} /></a></div>
        </div>
      </footer>
    </>
  );
}

export default App;
