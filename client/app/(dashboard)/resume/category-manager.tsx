"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RiAddLine, RiDeleteBin7Line, RiFolder3Line } from "@remixicon/react";
import { Badge } from "@/components/ui/badge";

export function CategoryManager({
  categories,
  setCategories,
}: {
  categories: string[];
  setCategories: (c: string[]) => void;
}) {
  const [newCategory, setNewCategory] = useState("");

  const handleAdd = () => {
    if (newCategory && !categories.includes(newCategory.trim())) {
      setCategories([...categories, newCategory.trim()]);
      setNewCategory("");
    }
  };

  const handleRemove = (cat: string) => {
    setCategories(categories.filter((c) => c !== cat));
  };

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button variant="outline" className="h-14 rounded-2xl px-6 font-bold gap-2">
            <RiFolder3Line size={20} />
            Categorias
          </Button>
        }
      />
      <DialogContent className="rounded-3xl border-2 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Categorias do Currículo</DialogTitle>
          <DialogDescription className="text-base">
            Organize suas versões de currículo por especialidade.
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-2 py-4">
          <Input
            placeholder="Nova Categoria (ex: Tech Lead)"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="rounded-xl h-11"
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <Button size="icon" onClick={handleAdd} className="h-11 w-11 rounded-xl shrink-0">
            <RiAddLine size={20} />
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          {categories.map((cat) => (
            <Badge
              key={cat}
              variant="secondary"
              className="flex items-center gap-1.5 py-1.5 pl-3 pr-1.5 rounded-xl border font-bold text-sm"
            >
              {cat}
              <button
                onClick={() => handleRemove(cat)}
                className="flex h-6 w-6 items-center justify-center rounded-lg transition-colors hover:bg-destructive hover:text-white"
                aria-label={`Remover ${cat}`}
              >
                <RiDeleteBin7Line size={14} />
              </button>
            </Badge>
          ))}
          {categories.length === 0 && (
            <p className="w-full text-center py-6 text-sm text-muted-foreground italic">Nenhuma categoria criada.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
