/* eslint-disable jsx-a11y/alt-text */
import { Document, Page, Text, View, StyleSheet, Link, Svg, Path } from "@react-pdf/renderer";

// Register Font (Inter) - REMOVED to use standard fonts and fix errors
// Font.register({ ... });

// Colors (Slate Palette matching Tailwind)
const colors = {
  slate900: "#0f172a",
  slate700: "#334155",
  slate600: "#475569",
  slate500: "#64748b",
  slate400: "#94a3b8",
  slate200: "#e2e8f0",
  blue600: "#2563eb",
  white: "#ffffff",
};

// Styles
const styles = StyleSheet.create({
  page: {
    padding: 40, // More padding to match p-12 (approx 0.55 inch)
    backgroundColor: colors.white,
    fontFamily: "Helvetica", // Changed to standard font
    color: colors.slate900,
    fontSize: 10,
    lineHeight: 1.5,
  },

  // Header
  header: {
    borderBottomWidth: 2,
    borderBottomColor: colors.slate900,
    paddingBottom: 12,
    marginBottom: 20,
  },
  name: {
    fontSize: 28,
    fontWeight: "bold",
    textTransform: "uppercase",
    color: colors.slate900,
    marginBottom: 6,
    lineHeight: 1.1,
  },
  title: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.slate600,
    marginBottom: 12,
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 6,
    width: "100%",
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 15,
    marginBottom: 4,
  },
  contactText: {
    fontSize: 9,
    fontWeight: "bold",
    color: colors.slate600,
    textDecoration: "none",
  },
  icon: {
    width: 9,
    height: 9,
    marginRight: 4,
    marginTop: -1, // Compensate for font baseline to center with text characters
  },

  // Sections
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 11, // text-sm
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 2,
    color: colors.slate400,
    borderBottomWidth: 1,
    borderBottomColor: colors.slate200,
    paddingBottom: 4,
    marginBottom: 12,
  },

  // Content Text
  text: {
    fontSize: 10, // text-sm
    color: colors.slate700,
    lineHeight: 1.6,
    marginBottom: 4,
  },

  // Items
  itemContainer: {
    marginBottom: 16,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 2,
  },
  itemTitle: {
    fontSize: 11, // text-sm
    fontWeight: "bold", // Bold on web usually maps to semibold/bold here
    color: colors.slate900,
    flex: 1,
    marginRight: 8,
  },
  itemDate: {
    fontSize: 8, // text-[10px]
    fontWeight: "bold",
    color: colors.slate500,
    textTransform: "uppercase",
  },
  itemSubtitle: {
    fontSize: 10, // text-xs but often slightly larger for headers
    fontWeight: "bold",
    color: colors.slate600,
    marginBottom: 2,
  },

  // Bullets
  bulletRow: {
    flexDirection: "row",
    marginBottom: 3,
  },
  bulletPoint: {
    width: 10,
    fontSize: 10,
    color: colors.slate400,
    marginTop: 0,
  },
  bulletText: {
    flex: 1,
    fontSize: 9, // text-xs
    color: colors.slate700,
    lineHeight: 1.5,
  },

  // Skills
  skillsContainer: {
    flexDirection: "column",
  },
  skillsColumn: {
    width: "100%",
  },
  skillsLabel: {
    fontSize: 8,
    fontWeight: "bold",
    textTransform: "uppercase",
    color: colors.slate500,
    letterSpacing: 1,
    marginTop: 10,
    marginBottom: 6,
  },
  skillTags: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  skillTag: {
    fontSize: 9, // text-xs
    fontWeight: "bold",
    color: colors.slate700,
    paddingVertical: 2,
    paddingHorizontal: 2,
    borderRadius: 4,
    marginRight: 6,
    marginBottom: 6,
  },
});

// Icons (Remix Icon Paths)
const Icons = {
  Mail: () => (
    <Svg viewBox="0 0 24 24" style={styles.icon}>
      <Path
        fill={colors.slate500}
        d="M3 3H21C21.55 3 22 3.45 22 4V20C22 20.55 21.55 21 21 21H3C2.45 21 2 20.55 2 20V4C2 3.45 2.45 3 3 3ZM20 7.23793L12.0718 14.3373L4 7.21594V19H20V7.23793ZM4.51146 5L12.0619 11.662L19.501 5H4.51146Z"
      />
    </Svg>
  ),
  Phone: () => (
    <Svg viewBox="0 0 24 24" style={styles.icon}>
      <Path
        fill={colors.slate500}
        d="M21 16.4299V19.9999C21 20.5522 20.5523 20.9999 20 20.9999C10.6111 20.9999 3 13.3888 3 3.99991C3 3.44763 3.44772 2.99991 4 2.99991H7.57012C8.07731 2.99991 8.50292 3.37424 8.56429 3.87814L9.20455 9.13111C9.26065 9.59074 9.07055 10.0469 8.71077 10.3267L6.37 12.1473C7.59078 14.6309 9.61058 16.6508 12.0942 17.8715L13.9148 15.5307C14.1946 15.171 14.6508 14.9809 15.1104 15.037L20.3634 15.6772C20.8673 15.7386 21.2417 16.1642 21.2417 16.6714L21 16.4299Z"
      />
    </Svg>
  ),
  Linkedin: () => (
    <Svg viewBox="0 0 24 24" style={styles.icon}>
      <Path
        fill={colors.slate500}
        d="M6.94048 5.00002C6.94011 5.53616 6.50428 5.97157 5.96777 5.97102H5.96695C5.43217 5.96932 5.00095 5.53509 5.00048 5.00002C5.00011 4.46389 5.43594 4.02848 5.97244 4.02903H5.97327C6.50805 4.03073 6.94002 4.46496 6.94048 5.00002ZM7.00002 8.4816V19.6875H4.99927V8.4816H7.00002ZM10.5907 8.4816H12.5936V9.40059H12.6206C12.8996 8.87228 13.5796 8.31422 14.5947 8.31422C16.705 8.31422 17.0945 9.70327 17.0945 11.4589V19.6875H15.0938V11.5303C15.0938 9.58557 14.2562 9.30725 13.7547 9.30725C13.2533 9.30725 12.5936 9.69741 12.5936 11.5303V19.6875H10.5907V8.4816Z"
      />
    </Svg>
  ),
  Github: () => (
    <Svg viewBox="0 0 24 24" style={styles.icon}>
      <Path
        fill={colors.slate500}
        d="M12.001 2C6.47598 2 2.00098 6.475 2.00098 12C2.00098 16.418 4.86598 20.166 8.83998 21.489C9.33998 21.579 9.52298 21.272 9.52298 21.008C9.52298 20.771 9.51398 19.957 9.51398 19.088C6.98398 19.539 6.31898 18.257 6.13098 17.728C6.02498 17.458 5.56798 16.623 5.16698 16.404C4.83498 16.222 4.36098 15.778 5.15498 15.766C5.90398 15.754 6.44098 16.456 6.61898 16.741C7.49498 18.221 8.86898 17.813 9.39098 17.568C9.47598 16.918 9.73598 16.488 10.024 16.245C7.79498 15.992 5.45198 15.131 5.45198 11.284C5.45198 10.188 5.84398 9.296 6.48898 8.591C6.38698 8.337 6.04298 7.315 6.58798 5.941C6.58798 5.941 7.42998 5.672 9.34598 6.969C10.146 6.746 11.005 6.635 11.861 6.631C12.716 6.635 13.574 6.746 14.376 6.969C16.291 5.672 17.132 5.941 17.132 5.941C17.678 7.315 17.334 8.337 17.233 8.591C17.879 9.296 18.269 10.188 18.269 11.284C18.269 15.139 15.922 15.989 13.682 16.234C14.043 16.545 14.365 17.159 14.365 18.099C14.365 19.444 14.354 20.531 14.354 20.812C14.354 21.082 14.534 21.401 15.05 21.309C19.021 19.982 21.882 16.233 21.882 11.812C21.882 6.277 17.408 1.812 11.872 1.812V2Z"
      />
    </Svg>
  ),
};

interface ResumePDFProps {
  userData: any;
  profile: any;
  education?: any[];
  projects?: any[];
  skills?: any[];
  languages?: any[];
}

export const ResumePDFDocument = ({
  userData,
  profile,
  education = [],
  projects = [],
  skills = [],
  languages = [],
}: ResumePDFProps) => {
  // we receive already filtered and sorted data from parent
  const hardSkills = skills.filter((s: any) => s.type === "hard");
  const softSkills = skills.filter((s: any) => s.type === "soft");

  const formatUrl = (url?: string) => {
    if (!url) return "";
    return url.startsWith("http") ? url : `https://${url}`;
  };

  return (
    <Document title={`Curriculo - ${userData?.name}`} author="DevStreak">
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.name}>{userData?.name || "Seu Nome"}</Text>
            {profile?.title && <Text style={styles.title}>{profile.title}</Text>}
          </View>

          <View style={styles.contactRow}>
            {profile?.email && (
              <View style={styles.contactItem}>
                <Icons.Mail />
                <Link src={`mailto:${profile.email}`} style={styles.contactText}>
                  {profile.email}
                </Link>
              </View>
            )}
            {profile?.phone && (
              <View style={styles.contactItem}>
                <Icons.Phone />
                <Text style={styles.contactText}>{profile.phone}</Text>
              </View>
            )}
            {profile?.linkedin && (
              <View style={styles.contactItem}>
                <Icons.Linkedin />
                <Link src={formatUrl(profile.linkedin)} style={styles.contactText}>
                  {profile.linkedinLabel || "LinkedIn"}
                </Link>
              </View>
            )}
            {profile?.github && (
              <View style={styles.contactItem}>
                <Icons.Github />
                <Link src={formatUrl(profile.github)} style={styles.contactText}>
                  {profile.githubLabel || "GitHub"}
                </Link>
              </View>
            )}
          </View>
        </View>

        {/* Summary */}
        {profile?.summary && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Resumo Profissional</Text>
            <Text style={styles.text}>{profile.summary}</Text>
          </View>
        )}

        {/* Education */}
        {education.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Formação Acadêmica</Text>
            {education.map((edu, index) => (
              <View key={index} style={styles.itemContainer} wrap={false}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{edu.degree || edu.institution}</Text>
                  <Text style={styles.itemDate}>
                    {edu.startDate}
                    {edu.endDate ? ` — ${edu.endDate}` : ""}
                  </Text>
                </View>
                {edu.degree && edu.institution && <Text style={styles.itemSubtitle}>{edu.institution}</Text>}
                {edu.description && <Text style={styles.text}>{edu.description}</Text>}
              </View>
            ))}
          </View>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Principais Projetos</Text>
            {projects.map((project, index) => (
              <View key={index} style={styles.itemContainer} wrap={false}>
                <View style={styles.itemHeader}>
                  <Link
                    src={formatUrl(project.link)}
                    style={[
                      styles.itemTitle,
                      project.link ? { color: colors.slate900, textDecoration: "underline" } : {},
                    ]}
                  >
                    {project.title}
                  </Link>
                  <Text style={styles.itemDate}>{project.date}</Text>
                </View>
                {project.description && (
                  <View>
                    {project.description.split("\n").map((line: string, i: number) => (
                      <View key={i} style={styles.bulletRow}>
                        <Text style={styles.bulletPoint}>•</Text>
                        <Text style={styles.bulletText}>{line.replace(/^-/, "").trim()}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Skills & Languages */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>Habilidades e Idiomas</Text>
          <View style={styles.skillsContainer}>
            {hardSkills.length > 0 && (
              <View>
                <Text style={styles.skillsLabel}>Hard Skills</Text>
                <View style={styles.skillTags}>
                  {hardSkills.map((skill: any, idx: number) => (
                    <Text key={idx} style={styles.skillTag}>
                      {skill.name}
                    </Text>
                  ))}
                </View>
              </View>
            )}

            {softSkills.length > 0 && (
              <View>
                <Text style={styles.skillsLabel}>Soft Skills</Text>
                <View style={styles.skillTags}>
                  {softSkills.map((skill: any, idx: number) => (
                    <Text key={idx} style={styles.skillTag}>
                      {skill.name}
                    </Text>
                  ))}
                </View>
              </View>
            )}

            {languages.length > 0 && (
              <View>
                <Text style={styles.skillsLabel}>Idiomas</Text>
                <View style={{ flexDirection: "column" }}>
                  {languages.map((lang: any, idx: number) => (
                    <View key={idx} style={{ ...styles.itemHeader, justifyContent: "flex-start", marginBottom: 4 }}>
                      <Text style={{ ...styles.text, fontWeight: "bold", marginRight: 4, marginBottom: 0 }}>
                        {lang.language}:
                      </Text>
                      <Text style={{ ...styles.text, marginBottom: 0 }}>{lang.level}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </View>
      </Page>
    </Document>
  );
};
