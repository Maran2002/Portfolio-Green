import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Layers3, Pause, Play } from "lucide-react";
import { useCarouselAutoplay } from "../hooks/useCarouselAutoplay";
import { useSectionReveal } from "../hooks/useSectionReveal";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";
import { fetchWithAuth } from "../utils/apiConfig";
import { getProjectImageSrc } from "../utils/projectImage";

const filters = [
  ["all", "All"],
  ["web", "Web App"],
  ["mobile", "Mobile App"],
];

const projectTypes = { web: "Web app", mobile: "Mobile app" };
const transitionMs = 560;
const slideTransition = { duration: transitionMs / 1000, ease: [0.22, 1, 0.36, 1] };
const wrap = (index, total) => ((index % total) + total) % total;

function ProjectImage({ project, active, reduceMotion }) {
  const [failedImage, setFailedImage] = useState(null);
  const image = getProjectImageSrc(project);

  return (
    <Motion.div
      layout={!reduceMotion}
      transition={{ layout: slideTransition }}
      className="project-slide-image"
    >
      {image && failedImage !== image ? (
        <Image
          src={image}
          alt={active ? `${project.title} preview` : ""}
          fill
          sizes="(max-width: 639px) calc(100vw - 64px), 420px"
          unoptimized={project.imageIsSvg}
          draggable={false}
          onError={() => setFailedImage(image)}
        />
      ) : (
        <span aria-hidden="true">{project.title?.slice(0, 2).toUpperCase()}</span>
      )}
    </Motion.div>
  );
}

function ProjectCarousel({ projects, interval, userPaused, onTogglePause }) {
  const [position, setPosition] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const reduceMotion = usePrefersReducedMotion();
  const carouselRef = useRef(null);
  const stageRef = useRef(null);
  const touchStart = useRef(null);
  const ignoreClickUntil = useRef(0);
  const lastChange = useRef(-Infinity);
  const total = projects.length;
  const activeIndex = wrap(position, total);
  const canRotate = total > 1 && !reduceMotion;
  const rotating = canRotate && !userPaused && !hovered && !focused && !touching;

  // Unwrapped positions let a tile cross the center only in its direction of travel.
  const offsets = total >= 5 ? [-2, -1, 0, 1, 2] : total > 1 ? [-1, 0, 1] : [0];

  const advance = useCallback(() => {
    lastChange.current = performance.now();
    setPosition((current) => current + 1);
  }, []);

  const { progress, reset } = useCarouselAutoplay({
    container: carouselRef,
    enabled: rotating,
    interval,
    onAdvance: advance,
  });

  function moveBy(offset, now) {
    if (total < 2) return;
    if (!reduceMotion && now - lastChange.current < transitionMs) return;
    lastChange.current = now;
    const stage = stageRef.current;
    if (stage?.contains(document.activeElement)) stage.focus({ preventScroll: true });
    reset();
    setPosition((current) => current + offset);
  }

  function handleKeyDown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (total < 2) return;
    event.preventDefault();
    moveBy(event.key === "ArrowLeft" ? -1 : 1, event.timeStamp);
  }

  function handleTouchStart(event) {
    ignoreClickUntil.current = 0;
    setTouching(true);
    const touch = event.touches[0];
    touchStart.current = event.touches.length === 1
      ? { x: touch.clientX, y: touch.clientY }
      : null;
  }

  function handleTouchEnd(event) {
    if (event.touches.length) return;
    setTouching(false);
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const x = touch.clientX - start.x;
    const y = touch.clientY - start.y;
    if (Math.abs(x) >= 48 && Math.abs(x) > Math.abs(y) * 1.4) {
      ignoreClickUntil.current = event.timeStamp + 400;
      moveBy(x < 0 ? 1 : -1, event.timeStamp);
    }
  }

  return (
    <div
      ref={carouselRef}
      className="project-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Selected projects"
      onKeyDown={handleKeyDown}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" || event.pointerType === "pen") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
    >
      <div
        ref={stageRef}
        className="project-carousel-stage"
        data-slides={offsets.length}
        tabIndex={total > 1 ? 0 : undefined}
        role="group"
        aria-label="Project previews"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStart.current = null;
          setTouching(false);
        }}
        onClickCapture={(event) => {
          if (event.detail && event.timeStamp < ignoreClickUntil.current) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
      >
        <AnimatePresence initial={false} mode={reduceMotion ? "sync" : "popLayout"}>
        {offsets.map((offset) => {
          const slidePosition = position + offset;
          const index = wrap(slidePosition, total);
          const project = projects[index];
          const id = project._id || project.id;
          const isActive = offset === 0;
          const description = project.description?.trim();

          return (
            <Motion.div
              key={slidePosition}
              layout={!reduceMotion}
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, pointerEvents: "none" }}
              transition={{ duration: reduceMotion ? 0 : 0.23, layout: slideTransition }}
              className="project-slide"
              data-offset={offset}
              style={{ gridColumn: offset + 3 }}
            >
              {isActive && (
                  <Motion.div
                    className="project-slide-copy"
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${index + 1} of ${total}`}
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: reduceMotion ? 0 : 0.28, delay: reduceMotion ? 0 : 0.13 }}
                  >
                    <span className="project-slide-type">{projectTypes[project.type] || "Project"}</span>
                    <h3 title={project.title}>{project.title}</h3>
                    {description && <p className="line-clamp-3">{description}</p>}
                    {!!project.tech?.length && (
                      <ul className="project-slide-stack" aria-label="Technologies used">
                        {[...new Set(project.tech)].slice(0, 4).map((technology) => (
                          <li key={technology}>{technology}</li>
                        ))}
                      </ul>
                    )}
                    <Link className="project-slide-link" href={`/project/${id}`} prefetch={false} aria-label={`View project: ${project.title}`}>
                      View project <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </Motion.div>
              )}
              <ProjectImage key="image" project={project} active={isActive} reduceMotion={reduceMotion} />
              {!isActive && (
                <button
                  className="project-slide-preview"
                  type="button"
                  onClick={(event) => moveBy(offset, event.timeStamp)}
                  aria-label={`Show project: ${project.title}`}
                />
              )}
            </Motion.div>
          );
        })}
        </AnimatePresence>
      </div>
      <div className="project-carousel-controls">
        {total > 1 && (
          <button type="button" onClick={(event) => moveBy(-1, event.timeStamp)} aria-label="Previous project">
            <ArrowLeft size={19} aria-hidden="true" />
          </button>
        )}
        <span className="project-carousel-position" aria-live={rotating ? "off" : "polite"} aria-atomic="true">
          <span aria-hidden="true">{String(activeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
          <span className="sr-only">{`Project ${activeIndex + 1} of ${total}: ${projects[activeIndex].title}`}</span>
        </span>
        {total > 1 && (
          <button type="button" onClick={(event) => moveBy(1, event.timeStamp)} aria-label="Next project">
            <ArrowRight size={19} aria-hidden="true" />
          </button>
        )}
        {canRotate && (
          <button
            type="button"
            className="project-carousel-rotation"
            onClick={onTogglePause}
            aria-label={userPaused ? "Resume automatic rotation" : "Pause automatic rotation"}
            title={userPaused ? "Resume automatic rotation" : "Pause automatic rotation"}
          >
            {userPaused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          </button>
        )}
      </div>
      {canRotate && (
        <div className="project-carousel-progress" aria-hidden="true">
          <Motion.span style={{ scaleX: progress }} />
        </div>
      )}
    </div>
  );
}

export default function Projects({ autoplayInterval = 5000 }) {
  const [filter, setFilter] = useState("all");
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading");
  const [userPaused, setUserPaused] = useState(false);
  const headerRef = useRef(null);
  const sectionRef = useRef(null);

  useSectionReveal(headerRef, {
    target: ".reveal-item",
    stagger: 0.1,
    y: 15,
    start: "top 95%",
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadProjects() {
      try {
        const response = await fetchWithAuth("/api/projects?view=summary", { signal: controller.signal });
        const data = await response.json();
        if (!response.ok || !data.success || !Array.isArray(data.projects)) {
          throw new Error("Could not load projects");
        }
        if (controller.signal.aborted) return;
        setProjects(data.projects.filter((project) => project.isActive !== false));
        setStatus("ready");
      } catch {
        if (controller.signal.aborted) return;
        setStatus("failed");
      }
    }

    if (!sectionRef.current || typeof IntersectionObserver === "undefined") {
      loadProjects();
      return () => controller.abort();
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || controller.signal.aborted) return;
      observer.disconnect();
      loadProjects();
    }, { rootMargin: "420px 0px" });
    observer.observe(sectionRef.current);
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, []);

  const filteredProjects = filter === "all"
    ? projects
    : projects.filter((project) => project.type === filter);

  return (
    <section ref={sectionRef} id="projects" aria-labelledby="projects-title" className="projects-editorial relative overflow-hidden border-t py-24">
      <div className="container mx-auto max-w-6xl px-4">
        <header ref={headerRef} className="mb-7">
          <div className="reveal-item mb-4 flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-emerald-400">
            <Layers3 size={16} aria-hidden="true" /> Selected work
          </div>
          <h2 id="projects-title" className="reveal-item text-4xl font-black leading-tight tracking-tight text-white md:text-5xl">
            A few things <span className="text-emerald-400">made real.</span>
          </h2>
          {projects.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter projects by type">
              {filters.map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className="project-filter"
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </header>
        {status === "loading" && <p className="project-carousel-message" role="status">Loading projects…</p>}
        {status === "failed" && <p className="project-carousel-message" role="status">Projects are unavailable right now.</p>}
        {status === "ready" && (filteredProjects.length > 0 ? (
          <ProjectCarousel
            key={filter}
            projects={filteredProjects}
            interval={Math.max(transitionMs * 2, autoplayInterval)}
            userPaused={userPaused}
            onTogglePause={() => setUserPaused((paused) => !paused)}
          />
        ) : (
          <p className="project-carousel-message" role="status">No projects to show in this category.</p>
        ))}
      </div>
    </section>
  );
}
