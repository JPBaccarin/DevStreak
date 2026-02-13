import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getResumeProfile, getResumeVersionDetails } from "@/lib/actions/resume";
import ResumeEditor from "@/components/resume/resume-editor";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ResumeEditorPage({ params }: PageProps) {
  const { id } = await params;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const userId = session.user.id;

  // Buscar dados master e detalhes desta versão específica
  const masterData = await getResumeProfile(userId);
  const resumeDetails = await getResumeVersionDetails(id, userId);

  if (!resumeDetails) {
    redirect("/resume");
  }

  // Se id educations etc vierem como string (do DB), o componente lida com JSON.parse se necessário
  // No getResumeVersionDetails já estamos dando parse em alguns.

  return (
    <div className="h-[calc(100vh-100px)]">
      <ResumeEditor resumeId={id} userId={userId} masterData={masterData} resumeDetails={resumeDetails} />
    </div>
  );
}
