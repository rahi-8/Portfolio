"use client";

import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";

type Social = {
  label: string;
  url: string;
};

type Profile = {
  name: string;
  title: string;
  bio: string;
  intro: string;
  email: string;
  avatarUrl?: string;
  cvUrl?: string;
  available: boolean;
  socials: Social[];
};

type Project = {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string;
  technologies: string[];
  categories: string[];
  year?: number;
};

type Skill = {
  _id: string;
  name: string;
  category: string;
  icon?: string;
  proficiency?: number;
  order: number;
};

type Service = {
  _id: string;
  title: string;
  description: string;
  price?: string;
};

// HERO SECTION
export function Hero({ profile }: { profile: Profile | null }) {
  const name = profile?.name || "Your Name";
  const title = profile?.title || "Creative Developer";

  return (
    <section className="relative mx-auto grid min-h-[80vh] max-w-container items-center gap-12 px-6 py-24 md:grid-cols-2">
      <div>
        {profile?.available && (
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Available for opportunities
          </div>
        )}

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 text-sm font-medium uppercase tracking-[0.25em] text-primary"
        >
          {profile?.intro || "Welcome to my portfolio"}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-5xl font-bold leading-tight tracking-tight md:text-7xl"
        >
          Hi, I&apos;m <span className="text-primary">{name}</span>
        </motion.h1>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mt-5 text-xl text-muted-foreground md:text-2xl"
        >
          {title}
        </motion.h2>

        <p className="mt-6 max-w-xl leading-8 text-muted-foreground">
          {profile?.bio || "I build modern digital experiences with creativity and technology."}
        </p>

        <div className="mt-9 flex flex-wrap gap-4">
          <a
            href="/projects"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground transition hover:opacity-90"
          >
            Explore Projects <ArrowUpRight size={18} />
          </a>

          <a
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 font-medium transition hover:bg-card"
          >
            Contact Me <ArrowDown size={18} />
          </a>

          {profile?.cvUrl && (
            <a
              href={profile.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-full border border-border px-6 py-3 font-medium transition hover:bg-card"
            >
              Download CV
            </a>
          )}
        </div>

        {profile?.socials?.length ? (
          <div className="mt-9 flex flex-wrap gap-5">
            {profile.socials.map((social, i) => (
              <a
                key={`${social.label}-${i}`}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground transition hover:text-primary"
              >
                {social.label}
              </a>
            ))}
          </div>
        ) : null}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7 }}
        className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card"
      >
        {profile?.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatarUrl}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-8xl font-bold text-primary">
            {name.charAt(0).toUpperCase()}
          </div>
        )}
      </motion.div>
    </section>
  );
}

// FEATURED PROJECTS SECTION
export function FeaturedProjects({ projects }: { projects: Project[] }) {
  if (!projects.length) return null;

  return (
    <section className="mx-auto max-w-container px-6 py-24">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-3 text-sm uppercase tracking-[0.2em] text-primary">
            Selected Work
          </p>
          <h2 className="text-4xl font-bold md:text-5xl">Featured Projects</h2>
        </div>

        <a href="/projects" className="flex items-center gap-2 text-sm hover:text-primary">
          View all projects <ArrowUpRight size={18} />
        </a>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {projects.map((project, i) => (
          <motion.article
            key={project._id}
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="group overflow-hidden rounded-2xl border border-border bg-card"
          >
            <a href={`/projects/${project.slug}`}>
              <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                {project.coverImageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={project.coverImageUrl}
                    alt={project.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                )}
              </div>

              <div className="p-6">
                <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  {project.categories?.map((category) => (
                    <span key={category}>{category}</span>
                  ))}
                  {project.year && <span>{project.year}</span>}
                </div>

                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-2xl font-semibold">{project.title}</h3>
                  <ArrowUpRight className="shrink-0 transition group-hover:-translate-y-1 group-hover:translate-x-1" />
                </div>

                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {project.excerpt}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {project.technologies?.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </a>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

// SKILLS SECTION
export function SkillsMarquee({ skills }: { skills: Skill[] }) {
  if (!skills.length) return null;

  const categories = [...new Set(skills.map((skill) => skill.category))];

  return (
    <section className="mx-auto max-w-container px-6 py-24">
      <div className="mb-12">
        <p className="mb-3 text-sm uppercase tracking-[0.2em] text-primary">
          My Expertise
        </p>
        <h2 className="text-4xl font-bold md:text-5xl">Skills & Technologies</h2>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {categories.map((category) => (
          <div key={category} className="rounded-2xl border border-border bg-card p-6">
            <h3 className="mb-6 text-xl font-semibold">{category}</h3>

            <div className="flex flex-wrap gap-3">
              {skills
                .filter((skill) => skill.category === category)
                .map((skill) => (
                  <div
                    key={skill._id}
                    className="rounded-xl border border-border px-4 py-3 transition hover:border-primary"
                  >
                    <div className="font-medium">
                      {skill.icon && <span className="mr-2">{skill.icon}</span>}
                      {skill.name}
                    </div>

                    {typeof skill.proficiency === "number" && (
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{
                            width: `${Math.min(100, Math.max(0, skill.proficiency))}%`,
                          }}
                        />
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// SERVICES SECTION
export function ServicesPreview({ services }: { services: Service[] }) {
  if (!services.length) return null;

  return (
    <section className="mx-auto max-w-container px-6 py-24">
      <div className="mb-12">
        <p className="mb-3 text-sm uppercase tracking-[0.2em] text-primary">
          What I Offer
        </p>
        <h2 className="text-4xl font-bold md:text-5xl">What I Do</h2>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {services.map((service, i) => (
          <motion.div
            key={service._id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="rounded-2xl border border-border bg-card p-6"
          >
            <div className="text-4xl font-semibold text-muted-foreground">
              {String(i + 1).padStart(2, "0")}
            </div>

            <h3 className="mt-5 text-xl font-semibold">{service.title}</h3>

            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              {service.description}
            </p>

            {service.price && (
              <p className="mt-5 text-sm font-medium text-primary">
                {service.price}
              </p>
            )}
          </motion.div>
        ))}
      </div>

      <div className="mt-8 text-center">
        <a href="/services" className="text-primary hover:underline">
          View all services →
        </a>
      </div>
    </section>
  );
}