import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Search,
  Filter,
  FileText,
  Calendar,
  Tag,
  Edit,
  Trash2
} from "lucide-react";
import { JournalEntry, LifeArea, ProgressEntry } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Terminal() {
  const [newEntry, setNewEntry] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTag, setFilterTag] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const queryClient = useQueryClient();

  const { data: journalEntries, isLoading: entriesLoading } = useQuery<JournalEntry[]>({
    queryKey: ["/api/journal"],
  });

  const { data: progressEntries } = useQuery<ProgressEntry[]>({
    queryKey: ["/api/progress"],
  });

  const { data: lifeAreas } = useQuery<LifeArea[]>({
    queryKey: ["/api/life-areas"],
  });

  const createEntryMutation = useMutation({
    mutationFn: async (entryData: { content: string; tags?: string[] }) => {
      const res = await apiRequest("POST", "/api/journal", {
        content: entryData.content,
        tags: entryData.tags,
        isPrivate: false,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal"] });
      setNewEntry("");
      setSelectedTags([]);
      setIsCreating(false);
    },
  });

  const handleCreateEntry = () => {
    if (newEntry.trim()) {
      createEntryMutation.mutate({
        content: newEntry.trim(),
        tags: selectedTags.length > 0 ? selectedTags : undefined,
      });
    }
  };

  const toggleTag = (tagName: string) => {
    setSelectedTags(prev => 
      prev.includes(tagName) 
        ? prev.filter(t => t !== tagName)
        : [...prev, tagName]
    );
  };

  // Combine and sort all entries chronologically
  const allEntries = [
    ...(journalEntries || []).map(entry => ({
      ...entry,
      type: 'journal' as const,
    })),
    ...(progressEntries || []).map(entry => ({
      ...entry,
      type: 'progress' as const,
      content: entry.description || entry.title || 'Progresso registrado',
    })),
  ].sort((a, b) => {
    const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return dateB - dateA;
  });

  // Filter entries
  const filteredEntries = allEntries.filter(entry => {
    if (searchTerm && !entry.content.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    if (filterTag && entry.type === 'journal' && 'tags' in entry) {
      return entry.tags?.includes(filterTag);
    }
    return true;
  });

  if (entriesLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"
          />
          <div className="text-gray-600 dark:text-gray-400">Carregando registros...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Registro Pessoal
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Suas reflexões e marcos importantes
          </p>
        </motion.div>

        {/* Controls */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Buscar registros..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-80"
                data-testid="input-search"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <div className="flex space-x-1">
                <Button
                  variant={filterTag === null ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setFilterTag(null)}
                >
                  Todos
                </Button>
                {lifeAreas?.slice(0, 3).map((area) => (
                  <Button
                    key={area.id}
                    variant={filterTag === area.name ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setFilterTag(filterTag === area.name ? null : area.name)}
                    data-testid={`filter-${area.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {area.name}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <Button
            onClick={() => setIsCreating(!isCreating)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
            data-testid="button-new-entry"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nova Entrada
          </Button>
        </div>

        {/* New Entry Form */}
        <AnimatePresence>
          {isCreating && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8"
            >
              <Card className="shadow-soft">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Edit className="h-5 w-5 mr-2 text-blue-600" />
                    Nova Entrada
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea
                    placeholder="Escreva sobre seus pensamentos, conquistas ou reflexões..."
                    value={newEntry}
                    onChange={(e) => setNewEntry(e.target.value)}
                    className="min-h-[120px] resize-none"
                    data-testid="input-new-entry"
                  />
                  
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                      Tags:
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {lifeAreas?.map((area) => (
                        <Button
                          key={area.id}
                          variant={selectedTags.includes(area.name) ? "default" : "outline"}
                          size="sm"
                          onClick={() => toggleTag(area.name)}
                          className="text-xs"
                          data-testid={`tag-${area.name.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          <Tag className="h-3 w-3 mr-1" />
                          {area.name}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-end space-x-3 pt-4 border-t">
                    <Button 
                      variant="ghost"
                      onClick={() => setIsCreating(false)}
                      data-testid="button-cancel-entry"
                    >
                      Cancelar
                    </Button>
                    <Button 
                      onClick={handleCreateEntry}
                      disabled={!newEntry.trim() || createEntryMutation.isPending}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                      data-testid="button-save-entry"
                    >
                      {createEntryMutation.isPending ? "Salvando..." : "Salvar"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Entries List */}
        <div className="space-y-6">
          {filteredEntries.length === 0 ? (
            <Card className="shadow-soft">
              <CardContent className="p-12 text-center">
                <FileText className="h-16 w-16 text-gray-400 mx-auto mb-6" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                  Nenhum registro encontrado
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed max-w-md mx-auto">
                  {searchTerm || filterTag 
                    ? "Tente ajustar seus filtros de busca." 
                    : "Comece criando sua primeira entrada para documentar sua jornada."
                  }
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredEntries.map((entry, index) => (
              <motion.div
                key={`${entry.type}-${entry.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                data-testid={`entry-${entry.id}`}
              >
                <Card className="shadow-soft hover:shadow-medium transition-shadow duration-200">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${
                          entry.type === 'journal' 
                            ? 'bg-blue-100 dark:bg-blue-900/30' 
                            : 'bg-green-100 dark:bg-green-900/30'
                        }`}>
                          {entry.type === 'journal' ? (
                            <FileText className={`h-5 w-5 ${
                              entry.type === 'journal' 
                                ? 'text-blue-600 dark:text-blue-400' 
                                : 'text-green-600 dark:text-green-400'
                            }`} />
                          ) : (
                            <Calendar className="h-5 w-5 text-green-600 dark:text-green-400" />
                          )}
                        </div>
                        <div>
                          <Badge variant={entry.type === 'journal' ? 'default' : 'secondary'} className="text-xs">
                            {entry.type === 'journal' ? 'Reflexão' : 'Marco'}
                          </Badge>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {entry.createdAt ? format(new Date(entry.createdAt), "PPP 'às' HH:mm", { locale: ptBR }) : 'Data não disponível'}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="prose prose-gray dark:prose-invert max-w-none">
                      <p className="text-gray-900 dark:text-gray-100 leading-relaxed">
                        {entry.content}
                      </p>
                    </div>
                    
                    {'tags' in entry && entry.tags && entry.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                        {entry.tags.map((tag, tagIndex) => (
                          <Badge 
                            key={tagIndex} 
                            variant="outline" 
                            className="text-xs"
                          >
                            <Tag className="h-3 w-3 mr-1" />
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>

        {/* Stats Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center"
        >
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {filteredEntries.length} registro{filteredEntries.length !== 1 ? 's' : ''} encontrado{filteredEntries.length !== 1 ? 's' : ''}
            {searchTerm && ` para "${searchTerm}"`}
            {filterTag && ` em ${filterTag}`}
          </p>
        </motion.div>
      </main>
    </div>
  );
}