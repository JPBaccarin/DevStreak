-- Migration: Tabela de Perfil de Candidatura
-- Armazena as respostas padrão do usuário para auto-preenchimento de formulários

CREATE TABLE IF NOT EXISTS "candidature_profile" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" text NOT NULL UNIQUE REFERENCES "user"("id") ON DELETE CASCADE,

  -- Dados pessoais
  "phone" text,
  "city" text,
  "state" text,
  "country" text DEFAULT 'Brasil',
  "linkedin_url" text,
  "portfolio_url" text,

  -- Pretensão salarial
  "salary_expectation" text,
  "salary_currency" text DEFAULT 'BRL',
  "salary_period" text DEFAULT 'monthly',

  -- Disponibilidade
  "availability_date" text,
  "work_modality" text,
  "work_hours" text DEFAULT '40',

  -- Diversidade
  "has_disability" boolean DEFAULT false,
  "disability_type" text,
  "gender" text,
  "ethnicity" text,

  -- Experiência
  "years_of_experience" text,
  "education_level" text,
  "current_company" text,
  "current_role" text,

  -- Respostas customizadas e carta de apresentação
  "custom_answers" text,
  "default_cover_letter" text,

  -- Configurações de automação
  "auto_apply_enabled" boolean DEFAULT false,
  "auto_apply_delay" integer DEFAULT 3,
  "skip_questions_without_answer" boolean DEFAULT true,

  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
);
