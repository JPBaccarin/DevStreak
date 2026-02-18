"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  saveCandidatureProfileAction,
  syncCandidatureWithProfile,
  type CandidatureProfileData,
} from "@/lib/actions/candidature";
import { toast } from "sonner";
import {
  RiUser3Line,
  RiMoneyDollarCircleLine,
  RiTimeLine,
  RiHeartLine,
  RiBriefcaseLine,
  RiRobot2Line,
  RiAddLine,
  RiDeleteBinLine,
  RiPuzzleLine,
  RiCheckLine,
  RiRefreshLine,
} from "@remixicon/react";

// Tipo para respostas customizadas
type RespostaCustom = {
  id: string;
  pergunta: string;
  resposta: string;
};

type Props = {
  userId: string;
  perfil: (CandidatureProfileData & { id?: string }) | null;
};

/**
 * Componente cliente para editar o perfil de candidatura.
 * Salva automaticamente no banco e sincroniza com a extensão Chrome.
 */
export function CandidatureProfileClient({ userId, perfil }: Props) {
  const [isPending, startTransition] = useTransition();

  // --- Dados Pessoais ---
  const [phone, setPhone] = useState(perfil?.phone ?? "");
  const [city, setCity] = useState(perfil?.city ?? "");
  const [state, setState] = useState(perfil?.state ?? "");
  const [linkedinUrl, setLinkedinUrl] = useState(perfil?.linkedinUrl ?? "");
  const [portfolioUrl, setPortfolioUrl] = useState(perfil?.portfolioUrl ?? "");

  // --- Pretensão Salarial ---
  const [salaryExpectation, setSalaryExpectation] = useState(perfil?.salaryExpectation ?? "");
  const [salaryCurrency, setSalaryCurrency] = useState(perfil?.salaryCurrency ?? "BRL");
  const [salaryPeriod, setSalaryPeriod] = useState(perfil?.salaryPeriod ?? "monthly");

  // --- Disponibilidade ---
  const [availabilityDate, setAvailabilityDate] = useState(perfil?.availabilityDate ?? "Imediata");
  const [workModality, setWorkModality] = useState(perfil?.workModality ?? "remoto");
  const [workHours, setWorkHours] = useState(perfil?.workHours ?? "40");

  // --- Diversidade ---
  const [hasDisability, setHasDisability] = useState(perfil?.hasdisability ?? false);
  const [disabilityType, setDisabilityType] = useState(perfil?.disabilityType ?? "");
  const [gender, setGender] = useState(perfil?.gender ?? "");
  const [ethnicity, setEthnicity] = useState(perfil?.ethnicity ?? "");

  // --- Experiência ---
  const [yearsOfExperience, setYearsOfExperience] = useState(perfil?.yearsOfExperience ?? "");
  const [educationLevel, setEducationLevel] = useState(perfil?.educationLevel ?? "");
  const [currentCompany, setCurrentCompany] = useState(perfil?.currentCompany ?? "");
  const [currentRole, setCurrentRole] = useState(perfil?.currentRole ?? "");

  // --- Carta de Apresentação ---
  const [defaultCoverLetter, setDefaultCoverLetter] = useState(perfil?.defaultCoverLetter ?? "");

  // --- Automação ---
  const [autoApplyEnabled, setAutoApplyEnabled] = useState(perfil?.autoApplyEnabled ?? false);
  const [autoApplyDelay, setAutoApplyDelay] = useState(perfil?.autoApplyDelay ?? 3);
  const [skipQuestionsWithoutAnswer, setSkipQuestionsWithoutAnswer] = useState(
    perfil?.skipQuestionsWithoutAnswer ?? true,
  );

  // --- Respostas Customizadas ---
  const [customAnswers, setCustomAnswers] = useState<RespostaCustom[]>(() => {
    try {
      return perfil?.customAnswers ? JSON.parse(perfil.customAnswers) : [];
    } catch {
      return [];
    }
  });

  /**
   * Adiciona uma nova resposta customizada vazia.
   */
  const adicionarResposta = () => {
    setCustomAnswers((prev) => [...prev, { id: crypto.randomUUID(), pergunta: "", resposta: "" }]);
  };

  /**
   * Remove uma resposta customizada pelo ID.
   */
  const removerResposta = (id: string) => {
    setCustomAnswers((prev) => prev.filter((r) => r.id !== id));
  };

  /**
   * Atualiza um campo de uma resposta customizada.
   */
  const atualizarResposta = (id: string, campo: "pergunta" | "resposta", valor: string) => {
    setCustomAnswers((prev) => prev.map((r) => (r.id === id ? { ...r, [campo]: valor } : r)));
  };

  /**
   * Sincroniza dados do perfil mestre.
   */
  const handleSync = () => {
    startTransition(async () => {
      try {
        const dados = await syncCandidatureWithProfile(userId);
        if (dados) {
          if (dados.phone) setPhone(dados.phone);
          if (dados.linkedinUrl) setLinkedinUrl(dados.linkedinUrl);
          if (dados.portfolioUrl) setPortfolioUrl(dados.portfolioUrl);
          if (dados.defaultCoverLetter) setDefaultCoverLetter(dados.defaultCoverLetter);
          toast.success("Dados sincronizados com o perfil!");
        } else {
          toast.info("Nenhum dado novo encontrado para sincronizar.");
        }
      } catch (error) {
        toast.error("Erro ao sincronizar dados. Verifique se seu perfil está preenchido.");
      }
    });
  };

  /**
   * Salva o perfil completo no banco de dados.
   */
  const handleSalvar = () => {
    startTransition(async () => {
      await saveCandidatureProfileAction(userId, {
        phone,
        city,
        state,
        linkedinUrl,
        portfolioUrl,
        salaryExpectation,
        salaryCurrency,
        salaryPeriod,
        availabilityDate,
        workModality,
        workHours,
        hasdisability: hasDisability,
        disabilityType: hasDisability ? disabilityType : undefined,
        gender,
        ethnicity,
        yearsOfExperience,
        educationLevel,
        currentCompany,
        currentRole,
        customAnswers: JSON.stringify(customAnswers),
        defaultCoverLetter,
        autoApplyEnabled,
        autoApplyDelay,
        skipQuestionsWithoutAnswer,
      });

      toast.success("Perfil de candidatura salvo!", {
        description: "A extensão usará esses dados para preencher formulários automaticamente.",
      });
    });
  };

  return (
    <div className="space-y-8">
      {/* Indicador de status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {perfil ? (
            <Badge variant="default" className="gap-1.5">
              <RiCheckLine size={12} />
              Perfil configurado
            </Badge>
          ) : (
            <Badge variant="secondary" className="gap-1.5">
              Perfil não configurado
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleSync} disabled={isPending} size="sm" className="gap-2">
            <RiRefreshLine size={14} className={isPending ? "animate-spin" : ""} />
            Sincronizar com Currículo
          </Button>
          <Button onClick={handleSalvar} disabled={isPending} size="sm">
            {isPending ? "Salvando..." : "💾 Salvar Perfil"}
          </Button>
        </div>
      </div>

      {/* ── Seção 1: Dados Pessoais ── */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <RiUser3Line size={16} className="text-primary" />
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Dados Pessoais</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="phone">Telefone / WhatsApp</Label>
            <Input id="phone" placeholder="(11) 99999-9999" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="city">Cidade</Label>
            <Input id="city" placeholder="São Paulo" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="state">Estado</Label>
            <Input id="state" placeholder="SP" value={state} onChange={(e) => setState(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="linkedinUrl">URL do LinkedIn</Label>
            <Input
              id="linkedinUrl"
              placeholder="linkedin.com/in/seu-perfil"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="portfolioUrl">Portfólio / GitHub</Label>
            <Input
              id="portfolioUrl"
              placeholder="github.com/seu-usuario"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* ── Seção 2: Pretensão Salarial ── */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <RiMoneyDollarCircleLine size={16} className="text-primary" />
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Pretensão Salarial</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5 sm:col-span-1">
            <Label htmlFor="salaryExpectation">Valor</Label>
            <Input
              id="salaryExpectation"
              placeholder="8000"
              value={salaryExpectation}
              onChange={(e) => setSalaryExpectation(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Moeda</Label>
            <Select value={salaryCurrency} onValueChange={(val) => val && setSalaryCurrency(val)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BRL">R$ (BRL)</SelectItem>
                <SelectItem value="USD">$ (USD)</SelectItem>
                <SelectItem value="EUR">€ (EUR)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Período</Label>
            <Select value={salaryPeriod} onValueChange={(val) => val && setSalaryPeriod(val)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Mensal</SelectItem>
                <SelectItem value="yearly">Anual</SelectItem>
                <SelectItem value="hourly">Por hora</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          💡 A extensão preencherá automaticamente campos de pretensão salarial com esse valor.
        </p>
      </div>

      <Separator />

      {/* ── Seção 3: Disponibilidade ── */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <RiTimeLine size={16} className="text-primary" />
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Disponibilidade</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="availabilityDate">Disponibilidade de Início</Label>
            <Input
              id="availabilityDate"
              placeholder="Imediata"
              value={availabilityDate}
              onChange={(e) => setAvailabilityDate(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Modalidade</Label>
            <Select value={workModality} onValueChange={(val) => val && setWorkModality(val)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="remoto">Remoto</SelectItem>
                <SelectItem value="hibrido">Híbrido</SelectItem>
                <SelectItem value="presencial">Presencial</SelectItem>
                <SelectItem value="qualquer">Qualquer</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="workHours">Horas Semanais</Label>
            <Input id="workHours" placeholder="40" value={workHours} onChange={(e) => setWorkHours(e.target.value)} />
          </div>
        </div>
      </div>

      <Separator />

      {/* ── Seção 4: Diversidade ── */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <RiHeartLine size={16} className="text-primary" />
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Diversidade & Inclusão</h3>
        </div>
        <p className="text-xs text-muted-foreground">
          Muitos formulários pedem essas informações. Preencha para que a extensão responda automaticamente.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
            <div>
              <Label className="font-medium">Pessoa com Deficiência (PCD)</Label>
              <p className="text-xs text-muted-foreground mt-0.5">Possui alguma deficiência?</p>
            </div>
            <Switch checked={hasDisability} onCheckedChange={(checked: boolean) => setHasDisability(checked)} />
          </div>

          {hasDisability && (
            <div className="space-y-1.5">
              <Label htmlFor="disabilityType">Tipo de Deficiência</Label>
              <Input
                id="disabilityType"
                placeholder="Ex: Visual, Auditiva, Física..."
                value={disabilityType}
                onChange={(e) => setDisabilityType(e.target.value)}
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label>Gênero</Label>
            <Select value={gender} onValueChange={(val) => val && setGender(val)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="masculino">Masculino</SelectItem>
                <SelectItem value="feminino">Feminino</SelectItem>
                <SelectItem value="nao-binario">Não-binário</SelectItem>
                <SelectItem value="prefiro-nao-informar">Prefiro não informar</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Raça / Etnia</Label>
            <Select value={ethnicity} onValueChange={(val) => val && setEthnicity(val)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="branco">Branco(a)</SelectItem>
                <SelectItem value="pardo">Pardo(a)</SelectItem>
                <SelectItem value="preto">Preto(a)</SelectItem>
                <SelectItem value="amarelo">Amarelo(a)</SelectItem>
                <SelectItem value="indigena">Indígena</SelectItem>
                <SelectItem value="prefiro-nao-informar">Prefiro não informar</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <Separator />

      {/* ── Seção 5: Experiência ── */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <RiBriefcaseLine size={16} className="text-primary" />
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
            Experiência Profissional
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="yearsOfExperience">Anos de Experiência</Label>
            <Input
              id="yearsOfExperience"
              placeholder="3"
              value={yearsOfExperience}
              onChange={(e) => setYearsOfExperience(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Nível de Escolaridade</Label>
            <Select value={educationLevel} onValueChange={(val) => val && setEducationLevel(val)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ensino-medio">Ensino Médio</SelectItem>
                <SelectItem value="tecnico">Técnico</SelectItem>
                <SelectItem value="superior-incompleto">Superior Incompleto</SelectItem>
                <SelectItem value="superior-completo">Superior Completo</SelectItem>
                <SelectItem value="pos-graduacao">Pós-graduação</SelectItem>
                <SelectItem value="mestrado">Mestrado</SelectItem>
                <SelectItem value="doutorado">Doutorado</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="currentCompany">Empresa Atual</Label>
            <Input
              id="currentCompany"
              placeholder="Nome da empresa (ou deixe vazio)"
              value={currentCompany}
              onChange={(e) => setCurrentCompany(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="currentRole">Cargo Atual</Label>
            <Input
              id="currentRole"
              placeholder="Ex: Desenvolvedor Frontend"
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value)}
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* ── Seção 6: Respostas Customizadas ── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RiPuzzleLine size={16} className="text-primary" />
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
              Respostas Personalizadas
            </h3>
          </div>
          <Button variant="outline" size="sm" onClick={adicionarResposta} className="gap-1.5">
            <RiAddLine size={14} />
            Adicionar
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Configure respostas para perguntas específicas. A extensão buscará por palavras-chave na pergunta e preencherá
          automaticamente.
        </p>

        {customAnswers.length === 0 ? (
          <div className="text-center py-6 border-2 border-dashed rounded-lg text-muted-foreground text-sm">
            Nenhuma resposta personalizada. Clique em "Adicionar" para criar.
          </div>
        ) : (
          <div className="space-y-3">
            {customAnswers.map((resposta) => (
              <div
                key={resposta.id}
                className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-lg border bg-muted/10"
              >
                <div className="space-y-1">
                  <Label className="text-xs">Palavra-chave da pergunta</Label>
                  <Input
                    placeholder="Ex: pretensão salarial"
                    value={resposta.pergunta}
                    onChange={(e) => atualizarResposta(resposta.id, "pergunta", e.target.value)}
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1 flex gap-2">
                  <div className="flex-1 space-y-1">
                    <Label className="text-xs">Resposta automática</Label>
                    <Input
                      placeholder="Ex: 8000"
                      value={resposta.resposta}
                      onChange={(e) => atualizarResposta(resposta.id, "resposta", e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                  <button
                    onClick={() => removerResposta(resposta.id)}
                    title="Remover resposta"
                    className="mt-5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <RiDeleteBinLine size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Separator />

      {/* ── Seção 7: Carta de Apresentação ── */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <RiUser3Line size={16} className="text-primary" />
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
            Carta de Apresentação Padrão
          </h3>
        </div>
        <Textarea
          placeholder="Escreva sua carta de apresentação padrão. A extensão usará este texto em campos de 'Sobre você' ou 'Carta de apresentação'..."
          value={defaultCoverLetter}
          onChange={(e) => setDefaultCoverLetter(e.target.value)}
          rows={5}
          className="resize-none"
        />
      </div>

      <Separator />

      {/* ── Seção 8: Configurações de Automação ── */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <RiRobot2Line size={16} className="text-primary" />
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Automação da Extensão</h3>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
            <div>
              <Label className="font-medium">Pular perguntas sem resposta</Label>
              <p className="text-xs text-muted-foreground mt-0.5">
                Se não houver resposta configurada, a extensão pula a pergunta.
              </p>
            </div>
            <Switch
              checked={skipQuestionsWithoutAnswer}
              onCheckedChange={(checked: boolean) => setSkipQuestionsWithoutAnswer(checked)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="autoApplyDelay">Delay entre ações (segundos)</Label>
            <Input
              id="autoApplyDelay"
              type="number"
              min={1}
              max={10}
              value={autoApplyDelay}
              onChange={(e) => setAutoApplyDelay(Number(e.target.value))}
              className="w-32"
            />
            <p className="text-xs text-muted-foreground">
              ⚠️ Delays maiores simulam comportamento humano e reduzem risco de bloqueio.
            </p>
          </div>
        </div>
      </div>

      {/* Botão salvar final */}
      <div className="flex justify-end pt-2">
        <Button onClick={handleSalvar} disabled={isPending} className="gap-2">
          {isPending ? (
            "Salvando..."
          ) : (
            <>
              <RiCheckLine size={16} />
              Salvar Perfil de Candidatura
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
