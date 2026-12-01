import { dbConnect } from "@/lib/db";
import { Project, Profile, Skill, Service } from "@/models";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Hero, FeaturedProjects, SkillsMarquee, ServicesPreview } from "@/components/sections";

export const revalidate = 60;

export default async function HomePage() {
  await dbConnect();
  const [profile, featured, skills, services] = await Promise.all([
    Profile.findOne().lean(),
    Project.find({ featured: true, status: "published" }).sort({ order: 1 }).limit(6).lean(),
    Skill.find().sort({ order: 1 }).limit(20).lean(),
    Service.find({ visible: true }).sort({ order: 1 }).limit(3).lean(),
  ]);

  return (
    <>
      <SiteHeader />
      <main>
        <Hero profile={profile ? JSON.parse(JSON.stringify(profile)) : null} />
        <FeaturedProjects projects={JSON.parse(JSON.stringify(featured))} />
        <SkillsMarquee skills={JSON.parse(JSON.stringify(skills))} />
        <ServicesPreview services={JSON.parse(JSON.stringify(services))} />
      </main>
      <SiteFooter />
    </>
  );
}