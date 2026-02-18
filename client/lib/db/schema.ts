import { pgTable, text, timestamp, boolean, uuid, integer, jsonb } from "drizzle-orm/pg-core";

// --- Better Auth Schema ---

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull(),
  image: text("image"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { mode: "date" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { mode: "date" }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { mode: "date" }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { mode: "date" }).notNull(),
  createdAt: timestamp("created_at", { mode: "date" }),
  updatedAt: timestamp("updated_at", { mode: "date" }),
});

// --- App Schema ---

export const jobs = pgTable("jobs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  company: text("company"),
  link: text("link"),
  stage: text("stage").notNull().default("saved"), // saved, applied, interviewing, offer, rejected
  description: text("description"),
  scheduledDate: timestamp("scheduled_date"), // Data agendada para entrevista/teste
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const freelanceProjects = pgTable("freelance_projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  client: text("client"),
  link: text("link"),
  stage: text("stage").notNull().default("proposal"), // proposal, in_progress, completed, cancelled
  price: text("price"), // Storing as text to allow currency formatting or simple numbers
  description: text("description"),
  dailyBacklog: text("daily_backlog"), // "Backlog diário" para o projeto
  isArchived: boolean("is_archived").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// --- Resume System (Structured) ---

export const userProfiles = pgTable("user_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title"), // ex: "Sênior Fullstack Developer"
  phone: text("phone"),
  email: text("email"),
  linkedin: text("linkedin"),
  linkedinLabel: text("linkedin_label"), // ex: "linkedin.com/in/meu-perfil"
  github: text("github"),
  githubLabel: text("github_label"), // ex: "github.com/meu-user"
  summary: text("summary"), // Pequeno resumo profissional
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const resumeEducation = pgTable("resume_education", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  institution: text("institution").notNull(),
  degree: text("degree").notNull(),
  description: text("description"),
  startDate: text("start_date"), // ex: "2022"
  endDate: text("end_date"), // ex: "2024" ou "Presente"
  order: integer("order").default(0),
});

export const resumeProjects = pgTable("resume_projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"), // Suporta bullet points (armazenado como texto ou JSON)
  link: text("link"),
  date: text("date"), // ex: "2022 - 2024"
  order: integer("order").default(0),
});

export const resumeSkills = pgTable("resume_skills", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: text("type").notNull().default("hard"), // hard, soft
  order: integer("order").default(0),
});

export const resumeLanguages = pgTable("resume_languages", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  language: text("language").notNull(),
  level: text("level").notNull(), // ex: "Inglês Avançado"
  certificateLink: text("certificate_link"),
  order: integer("order").default(0),
});

export const resumes = pgTable("resumes", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  jobId: uuid("job_id").references(() => jobs.id, { onDelete: "set null" }), // Vinculado a uma vaga específica
  title: text("title").notNull(), // Nome da versão (ex: "Versão Gupy - Frontend")
  coverLetter: text("cover_letter"), // Texto descritivo/porque quer a vaga

  // Seleção de itens específicos para esta versão (IDs armazenados como string array ou JSON)
  educationIds: text("education_ids"),
  projectIds: text("project_ids"),
  skillIds: text("skill_ids"),
  languageIds: text("language_ids"),

  isMain: boolean("is_main").default(false), // Se é a versão principal
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const links = pgTable("links", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  url: text("url").notNull(),
  icon: text("icon"), // Phosphor icon naming convention or similar
  category: text("category").default("general"), // general, job_platform, resource
  createdAt: timestamp("created_at").defaultNow(),
});

export const dailyGoals = pgTable("daily_goals", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  targetXp: integer("target_xp").notNull().default(10), // XP que a meta concede
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const dailyGoalCompletions = pgTable("daily_goal_completions", {
  id: uuid("id").primaryKey().defaultRandom(),
  goalId: uuid("goal_id")
    .notNull()
    .references(() => dailyGoals.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  completedAt: timestamp("completed_at").notNull().defaultNow(),
});

export const events = pgTable("events", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  jobId: uuid("job_id").references(() => jobs.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  description: text("description"),
  date: timestamp("date").notNull(),
  type: text("type").notNull().default("other"), // interview, deadline, follow_up, other
  location: text("location"), // e.g., "Google Meet", "Escritório"
  createdAt: timestamp("created_at").defaultNow(),
});

export const activityLog = pgTable("activity_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // JOB_APPLIED, INTERVIEW_SCHEDULED, RESUME_UPDATED, etc.
  description: text("description").notNull(),
  metadata: text("metadata"), // JSON string with extra IDs if needed
  createdAt: timestamp("created_at").defaultNow(),
});

// --- Perfil de Candidatura (usado pela extensão para auto-preenchimento) ---

export const candidatureProfile = pgTable("candidature_profile", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .unique() // Um perfil por usuário
    .references(() => user.id, { onDelete: "cascade" }),

  // Dados pessoais para formulários
  phone: text("phone"), // Telefone/WhatsApp
  city: text("city"), // Cidade
  state: text("state"), // Estado (ex: SP)
  country: text("country").default("Brasil"), // País
  linkedinUrl: text("linkedin_url"), // URL do perfil LinkedIn
  portfolioUrl: text("portfolio_url"), // Portfólio/GitHub

  // Pretensão salarial
  salaryExpectation: text("salary_expectation"), // ex: "8000" ou "8000-12000"
  salaryCurrency: text("salary_currency").default("BRL"), // BRL, USD
  salaryPeriod: text("salary_period").default("monthly"), // monthly, yearly

  // Disponibilidade
  availabilityDate: text("availability_date"), // ex: "Imediata" ou "30 dias"
  workModality: text("work_modality"), // remoto, hibrido, presencial
  workHours: text("work_hours").default("40"), // horas semanais

  // Informações de diversidade (obrigatórias em muitos formulários)
  hasdisability: boolean("has_disability").default(false),
  disabilityType: text("disability_type"), // Tipo de deficiência, se houver
  gender: text("gender"), // Gênero
  ethnicity: text("ethnicity"), // Etnia/Raça

  // Experiência e formação
  yearsOfExperience: text("years_of_experience"), // ex: "3"
  educationLevel: text("education_level"), // graduação, pós, etc.
  currentCompany: text("current_company"), // Empresa atual (se houver)
  currentRole: text("current_role"), // Cargo atual

  // Respostas personalizadas para perguntas comuns (JSON)
  // Formato: [{ pergunta: "...", resposta: "..." }]
  customAnswers: text("custom_answers"),

  // Carta de apresentação padrão
  defaultCoverLetter: text("default_cover_letter"),

  // Configurações de automação da extensão
  autoApplyEnabled: boolean("auto_apply_enabled").default(false),
  autoApplyDelay: integer("auto_apply_delay").default(3), // segundos entre ações
  skipQuestionsWithoutAnswer: boolean("skip_questions_without_answer").default(true),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
