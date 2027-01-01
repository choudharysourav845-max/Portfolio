import { useEffect, useRef, useState } from "react";

import {
  FiArrowUpRight,
  FiArrowRight,
  FiArrowDown,
  FiPause,
  FiPlay,
  FiMenu,
  FiX,
  FiLayers,
  FiCode,
} from "react-icons/fi";

import {
  FaHtml5,
  FaCss3Alt,
  FaBootstrap,
  FaReact,
  FaWordpress,
  FaGithub,
} from "react-icons/fa";

import {
  SiJavascript,
  SiElementor,
} from "react-icons/si";

import "../css/Home.css";
import heroImage from "../assets/sourav.png";
import souravLogo from "../assets/Souravlogo.png";
import digitalAgencyImage from "../assets/Digitialagency.png";
import annahlImage from "../assets/Annalh.png";
import portfolioImage from "../assets/portfolio.png";
import ecommerceImage from "../assets/ecommerce.png";
import wordpressImage from "../assets/worpress.png";
import landingPageImage from "../assets/LandingPage.png";

// Center Images
const heroImages = [heroImage];

// Technologies
const technologies = [
  { name: "HTML", icon: FaHtml5 },
  { name: "CSS", icon: FaCss3Alt },
  { name: "Bootstrap", icon: FaBootstrap },
  { name: "JavaScript", icon: SiJavascript },
  { name: "React.js", icon: FaReact },
  { name: "WordPress", icon: FaWordpress },
  { name: "Elementor", icon: SiElementor },
  { name: "Git & GitHub", icon: FaGithub },
];

// Projects
const projects = [
  {
    id: "01",
    title: "Digital Agency",
    category: "React Website",
    image: digitalAgencyImage,
    link: "https://digital-agency-sable-nine.vercel.app/",
  },
  {
    id: "02",
    title: "Annahl Honey",
    category: "E-Commerce Website",
    image: annahlImage,
    link: "http://annahl-sepia.vercel.app/",
  },
  {
    id: "03",
    title: "Portfolio",
    category: "Personal Website",
    image: portfolioImage,
    link: "#projects",
  },
  {
    id: "04",
    title: "E-Commerce",
    category: "E-Commerce Website",
    image: ecommerceImage,
    link: "https://the-gur-company-wine.vercel.app/",
  },
  {
    id: "05",
    title: "WordPress",
    category: "Astra & Elementor",
    image: wordpressImage,
    link: "#projects",
  },
  {
    id: "06",
    title: "Landing Page",
    category: "Responsive Website",
    image: landingPageImage,
    link: "https://coolairx.netlify.app/",
  },
];

const navLinks = [
  "Home",
  "Projects",
  "Services",
  "About",
  "Contact",
];

const moveTalkButton = (event) => {
  if (
    event.pointerType === "touch" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !window.matchMedia("(hover: hover) and (pointer: fine)").matches
  ) return;

  const button = event.currentTarget;
  const bounds = button.getBoundingClientRect();
  const offsetX = ((event.clientX - bounds.left - bounds.width / 2) / (bounds.width / 2)) * 7;
  const offsetY = ((event.clientY - bounds.top - bounds.height / 2) / (bounds.height / 2)) * 7;

  button.style.setProperty("--magnetic-x", `${Math.max(-7, Math.min(7, offsetX))}px`);
  button.style.setProperty("--magnetic-y", `${Math.max(-7, Math.min(7, offsetY))}px`);
};

const resetTalkButton = (event) => {
  event.currentTarget.style.setProperty("--magnetic-x", "0px");
  event.currentTarget.style.setProperty("--magnetic-y", "0px");
};

export default function Hero() {
  const heroRef = useRef(null);
  const spotlightRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [activeNavLink, setActiveNavLink] = useState("Home");
  const [paused, setPaused] = useState(false);

  // Smooth Mouse Follow Gradient
  useEffect(() => {
    const hero = heroRef.current;
    const spotlight = spotlightRef.current;

    if (!hero || !spotlight || paused) return;

    const motion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const pointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );

    let currentX = hero.clientWidth * 0.65;
    let currentY = hero.clientHeight * 0.45;

    let targetX = currentX;
    let targetY = currentY;

    let frame = null;

    const draw = () => {
      spotlight.style.transform = `
        translate3d(${currentX}px, ${currentY}px, 0)
        translate(-50%, -50%)
      `;
    };

    const animate = () => {
      frame = null;

      currentX += (targetX - currentX) * 0.07;
      currentY += (targetY - currentY) * 0.07;

      if (
        Math.hypot(
          targetX - currentX,
          targetY - currentY
        ) < 0.35
      ) {
        currentX = targetX;
        currentY = targetY;

        draw();
        return;
      }

      draw();

      frame = requestAnimationFrame(animate);
    };

    const start = () => {
      if (
        frame === null &&
        !motion.matches &&
        pointer.matches
      ) {
        frame = requestAnimationFrame(animate);
      }
    };

    const handlePointerMove = (event) => {
      if (
        event.pointerType === "touch" ||
        motion.matches ||
        !pointer.matches
      ) return;

      const rect = hero.getBoundingClientRect();

      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;

      start();
    };

    const reset = () => {
      targetX = hero.clientWidth * 0.65;
      targetY = hero.clientHeight * 0.45;

      start();
    };

    const handlePreference = () => {
      if (motion.matches || !pointer.matches) {
        if (frame !== null) {
          cancelAnimationFrame(frame);
        }

        frame = null;

        spotlight.style.removeProperty("transform");
      } else {
        reset();
      }
    };

    handlePreference();

    hero.addEventListener(
      "pointermove",
      handlePointerMove
    );

    hero.addEventListener("pointerleave", reset);

    window.addEventListener("resize", reset);

    motion.addEventListener(
      "change",
      handlePreference
    );

    pointer.addEventListener(
      "change",
      handlePreference
    );

    return () => {
      if (frame !== null) {
        cancelAnimationFrame(frame);
      }

      hero.removeEventListener(
        "pointermove",
        handlePointerMove
      );

      hero.removeEventListener(
        "pointerleave",
        reset
      );

      window.removeEventListener("resize", reset);

      motion.removeEventListener(
        "change",
        handlePreference
      );

      pointer.removeEventListener(
        "change",
        handlePreference
      );
    };
  }, [paused]);

  // Mobile Menu Escape
  useEffect(() => {
    if (!menuOpen) return;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);

        heroRef.current
          ?.querySelector(".luxury-menu-toggle")
          ?.focus();
      }
    };

    window.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener(
        "keydown",
        closeOnEscape
      );
    };
  }, [menuOpen]);

  // Automatic Image Changing
  useEffect(() => {
    if (heroImages.length < 2 || paused) return;

    const interval = setInterval(() => {
      setActiveImage(
        (previous) =>
          (previous + 1) % heroImages.length
      );
    }, 4000);

    return () => clearInterval(interval);
  }, [paused]);

  return (
    <section
      className={`luxury-hero ${
        paused ? "motion-paused" : ""
      }`}
      id="home"
      ref={heroRef}
    >
      {/* Animated Background */}
      <div className="luxury-background" />

      <div
        className="luxury-spotlight"
        ref={spotlightRef}
      />

      <div className="luxury-ambient" />

      <div className="luxury-noise" />

      {/* Background Waves */}
      <div className="luxury-waves">
        <svg
          viewBox="0 0 1920 350"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="waveGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop
                offset="0%"
                stopColor="#211916"
                stopOpacity="0.1"
              />

              <stop
                offset="55%"
                stopColor="#543b2e"
                stopOpacity="0.65"
              />

              <stop
                offset="100%"
                stopColor="#d89d76"
                stopOpacity="0.35"
              />
            </linearGradient>

            <linearGradient id="waveStroke">
              <stop
                offset="0%"
                stopColor="#543b2e"
                stopOpacity="0"
              />

              <stop
                offset="50%"
                stopColor="#d89d76"
                stopOpacity="0.6"
              />

              <stop
                offset="100%"
                stopColor="#543b2e"
                stopOpacity="0"
              />
            </linearGradient>
          </defs>

          <path
            d="M0 130 C350 420 650 10 1000 180
               S1550 -40 1920 150
               L1920 350 L0 350 Z"
            fill="url(#waveGradient)"
            stroke="url(#waveStroke)"
            strokeWidth="2"
          />

          <path
            d="M0 220 C450 30 650 400 1100 190
               S1600 50 1920 250"
            fill="none"
            stroke="url(#waveStroke)"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Navbar */}
      <header className="luxury-navbar">

        <a href="#home" className="luxury-logo">
          <span className="luxury-logo-mark">
            <img src={souravLogo} alt="Sourav signature" />
          </span>
          <span className="luxury-logo-subtitle">Creative Developer</span>
        </a>

        <nav
          id="luxury-navigation"
          aria-label="Main navigation"
          className={`luxury-nav ${
            menuOpen ? "is-open" : ""
          }`}
        >
          {navLinks.map((link) => (
            <a
              key={link}
              href={`#${link.toLowerCase()}`}
              className={link === activeNavLink ? "active" : ""}
              onClick={() => {
                setActiveNavLink(link);
                setMenuOpen(false);
              }}
            >
              {link}
            </a>
          ))}
        </nav>

        <a
          href="#contact"
          className="luxury-nav-button"
          onPointerMove={moveTalkButton}
          onPointerLeave={resetTalkButton}
        >
          <span>Let's Talk</span>
          <span className="luxury-arrow-swap" aria-hidden="true">
            <FiArrowUpRight />
            <FiArrowUpRight />
          </span>
        </a>

        <button
          type="button"
          className="luxury-menu-toggle"
          onClick={() =>
            setMenuOpen((open) => !open)
          }
          aria-label={
            menuOpen ? "Close menu" : "Open menu"
          }
          aria-controls="luxury-navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <FiX /> : <FiMenu />}
        </button>
      </header>

      {/* Main Hero Layout */}
      <div className="luxury-layout">

        {/* LEFT CONTENT */}
        <div className="luxury-content">

          <div className="luxury-tag">
            <FiCode />

            <span>Frontend Developer</span>

            <span className="luxury-tag-dot" />

            <span>Creative Coder</span>
          </div>

          <h1>
            Building
            <br />
            Modern Web
            <br />
            <span>Experiences.</span>
          </h1>

          <div className="luxury-heading-line" />

          <p className="luxury-description">
            I design and develop modern, responsive
            and high-performance websites that turn
            creative ideas into meaningful digital
            experiences.
          </p>

          {/* Hero Buttons */}
          <div className="luxury-buttons">

            <a
              href="#projects"
              className="luxury-primary-button"
            >
              <span className="luxury-button-label">Explore Projects</span>
              <span className="luxury-arrow-swap" aria-hidden="true">
                <FiArrowUpRight />
                <FiArrowUpRight />
              </span>
            </a>

            <a
              href="#contact"
              className="luxury-outline-button"
            >
              <span className="luxury-text-reveal">
                <span>Get in Touch</span>
                <span aria-hidden="true">Get in Touch</span>
              </span>
              <span className="luxury-arrow-swap" aria-hidden="true">
                <FiArrowRight />
                <FiArrowRight />
              </span>
            </a>

          </div>

          {/* Expertise */}
          <div className="luxury-expertise">

            <div className="luxury-expertise-item">
              <FiLayers />

              <div>
                <strong>Creative</strong>
                <span>Web Design</span>
              </div>
            </div>

            <div className="luxury-expertise-item">
              <FiCode />

              <div>
                <strong>Modern</strong>
                <span>Development</span>
              </div>
            </div>

            <div className="luxury-expertise-item">
              <FaGithub />

              <div>
                <strong>Clean</strong>
                <span>Code</span>
              </div>
            </div>

          </div>
        </div>

        {/* CENTER SECTION */}
        <div className="luxury-visual">

          <p className="luxury-sr-only">
            {technologies
              .map((technology) => technology.name)
              .join(", ")}
          </p>

          {/* Technologies Marquee */}
          <div
            className="luxury-tech-marquee"
            aria-hidden="true"
          >
            <div
              className={`luxury-tech-track ${
                paused ? "is-paused" : ""
              }`}
            >
              {[0, 1].map((group) => (
                <div
                  className="luxury-tech-group"
                  key={group}
                >
                  {technologies.map((technology) => {
                    const Icon = technology.icon;

                    return (
                      <div
                        className="luxury-tech-item"
                        key={technology.name}
                      >
                        <Icon />
                        <span>{technology.name}</span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Background Circle */}
          <div className="luxury-orbit">
            <span className="luxury-orbit-dot" />
          </div>

          <div className="luxury-portrait-glow" />

          {/* Main Portrait */}
          <div className="luxury-image-wrapper">

            {heroImages.map((image, index) => (
              <img
                key={index}
                src={image}
                alt={
                  index === activeImage
                    ? "Sourav Kumar, frontend developer"
                    : ""
                }
                decoding="async"
                fetchPriority={
                  index === 0 ? "high" : "auto"
                }
                className={`luxury-person ${
                  index === activeImage ? "active" : ""
                }`}
              />
            ))}

          </div>

          <div className="luxury-image-fade" />

        </div>

        {/* RIGHT PROJECTS */}
        <aside
          className="luxury-projects"
          aria-label="Selected projects"
        >

          <div className="luxury-projects-heading">
            <span>SELECTED PROJECTS</span>
            <span className="luxury-small-line" />
          </div>

          {/* Projects Marquee */}
          <div
            className="luxury-project-marquee"
            aria-label="Project links"
          >
            <div
              className={`luxury-project-track ${
                paused ? "is-paused" : ""
              }`}
            >
              {[0, 1].map((group) => (
                <div
                  className="luxury-project-group"
                  key={group}
                  aria-hidden={group === 1}
                >
                  {projects.map((project) => (

                    <a
                      key={project.id}
                      href={project.link}
                      className="luxury-project-card"
                      aria-label={`${project.title}, ${project.category}`}
                      tabIndex={
                        group === 1 ? -1 : undefined
                      }
                    >
                      <span className="luxury-project-image-frame">
                        <img
                          className="luxury-project-image"
                          src={project.image}
                          alt=""
                        />
                      </span>

                      <span className="luxury-project-overlay" aria-hidden="true">
                        <span className="luxury-project-title">
                          {project.title}
                        </span>
                        <span className="luxury-project-arrow">
                          <span className="luxury-arrow-swap">
                            <FiArrowUpRight />
                            <FiArrowUpRight />
                          </span>
                        </span>
                      </span>
                    </a>

                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Slider Indicator */}
          <div
            className="luxury-slider-indicator"
            aria-hidden="true"
          >
            <span
              className={paused ? "is-paused" : ""}
            />
          </div>

          <button
            className="luxury-pause-button"
            type="button"
            onClick={() =>
              setPaused((value) => !value)
            }
            aria-pressed={paused}
            aria-label={paused ? "Resume motion" : "Pause motion"}
            title={paused ? "Resume motion" : "Pause motion"}
          >
            {paused ? <FiPlay aria-hidden="true" /> : <FiPause aria-hidden="true" />}
          </button>

        </aside>
      </div>

      {/* Bottom Bar */}
      <div className="luxury-bottom">

        <div className="luxury-availability">
          <span />
          AVAILABLE FOR WORK
        </div>

        <a href="#about" className="luxury-scroll">
          SCROLL TO EXPLORE
          <FiArrowDown />
        </a>

        <span className="luxury-location">
          BASED IN INDIA
        </span>

      </div>
    </section>
  );
}
