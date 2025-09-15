import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import FileUpload from "@/components/file-upload";
import FileList from "@/components/file-list";
import StatsSection from "@/components/stats-section";

interface Stats {
  totalFiles: number;
  processedFiles: number;
  totalCommands: number;
  downloads: number;
}

interface FileData {
  id: string;
  originalName: string;
  content: string;
  humanizedContent?: string;
  size: number;
  commandCount: number;
  delayCount: number;
  status: string;
  variationsApplied: number;
  delaysModified: number;
  uploadedAt: Date;
  processedAt?: Date;
}

export default function Home() {
  const [uploadedFiles, setUploadedFiles] = useState<FileData[]>([]);

  const { data: stats, refetch: refetchStats } = useQuery<Stats>({
    queryKey: ['/api/stats'],
    refetchInterval: 5000, // Refetch every 5 seconds
  });

  const { data: files, refetch: refetchFiles } = useQuery<FileData[]>({
    queryKey: ['/api/files'],
    refetchInterval: 2000, // Refetch every 2 seconds
  });

  const handleFilesUploaded = (newFiles: FileData[]) => {
    setUploadedFiles(prev => [...prev, ...newFiles]);
    refetchFiles();
    refetchStats();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-code text-primary-foreground text-sm"></i>
              </div>
              <div>
                <h1 className="text-lg font-semibold text-foreground">MCR Humanizer</h1>
                <p className="text-xs text-muted-foreground">Herramienta de humanización de archivos MCR</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-muted-foreground">
                <i className="fas fa-file-alt mr-1"></i>
                <span data-testid="text-files-processed">{stats?.totalFiles || 0}</span> archivos procesados
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upload Section */}
        <section className="mb-8">
          <FileUpload onFilesUploaded={handleFilesUploaded} />
        </section>

        {/* Files List */}
        {files && files.length > 0 && (
          <section className="mb-8">
            <FileList 
              files={files} 
              onFileUpdated={() => {
                refetchFiles();
                refetchStats();
              }}
            />
          </section>
        )}

        {/* Stats Section */}
        {stats && (
          <section className="mb-8">
            <StatsSection stats={stats} />
          </section>
        )}

        {/* Help Section */}
        <section className="mt-12">
          <div className="bg-card rounded-lg border border-border p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              <i className="fas fa-question-circle mr-2"></i>
              ¿Cómo funciona la humanización?
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-muted-foreground">
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className="fas fa-clock text-primary text-xs"></i>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Variación de Delays</p>
                    <p>Los tiempos de espera se modifican ligeramente (+/- 10-50ms) para simular timing humano natural.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className="fas fa-keyboard text-primary text-xs"></i>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Simulación de Errores</p>
                    <p>Se añaden ocasionalmente pequeños errores de tipeo seguidos de correcciones.</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className="fas fa-random text-primary text-xs"></i>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Orden Sutil</p>
                    <p>Algunos comandos compatibles pueden reordenarse ligeramente manteniendo la funcionalidad.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className="fas fa-shield-alt text-primary text-xs"></i>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Preservación</p>
                    <p>La funcionalidad original se mantiene intacta, solo se humaniza la ejecución.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              MCR Humanizer Tool - Herramienta de humanización de archivos MCR
            </div>
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <span>v1.0.0</span>
              <a href="#" className="hover:text-foreground transition-colors">Documentación</a>
              <a href="#" className="hover:text-foreground transition-colors">Soporte</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
