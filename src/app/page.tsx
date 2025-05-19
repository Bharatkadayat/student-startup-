
"use client";

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { 
  Rocket, 
  Play, 
  Users, 
  Brain, 
  Network, 
  DollarSign, 
  Laptop, 
  LineChart, 
  CheckCircle2, 
  GraduationCap,
  Twitter,
  Linkedin, 
  Instagram,
  Youtube,
  Menu as MenuIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';

// LogoIcon component
const LogoIcon = () => <Rocket className="w-full h-full" />; 

const LandingPage = () => {
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [animatedStats, setAnimatedStats] = useState({
    founders: 0,
    mentors: 0,
    raised: 0,
    successRate: 0,
  });
  const [hasMounted, setHasMounted] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const typingRef = useRef<HTMLSpanElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Header scroll effect
  useEffect(() => {
    if (!hasMounted) return;
    const handleScroll = () => {
      setHeaderScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMounted]);

  // Stats animation
  useEffect(() => {
    if (!hasMounted || !statsRef.current) return;

    const finalStats = { founders: 500, mentors: 120, raised: 5.2, successRate: 85 };
    const duration = 1500;
    const frameDuration = 1000 / 60; // 60fps
    let animationFrameId: number;
    let currentFrame = 0;
    const totalFrames = Math.round(duration / frameDuration);
    
    const initialAnimatedStats = { founders: 0, mentors: 0, raised: 0, successRate: 0 };

    const animate = () => {
      currentFrame++;
      const progress = currentFrame / totalFrames;
      const newValues = { ...initialAnimatedStats };

      (Object.keys(finalStats) as Array<keyof typeof finalStats>).forEach(key => {
        const targetValue = finalStats[key];
        const startValue = initialAnimatedStats[key];
        const animatedValue = startValue + (targetValue - startValue) * progress;
        
        if (key === 'raised') {
          newValues[key] = parseFloat(animatedValue.toFixed(1));
        } else {
          newValues[key] = Math.floor(animatedValue);
        }
      });

      setAnimatedStats(newValues);

      if (currentFrame < totalFrames) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setAnimatedStats(finalStats); // Ensure final values are exact
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setAnimatedStats(initialAnimatedStats); // Reset before starting
          currentFrame = 0;
          animationFrameId = requestAnimationFrame(animate);
          if (statsRef.current) { 
            observer.unobserve(statsRef.current);
          }
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(statsRef.current);

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (statsRef.current) { 
        observer.unobserve(statsRef.current);
      }
    };
  }, [hasMounted]);
  
  // Feature cards animation on scroll
  useEffect(() => {
    if (!hasMounted) return;
    const featureElements = document.querySelectorAll('.feature-card, .program-card');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = parseFloat(entry.target.getAttribute('style')?.match(/--i:\s*(\d+(\.\d+)?)/)?.[1] || '0') * 0.1;
            entry.target.classList.add('animate-fadeInScroll');
            (entry.target as HTMLElement).style.animationDelay = `${delay}s`;
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    featureElements.forEach((card) => observer.observe(card));
    return () => featureElements.forEach((card) => observer.unobserve(card));
  }, [hasMounted]);

  // Typing animation finalization
  useEffect(() => {
    if (!hasMounted || !typingRef.current) return;
    const typingAnimationDuration = 3500; 
    const caretBlinkDuration = 750; 
    const totalDuration = typingAnimationDuration + (caretBlinkDuration * 2);
    
    const timer = setTimeout(() => {
      if (typingRef.current) {
        typingRef.current.style.borderRightColor = 'transparent';
      }
    }, totalDuration);
    return () => clearTimeout(timer);
  }, [hasMounted]);

  // Smooth scroll for anchor links
  useEffect(() => {
    if (!hasMounted) return;
    const smoothScrollHandler = function (this: HTMLAnchorElement, e: MouseEvent) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId && targetId.startsWith('#') && targetId.length > 1) {
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          const headerOffset = headerScrolled ? 64 : 100; 
          const elementPosition = targetElement.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      }
    };
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', smoothScrollHandler as EventListener);
    });
    return () => {
      document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.removeEventListener('click', smoothScrollHandler as EventListener);
      });
    };
  }, [hasMounted, headerScrolled]);

  const features = [
    { icon: Users, title: "Expert Mentorship", description: "Get 1:1 guidance from successful founders and industry experts who help you navigate challenges and make key decisions." },
    { icon: GraduationCap, title: "Workshops & Resources", description: "Access our library of workshops, templates, and tools to build your entrepreneurial skills and knowledge." },
    { icon: Network, title: "Powerful Network", description: "Connect with investors, potential co-founders, and alumni who can help accelerate your startup's growth." },
    { icon: DollarSign, title: "Funding Opportunities", description: "Get access to grants, pitch competitions, and investor networks to fund your venture." },
    { icon: Laptop, title: "Product Development", description: "Access technical resources and development support to build your MVP and scale your product." },
    { icon: LineChart, title: "Growth Support", description: "Get help with marketing, sales, and scaling strategies to grow your customer base and revenue." },
  ];

  const programs = [
    { duration: "8 WEEKS", title: "Idea Validation", description: "For students with early-stage ideas who want to validate market potential.", features: ["Market research training", "Customer discovery workshops", "Prototyping guidance"] },
    { duration: "12 WEEKS", title: "MVP Accelerator", description: "For teams ready to build and launch their minimum viable product.", features: ["Technical mentorship", "Product development resources", "UX/UI design support"] },
    { duration: "16 WEEKS", title: "Growth Track", description: "For startups with traction looking to scale their operations.", features: ["Investor pitch training", "Growth hacking strategies", "Fundraising support"] },
  ];
  
  const footerLinks = [
    { title: "Program", links: ["How It Works", "Mentors", "Success Stories", "FAQ"] },
    { title: "Resources", links: ["Blog", "Templates", "Workshops", "Funding Guide"] },
    { title: "Contact", links: [
        { text: "kadayatbharat9848@gmail.com", href: "mailto:kadayatbharat9848@gmail.com" },
        { text: "+91 8660476472", href: "tel:+918660476472" },
        "Campus Innovation Center",
        "Join Our Team"
      ] 
    }
  ];

  const socialMedia = [
    { icon: Twitter, href: "#", name: "Twitter" },
    { icon: Linkedin, href: "#", name: "LinkedIn" },
    { icon: Instagram, href: "#", name: "Instagram" },
    { icon: Youtube, href: "#", name: "YouTube" },
  ];

  if (!hasMounted) {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen text-light">
          <Rocket className="h-12 w-12 animate-pulse text-primary mb-4" />
          <p>Loading Nexus Launchpad...</p>
        </div>
    );
  }

  return (
    <>
      {/* Header */}
      <header id="header-landing" className={cn("header-landing", headerScrolled && "scrolled")}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 header-container flex justify-between items-center">
          <Link href="/" className="logo flex items-center gap-3 no-underline">
            <div className="logo-icon w-11 h-11 flex items-center justify-center primary-accent-gradient-landing rounded-xl text-white text-xl transition-transform duration-400 ease-in-out-cubic hover:rotate-[15deg] hover:scale-110">
              <LogoIcon />
            </div>
            <span className="logo-text text-2xl font-extrabold bg-gradient-to-r from-white via-accent-light bg-clip-text text-transparent">Nexus Launchpad</span>
          </Link>
          <nav className="hidden md:block">
            <ul className="nav-links-landing flex items-center gap-6 md:gap-8 list-none">
              <li><a href="#features" className="nav-link-landing">Features</a></li>
              <li><a href="#programs" className="nav-link-landing">Programs</a></li>
              <li><a href="#testimonials" className="nav-link-landing">Success Stories</a></li>
              <li><a href="#contact" className="nav-link-landing">Contact</a></li>
              <li>
                <Button asChild className="btn-secondary-landing rounded-full px-6 py-2.5 text-sm font-semibold">
                  <Link href="/login">Apply Now</Link>
                </Button>
              </li>
            </ul>
          </nav>
          <div className="md:hidden">
            <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-light">
              <MenuIcon />
            </Button>
          </div>
        </div>
        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-darker/95 backdrop-blur-md py-4 shadow-lg">
            <ul className="flex flex-col items-center gap-4">
              <li><a href="#features" className="nav-link-landing" onClick={() => setIsMobileMenuOpen(false)}>Features</a></li>
              <li><a href="#programs" className="nav-link-landing" onClick={() => setIsMobileMenuOpen(false)}>Programs</a></li>
              <li><a href="#testimonials" className="nav-link-landing" onClick={() => setIsMobileMenuOpen(false)}>Success Stories</a></li>
              <li><a href="#contact" className="nav-link-landing" onClick={() => setIsMobileMenuOpen(false)}>Contact</a></li>
              <li>
                <Button asChild className="btn-secondary-landing rounded-full px-6 py-2.5 text-sm font-semibold w-full max-w-xs mx-auto">
                  <Link href="/login">Apply Now</Link>
                </Button>
              </li>
            </ul>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="hero min-h-screen flex items-center pt-24 relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="hero-content max-w-2xl relative z-10">
            <h1 className="hero-title text-5xl md:text-6xl font-black leading-tight mb-6">
              <span className="text-gradient-landing">Launch</span> Your Startup Journey
            </h1>
            <p className="hero-subtitle text-xl md:text-2xl text-gray mb-10 leading-relaxed">
              <span ref={typingRef} className="typing-text-landing-nexus">Nexus Launchpad provides student entrepreneurs with mentorship, funding, and resources to transform ideas into successful ventures.</span>
            </p>
            <div className="hero-buttons flex flex-col sm:flex-row gap-6">
              <Button asChild size="lg" className="btn-primary rounded-full px-8 py-4 text-lg font-semibold primary-accent-gradient-landing text-white shadow-lg hover:-translate-y-1 hover:scale-105 hover:shadow-xl">
                <Link href="/login"><Rocket className="mr-2.5" /> Apply Now</Link>
              </Button>
              <Button variant="outline" size="lg" className="btn-secondary-landing rounded-full px-8 py-4 text-lg font-semibold hover:-translate-y-1">
                <Play className="mr-2.5" /> Watch Demo
              </Button>
            </div>
          </div>
        </div>
      </section>
    
      {/* Stats Section */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 -mt-20 mb-20 relative z-10">
          <div ref={statsRef} className="glass-card-landing stats p-8 md:p-12">
            <div className="stats-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="stat-item text-center">
                <div className="stat-number text-5xl font-extrabold mb-2 primary-accent-gradient-landing bg-clip-text text-transparent">{animatedStats.founders}+</div>
                <div className="stat-label text-sm text-gray uppercase tracking-wider">Student Founders</div>
              </div>
              <div className="stat-item text-center">
                <div className="stat-number text-5xl font-extrabold mb-2 primary-accent-gradient-landing bg-clip-text text-transparent">{animatedStats.mentors}+</div>
                <div className="stat-label text-sm text-gray uppercase tracking-wider">Expert Mentors</div>
              </div>
              <div className="stat-item text-center">
                <div className="stat-number text-5xl font-extrabold mb-2 primary-accent-gradient-landing bg-clip-text text-transparent">${animatedStats.raised}M+</div>
                <div className="stat-label text-sm text-gray uppercase tracking-wider">Million Raised</div>
              </div>
              <div className="stat-item text-center">
                <div className="stat-number text-5xl font-extrabold mb-2 primary-accent-gradient-landing bg-clip-text text-transparent">{animatedStats.successRate}%</div>
                <div className="stat-label text-sm text-gray uppercase tracking-wider">Success Rate</div>
              </div>
            </div>
          </div>
        </div>

      {/* Features Section */}
      <section className="features py-20 md:py-32 relative" id="features">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="section-header text-center mb-16">
            <h2 className="section-title text-4xl md:text-5xl font-black mb-6 text-gradient-landing">Why Choose Nexus Launchpad?</h2>
            <p className="section-subtitle text-lg md:text-xl text-gray max-w-3xl mx-auto">Our comprehensive program provides everything you need to validate, build, and launch your startup</p>
          </div>
          <div className="features-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
            {features.map((feature, index) => (
              <div key={feature.title} className="glass-card-landing feature-card p-10 opacity-0 transform translate-y-5" style={{ '--i': index } as React.CSSProperties}>
                <div className="feature-icon-landing">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="feature-title text-2xl font-bold mb-4 text-white">{feature.title}</h3>
                <p className="feature-description text-gray text-base leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Programs Section */}
      <section className="programs py-20 md:py-32 relative" id="programs">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="section-header text-center mb-16">
            <h2 className="section-title text-4xl md:text-5xl font-black mb-6 text-gradient-landing">Our Programs</h2>
            <p className="section-subtitle text-lg md:text-xl text-gray max-w-3xl mx-auto">Tailored programs to support you at every stage of your startup journey</p>
          </div>
          <div className="programs-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {programs.map((program, index) => (
              <div key={program.title} className="glass-card-landing program-card p-10 flex flex-col opacity-0 transform translate-y-5" style={{ '--i': index + features.length } as React.CSSProperties}>
                <div className="program-duration self-start inline-block bg-white/10 text-accent-light px-4 py-1.5 rounded-full text-xs font-semibold mb-6">{program.duration}</div>
                <h3 className="feature-title text-2xl font-bold mb-4 text-white">{program.title}</h3>
                <p className="feature-description text-gray text-base leading-relaxed mb-8">{program.description}</p>
                <ul className="program-features list-none mb-8 space-y-3">
                  {program.features.map((feat, idx) => (
                    <li key={idx} className="program-feature flex items-center gap-3 text-gray">
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                <Button asChild variant="outline" className="btn-secondary-landing rounded-full mt-auto self-start px-6 py-2.5 text-sm font-semibold">
                  <Link href="#contact">Learn More</Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials py-20 md:py-32 bg-gradient-to-b from-darker to-dark/50" id="testimonials">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="section-header text-center mb-16">
            <h2 className="section-title text-4xl md:text-5xl font-black mb-6 text-gradient-landing">Success Stories</h2>
            <p className="section-subtitle text-lg md:text-xl text-gray max-w-3xl mx-auto">Hear from students who transformed their ideas into successful ventures</p>
          </div>
          <div className="glass-card-landing testimonial-card max-w-3xl mx-auto p-12 md:p-16 text-center relative">
            <div className="absolute top-4 left-8 text-[8rem] text-white/5 font-serif leading-none z-0 select-none" aria-hidden="true">“</div>
            <p className="testimonial-text text-xl md:text-2xl italic leading-relaxed mb-8 text-white/90 relative z-10">
              Nexus Launchpad was the catalyst that helped me turn my class project into a funded startup. The mentorship and resources provided were exactly what I needed to take the next step and build a real business.
            </p>
            <div className="testimonial-author flex items-center justify-center gap-6">
              <div className="author-avatar w-16 h-16 rounded-full primary-accent-gradient-landing flex items-center justify-center text-white text-2xl font-semibold">AC</div>
              <div className="author-info text-left">
                <h4 className="font-semibold text-lg text-white">Alex Chen</h4>
                <p className="text-gray text-sm">Founder, StudyBuddy AI (Acquired 2022)</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta py-20 md:py-32 primary-accent-gradient-landing relative overflow-hidden">
        <div className="cta-background-pseudo"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 cta-container relative z-10 text-center">
          <h2 className="cta-title text-4xl md:text-5xl font-black mb-6 text-white">Ready to Launch Your Startup?</h2>
          <p className="cta-description text-lg md:text-xl text-white/90 max-w-3xl mx-auto mb-10">
            Applications for our next cohort are now open. Join hundreds of students building the future today.
          </p>
          <Button asChild size="lg" className="btn-primary cta-button bg-white text-primary rounded-full px-10 py-4 text-lg font-semibold shadow-xl hover:shadow-2xl hover:-translate-y-1">
            <Link href="/login"><Rocket className="mr-2.5" /> Apply Now</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark py-20 md:py-24" id="contact">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="footer-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            <div className="footer-col">
              <Link href="/" className="footer-logo flex items-center gap-3 mb-6 no-underline">
                <div className="footer-logo-icon w-11 h-11 flex items-center justify-center primary-accent-gradient-landing rounded-xl text-white text-xl">
                  <LogoIcon />
                </div>
                <span className="footer-logo-text text-2xl font-extrabold bg-gradient-to-r from-white via-accent-light bg-clip-text text-transparent">Nexus Launchpad</span>
              </Link>
              <p className="footer-about text-gray mb-6 leading-relaxed">
                Empowering the next generation of student entrepreneurs with the resources, mentorship, and community to build impactful ventures.
              </p>
              <div className="social-links flex gap-4">
                {socialMedia.map((social) => ( 
                  <a key={social.name} href={social.href} className="social-link w-11 h-11 rounded-full flex items-center justify-center bg-white/10 text-white hover:bg-primary-accent-gradient-landing hover:-translate-y-0.5 transition-all" aria-label={social.name}>
                    <social.icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>
            
            {footerLinks.map(col => (
              <div key={col.title} className="footer-col">
                <h3 className="footer-links-title text-xl font-semibold text-white mb-6">{col.title}</h3>
                <ul className="footer-links-list list-none space-y-4">
                  {col.links.map((link, index) => (
                    <li key={index} className="footer-link-landing"> 
                      {typeof link === 'string' ? (
                        <a href="#contact" className="text-gray hover:text-white hover:translate-x-1 transition-all duration-200 inline-block">{link}</a>
                      ) : (
                        <a href={link.href} className="text-gray hover:text-white hover:translate-x-1 transition-all duration-200 inline-block">{link.text}</a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="footer-bottom pt-12 border-t border-white/10 text-center text-gray text-sm">
            <p>&copy; {new Date().getFullYear()} Nexus Launchpad. All rights reserved. | <a href="#" className="hover:text-white">Privacy Policy</a> | <a href="#" className="hover:text-white">Terms of Service</a></p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default LandingPage;

