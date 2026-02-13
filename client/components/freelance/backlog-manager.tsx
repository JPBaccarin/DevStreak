"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { RiAddLine, RiCheckLine, RiDeleteBin7Line, RiEdit2Line, RiCloseLine } from "@remixicon/react";
import { updateFreelanceProjectAction } from "@/lib/actions/freelance";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

/**
 * Interface para um item individual do backlog.
 */
interface BacklogItem {
  id: string;
  text: string;
  completed: boolean;
}

/**
 * Interface para as propriedades do Gerenciador de Backlog.
 */
interface BacklogManagerProps {
  projectId: string;
  userId: string;
  initialBacklog: string | null;
}

/**
 * Componente para gerenciar a lista de tarefas (Backlog) de um projeto freelance.
 * Suporta operações de CRUD armazenando os dados como JSON no banco de dados.
 */
export function BacklogManager({ projectId, userId, initialBacklog }: BacklogManagerProps) {
  /**
   * Tenta analisar o backlog inicial.
   * Caso o dado antigo não seja JSON, converte para o novo formato.
   */
  const parseBacklog = (raw: string | null): BacklogItem[] => {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      // Compatibilidade: se for texto puro, vira a primeira tarefa
      return [{ id: crypto.randomUUID(), text: raw, completed: false }];
    }
  };

  const [items, setItems] = useState<BacklogItem[]>(parseBacklog(initialBacklog));
  const [newItemText, setNewItemText] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  /**
   * Sincroniza o estado local com o banco de dados.
   */
  const saveToDb = async (newItems: BacklogItem[]) => {
    setLoading(true);
    try {
      await updateFreelanceProjectAction(projectId, userId, {
        dailyBacklog: JSON.stringify(newItems),
      });
      setItems(newItems);
    } catch (error) {
      toast.error("Erro ao salvar alterações no backlog.");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Adiciona uma nova tarefa à lista.
   */
  const addItem = () => {
    if (!newItemText.trim()) return;
    const newItem: BacklogItem = {
      id: crypto.randomUUID(),
      text: newItemText.trim(),
      completed: false,
    };
    const updated = [...items, newItem];
    saveToDb(updated);
    setNewItemText("");
  };

  /**
   * Alterna o estado de conclusão de uma tarefa.
   */
  const toggleComplete = (id: string) => {
    const updated = items.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item));
    saveToDb(updated);
  };

  /**
   * Remove uma tarefa permanentemente.
   */
  const deleteItem = (id: string) => {
    const updated = items.filter((item) => item.id !== id);
    saveToDb(updated);
  };

  /**
   * Inicia o modo de edição de uma tarefa.
   */
  const startEdit = (item: BacklogItem) => {
    setEditingId(item.id);
    setEditText(item.text);
  };

  /**
   * Salva o texto editado de uma tarefa.
   */
  const saveEdit = () => {
    if (!editingId || !editText.trim()) return;
    const updated = items.map((item) => (item.id === editingId ? { ...item, text: editText.trim() } : item));
    saveToDb(updated);
    setEditingId(null);
  };

  return (
    <div className="space-y-4 p-4 bg-muted/10 rounded-lg border border-border/50 animate-in fade-in slide-in-from-top-2 duration-300">
      {/* Cabeçalho do Backlog */}
      <div className="flex items-center justify-between gap-2 border-b border-border/50 pb-2">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Gerenciador de Backlog</h4>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-sm">
            {items.filter((i) => i.completed).length} / {items.length} conluídas
          </span>
        </div>
      </div>

      {/* Input para nova tarefa */}
      <div className="flex gap-2">
        <Input
          placeholder="O que precisa ser feito?"
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          className="bg-background/50 border-border/50 h-9 text-xs"
          onKeyDown={(e) => e.key === "Enter" && addItem()}
        />
        <Button size="icon" onClick={addItem} disabled={loading || !newItemText.trim()} className="shrink-0 h-9 w-9">
          <RiAddLine size={18} />
        </Button>
      </div>

      {/* Lista de Cards de Tarefas */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card
            key={item.id}
            className={cn(
              "p-3 flex flex-col justify-between gap-3 transition-all border-none ring-1 ring-border/50 shadow-sm hover:ring-primary/30",
              item.completed ? "bg-muted/40 opacity-70" : "bg-card",
            )}
          >
            {editingId === item.id ? (
              <div className="space-y-2">
                <Input
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="h-8 text-[11px] bg-background border-primary/30 focus-visible:ring-primary/20"
                  autoFocus
                  onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                />
                <div className="flex justify-end gap-1">
                  <Button size="icon-xs" variant="ghost" onClick={() => setEditingId(null)} className="h-6 w-6">
                    <RiCloseLine size={14} />
                  </Button>
                  <Button size="icon-xs" onClick={saveEdit} className="h-6 w-6">
                    <RiCheckLine size={14} />
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <p
                  className={cn(
                    "text-xs font-semibold leading-relaxed",
                    item.completed && "line-through text-muted-foreground",
                  )}
                >
                  {item.text}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-border/20">
                  <div className="flex gap-1">
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() => toggleComplete(item.id)}
                      className={cn(
                        "h-6 w-6 rounded-md transition-all",
                        item.completed
                          ? "text-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20"
                          : "text-muted-foreground hover:bg-muted",
                      )}
                      title={item.completed ? "Marcar como pendente" : "Concluir tarefa"}
                    >
                      <RiCheckLine size={14} />
                    </Button>
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() => startEdit(item)}
                      className="h-6 w-6 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/5"
                      title="Editar tarefa"
                    >
                      <RiEdit2Line size={14} />
                    </Button>
                  </div>
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    onClick={() => deleteItem(item.id)}
                    className="h-6 w-6 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/5"
                    title="Excluir tarefa"
                  >
                    <RiDeleteBin7Line size={14} />
                  </Button>
                </div>
              </>
            )}
          </Card>
        ))}

        {items.length === 0 && (
          <div className="col-span-full py-6 text-center border-2 border-dashed border-border/30 rounded-lg">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              O backlog está vazio
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
