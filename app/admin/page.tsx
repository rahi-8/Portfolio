
const projects = [
  {
    title: "CrickScore",
    category: "Web Application",
    description: "A cricket scoring and tournament management platform.",
    number: "01",
  },
  {
    title: "Portfolio CMS",
    category: "Full-Stack Development",
    description: "A dynamic portfolio with a custom admin dashboard.",
    number: "02",
  },
  {
    title: "Nexus UI Kit",
    category: "UI/UX Design",
    description: "A modern dashboard interface for SaaS products.",
    number: "03",
  },
];

const skills = [
  "React", "Next.js", "TypeScript", "JavaScript",
  "Node.js", "MongoDB", "Tailwind CSS", "Figma",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#101010] text-white">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-7">
        <a href="/" className="text-xl font-bold tracking-tight">
          RAHI<span className="text-lime-400">.</span>
        </a>

        <nav className="hidden gap-8 text-sm text-zinc-400 md:flex">
          <a href="/about" className="hover:text-lime-400">About</a>
          <a href="/projects" className="hover:text-lime-400">Projects</a>
          <a href="/skills" className="hover:text-lime-400">Skills</a>
          <a href="/contact" className="hover:text-lime-400">Contact</a>
        </nav>

        <a
          href="/contact"
          className="rounded-full border border-zinc-700 px-5 py-2 text-sm hover:border-lime-400 hover:text-lime-400"
        >
          Let's Talk ↗
        </a>
      </header>

      <section className="mx-auto grid min-h-[75vh] max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-[1.3fr_0.7fr]">
        <div>
          <p className="mb-6 text-sm uppercase tracking-[0.3em] text-lime-400">
            Available for creative opportunities
          </p>

          <h1 className="text-6xl font-semibold leading-[1.05] tracking-tight sm:text-7xl lg:text-8xl">
            Building
            <br />
            Digital
            <br />
            <span className="text-lime-400">Experiences.</span>
          </h1>

          <p className="mt-8 max-w-xl text-lg leading-8 text-zinc-400">
            Hi, I'm Rahi — a developer focused on creating modern,
            interactive and user-friendly digital experiences.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="/projects"
              className="rounded-full bg-lime-400 px-7 py-4 font-medium text-black transition hover:bg-lime-300"
            >
              Explore My Work ↗
            </a>
            <a
              href="/about"
              className="rounded-full border border-zinc-700 px-7 py-4 hover:border-white"
            >
              More About Me
            </a>
          </div>
        </div>

        <div className="relative flex aspect-square items-center justify-center rounded-3xl border border-zinc-800 bg-[#181818]">
          <div className="absolute inset-5 rounded-2xl border border-dashed border-zinc-700" />
          <div className="text-center">
            <div className="text-8xl font-bold tracking-tighter text-lime-400">
              R.
            </div>
            <p className="mt-4 text-sm uppercase tracking-[0.3em] text-zinc-500">
              Design · Develop · Create
            </p>
          </div>
          <span className="absolute right-8 top-8 h-3 w-3 rounded-full bg-lime-400" />
        </div>
      </section>

      <section className="border-y border-zinc-800 bg-[#151515]">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="mb-3 text-sm uppercase tracking-[0.25em] text-lime-400">
                Selected Work
              </p>
              <h2 className="text-4xl font-semibold sm:text-5xl">
                Featured Projects<span className="text-lime-400">.</span>
              </h2>
            </div>
            <a href="/projects" className="text-sm text-zinc-400 hover:text-lime-400">
              View All Projects ↗
            </a>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {projects.map((project) => (
              <article
                key={project.number}
                className="group rounded-2xl border border-zinc-800 bg-[#101010] p-7 transition hover:-translate-y-1 hover:border-lime-400/60"
              >
                <div className="mb-16 flex items-center justify-between">
                  <span className="text-sm text-zinc-500">{project.number}</span>
                  <span className="text-xl text-lime-400">↗</span>
                </div>
                <p className="mb-3 text-xs uppercase tracking-widest text-lime-400">
                  {project.category}
                </p>
                <h3 className="mb-4 text-2xl font-semibold">{project.title}</h3>
                <p className="leading-7 text-zinc-400">{project.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24">
        <p className="mb-3 text-sm uppercase tracking-[0.25em] text-lime-400">
          My Expertise
        </p>
        <h2 className="mb-10 text-4xl font-semibold sm:text-5xl">
          Tools & Technologies<span className="text-lime-400">.</span>
        </h2>

        <div className="flex flex-wrap gap-3">
          {skills.map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-zinc-700 px-6 py-3 text-zinc-300 transition hover:border-lime-400 hover:text-lime-400"
            >
              {skill}
            </span>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="rounded-3xl bg-lime-400 px-8 py-16 text-black md:px-16">
          <p className="mb-4 text-sm uppercase tracking-[0.25em]">
            Have a project in mind?
          </p>
          <h2 className="max-w-3xl text-4xl font-semibold sm:text-6xl">
            Let's create something meaningful.
          </h2>
          <a
            href="/contact"
            className="mt-8 inline-block rounded-full bg-black px-7 py-4 text-white transition hover:bg-zinc-800"
          >
            Get In Touch ↗
          </a>
        </div>
      </section>

      <footer className="border-t border-zinc-800 px-6 py-8 text-center text-sm text-zinc-500">
        © {new Date().getFullYear()} Rahi. All rights reserved.
      </footer>
    </main>
  );
}
