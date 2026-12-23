import ContentScopeSelector from "@/components/shared/ContentScopeSelector";
import type { ScopeFields } from "@/lib/contentScope";
import { toast as scopeToast } from "sonner";
import { useState } from "react";
import { Calendar } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface AddReuniaoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd?: (data: ReuniaoData) => Promise<boolean> | boolean | void;
}

export interface ReuniaoData {
  scope?: ScopeFields | null;
  title: string;
  date: string;
  time: string;
  type: "presencial" | "virtual" | "hibrida";
  location: string;
  description: string;
}

const AddReuniaoModal = ({ open, onOpenChange, onAdd }: AddReuniaoModalProps) => {
  const [publicationScope, setPublicationScope] = useState<ScopeFields | null>(null);
  const [formData, setFormData] = useState<ReuniaoData>({
    title: "",
    date: "",
    time: "",
    type: "hibrida",
    location: "",
    description: "",
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publicationScope) { scopeToast.error("Selecione o alcance completo da publicação."); return; }
    
    if (!formData.title || !formData.date || !formData.time) {
      toast.error("Preencha os campos obrigatórios");
      return;
    }

    setIsSaving(true);
    const ok = await onAdd?.({ ...formData, scope: publicationScope });
    setIsSaving(false);
    if (ok === false) return;
    setFormData({
      title: "",
      date: "",
      time: "",
      type: "hibrida",
      location: "",
      description: "",
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div>
              <DialogTitle>Agendar Reunião</DialogTitle>
              <DialogDescription>
                Agende uma reunião do colegiado
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label htmlFor="title">Título da Reunião *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Ex: Reunião Bimestral do Colegiado"
              />
            </div>
            <div>
              <Label htmlFor="date">Data *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="time">Horário *</Label>
              <Input
                id="time"
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="type">Modalidade</Label>
              <Select
                value={formData.type}
                onValueChange={(value: "presencial" | "virtual" | "hibrida") =>
                  setFormData({ ...formData, type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="presencial">Presencial</SelectItem>
                  <SelectItem value="virtual">Virtual</SelectItem>
                  <SelectItem value="hibrida">Híbrida</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="location">Local / Link</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Endereço ou link da reunião"
              />
            </div>
            <div className="col-span-2">
              <Label htmlFor="description">Pauta</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descreva a pauta da reunião..."
                rows={3}
              />
            </div>
          </div>
          <ContentScopeSelector onChange={setPublicationScope} />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSaving}>{isSaving ? "Salvando..." : "Agendar Reunião"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddReuniaoModal;
