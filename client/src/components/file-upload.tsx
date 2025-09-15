import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

interface FileUploadProps {
  onFilesUploaded: (files: any[]) => void;
}

export default function FileUpload({ onFilesUploaded }: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (files: File[]) => {
      const formData = new FormData();
      files.forEach(file => formData.append('files', file));
      
      const response = await apiRequest('POST', '/api/files/upload', formData);
      return response.json();
    },
    onSuccess: (data) => {
      onFilesUploaded(data);
      setUploading(false);
      setUploadProgress(0);
      toast({
        title: "Archivos subidos exitosamente",
        description: `${data.length} archivo(s) procesado(s)`,
      });
    },
    onError: (error) => {
      setUploading(false);
      setUploadProgress(0);
      toast({
        title: "Error al subir archivos",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) {
      toast({
        title: "Archivos no válidos",
        description: "Solo se permiten archivos .mcr o .txt",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);

    uploadMutation.mutate(acceptedFiles);
  }, [uploadMutation, toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.mcr', '.txt'],
    },
    multiple: true,
  });

  return (
    <div className="bg-card rounded-lg border border-border p-8">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-semibold text-foreground mb-2">Subir Archivos MCR</h2>
        <p className="text-muted-foreground">Arrastra y suelta tus archivos MCR aquí o haz clic para seleccionar</p>
      </div>
      
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors cursor-pointer ${
          isDragActive 
            ? 'border-primary bg-primary/5' 
            : 'border-border hover:border-primary hover:bg-accent/50'
        }`}
        data-testid="dropzone"
      >
        <input {...getInputProps()} data-testid="input-file" />
        <div className="space-y-4">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
            <i className="fas fa-cloud-upload-alt text-2xl text-muted-foreground"></i>
          </div>
          <div>
            <p className="text-lg font-medium text-foreground">Selecciona archivos MCR</p>
            <p className="text-sm text-muted-foreground mt-1">o arrástralos aquí</p>
          </div>
          <div className="text-xs text-muted-foreground">
            Formatos soportados: .mcr (archivos de texto plano)
          </div>
        </div>
      </div>

      {uploading && (
        <div className="mt-6">
          <div className="bg-muted rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">Procesando archivos...</span>
              <span className="text-sm text-muted-foreground" data-testid="text-upload-progress">{uploadProgress}%</span>
            </div>
            <Progress value={uploadProgress} className="w-full" data-testid="progress-upload" />
          </div>
        </div>
      )}
    </div>
  );
}
