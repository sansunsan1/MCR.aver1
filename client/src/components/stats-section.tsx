import { FileUp, Wand2, Code, Download } from 'lucide-react';

interface StatsSectionProps {
  stats: {
    totalFiles: number;
    processedFiles: number;
    totalCommands: number;
    downloads: number;
  };
}

export default function StatsSection({ stats }: StatsSectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <FileUp className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Archivos Cargados</p>
            <p className="text-2xl font-semibold text-foreground" data-testid="stat-total-files">{stats.totalFiles}</p>
          </div>
        </div>
      </div>
      
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <Wand2 className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Humanizados</p>
            <p className="text-2xl font-semibold text-foreground" data-testid="stat-processed-files">{stats.processedFiles}</p>
          </div>
        </div>
      </div>
      
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
            <Code className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Comandos Totales</p>
            <p className="text-2xl font-semibold text-foreground" data-testid="stat-total-commands">{stats.totalCommands}</p>
          </div>
        </div>
      </div>
      
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Download className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Descargas</p>
            <p className="text-2xl font-semibold text-foreground" data-testid="stat-downloads">{stats.downloads}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
