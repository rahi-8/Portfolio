import { Schema, model, models, Model } from "mongoose";
const timestamps = { timestamps: true, versionKey: false };

/* Admin */
export interface IAdmin { email: string; passwordHash: string; }
const AdminSchema = new Schema<IAdmin>(
  { email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true } }, timestamps);
export const Admin: Model<IAdmin> = models.Admin ?? model<IAdmin>("Admin", AdminSchema);

/* Profile */
export interface IProfile {
  name: string; title: string; bio: string; intro: string;
  email: string; phone?: string; location?: string;
  avatarUrl?: string; cvUrl?: string; available: boolean;
  socials: { label: string; url: string }[];
}
const ProfileSchema = new Schema<IProfile>({
  name: { type: String, required: true, default: "Your Name" },
  title: { type: String, required: true, default: "Full-Stack Developer" },
  bio: { type: String, default: "" }, intro: { type: String, default: "" },
  email: { type: String, default: "" }, phone: String, location: String,
  avatarUrl: String, cvUrl: String, available: { type: Boolean, default: true },
  socials: [{ label: String, url: String }],
}, timestamps);
export const Profile: Model<IProfile> = models.Profile ?? model<IProfile>("Profile", ProfileSchema);

/* Project */
export interface IProject {
  title: string; slug: string; excerpt: string; description: string;
  coverImageUrl: string; coverImagePublicId?: string;
  screenshots: { url: string; publicId?: string }[];
  technologies: string[]; categories: string[];
  status: "draft" | "published"; featured: boolean; order: number;
  githubUrl?: string; liveUrl?: string; year?: number;
}
const ProjectSchema = new Schema<IProject>({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true, index: true },
  excerpt: { type: String, default: "" }, description: { type: String, default: "" },
  coverImageUrl: { type: String, required: true }, coverImagePublicId: String,
  screenshots: [{ url: String, publicId: String }],
  technologies: [{ type: String, index: true }],
  categories: [{ type: String, index: true }],
  status: { type: String, enum: ["draft", "published"], default: "draft" },
  featured: { type: Boolean, default: false, index: true },
  order: { type: Number, default: 0 },
  githubUrl: String, liveUrl: String, year: Number,
}, timestamps);
export const Project: Model<IProject> = models.Project ?? model<IProject>("Project", ProjectSchema);

/* Skill */
export interface ISkill { name: string; category: string; icon?: string; proficiency?: number; order: number; }
const SkillSchema = new Schema<ISkill>({
  name: { type: String, required: true },
  category: { type: String, required: true, index: true },
  icon: String, proficiency: { type: Number, min: 0, max: 100 },
  order: { type: Number, default: 0 },
}, timestamps);
export const Skill: Model<ISkill> = models.Skill ?? model<ISkill>("Skill", SkillSchema);

/* Education */
export interface IEducation {
  institution: string; degree: string; department?: string;
  startDate: string; endDate?: string; session?: string;
  description?: string; achievements: string[];
}
const EducationSchema = new Schema<IEducation>({
  institution: { type: String, required: true }, degree: { type: String, required: true },
  department: String, startDate: { type: String, required: true }, endDate: String,
  session: String, description: String, achievements: [String],
}, timestamps);
export const Education: Model<IEducation> = models.Education ?? model<IEducation>("Education", EducationSchema);

/* Experience */
export interface IExperience {
  organization: string; position: string; employmentType?: string;
  startDate: string; endDate?: string; current: boolean;
  responsibilities: string[]; achievements: string[]; technologies: string[];
}
const ExperienceSchema = new Schema<IExperience>({
  organization: { type: String, required: true }, position: { type: String, required: true },
  employmentType: String, startDate: { type: String, required: true }, endDate: String,
  current: { type: Boolean, default: false },
  responsibilities: [String], achievements: [String], technologies: [String],
}, timestamps);
export const Experience: Model<IExperience> = models.Experience ?? model<IExperience>("Experience", ExperienceSchema);

/* Service */
export interface IService { title: string; description: string; features: string[]; icon?: string; price?: string; visible: boolean; order: number; }
const ServiceSchema = new Schema<IService>({
  title: { type: String, required: true }, description: { type: String, required: true },
  features: [String], icon: String, price: String,
  visible: { type: Boolean, default: true }, order: { type: Number, default: 0 },
}, timestamps);
export const Service: Model<IService> = models.Service ?? model<IService>("Service", ServiceSchema);

/* Message */
export interface IMessage { name: string; email: string; subject: string; message: string; read: boolean; }
const MessageSchema = new Schema<IMessage>({
  name: { type: String, required: true }, email: { type: String, required: true },
  subject: { type: String, required: true }, message: { type: String, required: true },
  read: { type: Boolean, default: false, index: true },
}, timestamps);
export const Message: Model<IMessage> = models.Message ?? model<IMessage>("Message", MessageSchema);

/* Media */
export interface IMedia { url: string; publicId: string; filename: string; format: string; bytes: number; resourceType: string; width?: number; height?: number; }
const MediaSchema = new Schema<IMedia>({
  url: { type: String, required: true }, publicId: { type: String, required: true, unique: true },
  filename: { type: String, required: true }, format: String, bytes: Number, resourceType: String,
  width: Number, height: Number,
}, timestamps);
export const Media: Model<IMedia> = models.Media ?? model<IMedia>("Media", MediaSchema);

/* Site Setting */
export interface ISiteSetting { key: string; value: Record<string, unknown>; }
const SiteSettingSchema = new Schema<ISiteSetting>({
  key: { type: String, required: true, unique: true },
  value: { type: Schema.Types.Mixed, required: true },
}, timestamps);
export const SiteSetting: Model<ISiteSetting> = models.SiteSetting ?? model<ISiteSetting>("SiteSetting", SiteSettingSchema);