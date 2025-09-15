import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ChevronUp, Download, Eye, Wand2, FileCode2 } from 'lucide-react';
import { parseMcrContent } from '@/lib/mcr-parser';

interface FileListProps {
  files: any[];
  onFileUpdated: () => void;
}

export default function FileList({ files, onFileUpdated }: FileListProps) {
  const [expandedFiles, setExpandedFiles] = useState<Set<string>>(new Set());
  const [processingFiles, setProcessingFiles] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const humanizeMutation = useMutation({
    mutationFn: async (fileId: string) => {
      const response = await apiRequest('POST', `/api/files/${fileId}/humanize`);
      return response.json();
    },
    onSuccess: (data, fileId) => {
      setProcessingFiles(prev => {
        const newSet = new Set(prev);
        newSet.delete(fileId);
        return newSet;
      });
      onFileUpdated();
      toast({
        title: "Archivo humanizado exitosamente",
        description: `${data.result.variationsApplied} variaciones aplicadas`,
      });
    },
    onError: (error, fileId) => {
      setProcessingFiles(prev => {
        const newSet = new Set(prev);
        newSet.delete(fileId);
        return newSet;
      });
      toast({
        title: "Error al humanizar archivo",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const toggleExpanded = (fileId: string) => {
    setExpandedFiles(prev => {
      const newSet = new Set(prev);
      if (newSet.has(fileId)) {
        newSet.delete(fileId);
      } else {
        newSet.add(fileId);
      }
      return newSet;
    });
  };

  const handleHumanize = (fileId: string) => {
    setProcessingFiles(prev => new Set(prev).add(fileId));
    humanizeMutation.mutate(fileId);
  };

  const handleDownload = async (fileId: string, fileName: string) => {
    try {
      const response = await fetch(`/api/files/${fileId}/download`);
      if (!response.ok) {
        throw new Error('Failed to download file');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = fileName.replace('.mcr', '_humanized.mcr');
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      onFileUpdated(); // Refresh stats
      toast({
        title: "Descarga iniciada",
        description: "El archivo humanizado se está descargando",
      });
    } catch (error) {
      toast({
        title: "Error en la descarga",
        description: "No se pudo descargar el archivo",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'uploaded':
        return <Badge variant="secondary" data-testid={`badge-status-uploaded`}>Cargado</Badge>;
      case 'processing':
        return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200" data-testid={`badge-status-processing`}>Procesando...</Badge>;
      case 'completed':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200" data-testid={`badge-status-completed`}>Completado</Badge>;
      case 'error':
        return <Badge variant="destructive" data-testid={`badge-status-error`}>Error</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="bg-card rounded-lg border border-border overflow-hidden">
      <div className="px-6 py-4 border-b border-border bg-muted/30">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">Archivos Cargados</h3>
          <Button
            onClick={() => {
              files.filter(f => f.status === 'uploaded').forEach(file => {
                handleHumanize(file.id);
              });
            }}
            disabled={files.filter(f => f.status === 'uploaded').length === 0}
            data-testid="button-humanize-all"
          >
            <Wand2 className="w-4 h-4 mr-2" />
            Humanizar Todos
          </Button>
        </div>
      </div>

      <div className="divide-y divide-border">
        {files.map((file) => {
          const isExpanded = expandedFiles.has(file.id);
          const isProcessing = processingFiles.has(file.id) || file.status === 'processing';
          const commands = parseMcrContent(file.content);

          return (
            <div key={file.id} className="p-6" data-testid={`file-item-${file.id}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center">
                    <FileCode2 className="w-5 h-5 text-accent-foreground" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground" data-testid={`text-filename-${file.id}`}>{file.originalName}</h4>
                    <p className="text-sm text-muted-foreground">
                      <span data-testid={`text-filesize-${file.id}`}>{formatFileSize(file.size)}</span> • 
                      <span data-testid={`text-command-count-${file.id}`}> {file.commandCount}</span> comandos • 
                      <span data-testid={`text-delay-count-${file.id}`}> {file.delayCount}</span> delays
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusBadge(file.status)}
                  <Collapsible>
                    <CollapsibleTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleExpanded(file.id)}
                        data-testid={`button-toggle-${file.id}`}
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </Button>
                    </CollapsibleTrigger>
                  </Collapsible>
                </div>
              </div>

              <Collapsible open={isExpanded}>
                <CollapsibleContent>
                  <div className="bg-muted/30 rounded-lg p-4 mb-4">
                    <h5 className="text-sm font-medium text-foreground mb-3">Contenido del archivo:</h5>
                    <div className="bg-card rounded border border-border p-3 max-h-48 overflow-y-auto">
                      <div className="space-y-1 text-sm font-mono">
                        {commands.slice(0, 20).map((command, index) => (
                          <div key={index} className="flex items-center space-x-3" data-testid={`command-${index}`}>
                            <span className="text-muted-foreground w-8 text-xs">{command.line}</span>
                            <Badge 
                              variant="outline" 
                              className={`text-xs px-2 py-0.5 ${
                                command.type === 'KEY' ? 'bg-primary/10 text-primary' :
                                command.type === 'DELAY' ? 'bg-secondary/10 text-secondary' :
                                command.type === 'TEXT' ? 'bg-green-100 text-green-700' :
                                'bg-muted'
                              }`}
                            >
                              {command.type}
                            </Badge>
                            <span className="command-value text-foreground">{command.value}</span>
                          </div>
                        ))}
                        {commands.length > 20 && (
                          <div className="text-xs text-muted-foreground text-center py-2">
                            ... y {commands.length - 20} comandos más
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CollapsibleContent>
              </Collapsible>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Button
                    onClick={() => handleHumanize(file.id)}
                    disabled={file.status !== 'uploaded' || isProcessing}
                    data-testid={`button-humanize-${file.id}`}
                  >
                    <Wand2 className="w-4 h-4 mr-2" />
                    {isProcessing ? 'Procesando...' : 'Humanizar'}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => toggleExpanded(file.id)}
                    data-testid={`button-view-${file.id}`}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Ver Detalles
                  </Button>
                </div>
                
                {file.status === 'completed' && (
                  <Button
                    variant="outline"
                    onClick={() => handleDownload(file.id, file.originalName)}
                    className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
                    data-testid={`button-download-${file.id}`}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Descargar Humanizado
                  </Button>
                )}
              </div>

              {isProcessing && (
                <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="animate-spin w-5 h-5 border-2 border-amber-600 border-t-transparent rounded-full"></div>
                    <div>
                      <p className="text-sm font-medium text-amber-800">Humanizando archivo...</p>
                      <p className="text-xs text-amber-600">Aplicando variaciones sutiles a comandos y delays</p>
                    </div>
                  </div>
                </div>
              )}

              {file.status === 'completed' && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-5 h-5 bg-green-600 rounded-full flex items-center justify-center">
                        <i className="fas fa-check text-white text-xs"></i>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-green-800">Archivo humanizado exitosamente</p>
                        <p className="text-xs text-green-600">
                          <span data-testid={`text-variations-${file.id}`}>{file.variationsApplied}</span> variaciones aplicadas • 
                          <span data-testid={`text-delays-modified-${file.id}`}> {file.delaysModified}</span> delays modificados
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
