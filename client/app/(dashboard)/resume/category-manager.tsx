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
          <Button variant="outline" className="gap-2">
            <RiFolder3Line size={16} />
            Categorias
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Categorias do Currículo</DialogTitle>
          <DialogDescription>Organize suas versões de currículo por especialidade.</DialogDescription>
        </DialogHeader>

        <div className="flex gap-2 py-4">
          <Input
            placeholder="Nova Categoria (ex: Tech Lead)"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <Button size="icon" onClick={handleAdd} className="shrink-0">
            <RiAddLine size={18} />
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          {categories.map((cat) => (
            <Badge key={cat} variant="secondary" className="flex items-center gap-1.5 py-1 pr-1">
              {cat}
              <button
                onClick={() => handleRemove(cat)}
                className="flex h-5 w-5 items-center justify-center rounded-full transition-colors hover:bg-destructive hover:text-white ml-1"
                aria-label={`Remover ${cat}`}
              >
                <RiDeleteBin7Line size={12} />
              </button>
            </Badge>
          ))}
          {categories.length === 0 && (
            <p className="w-full text-center py-6 text-sm text-muted-foreground">Nenhuma categoria criada.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
