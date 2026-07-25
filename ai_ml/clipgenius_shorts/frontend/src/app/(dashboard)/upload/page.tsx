'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import UploadZone from './_components/UploadZone';
import UploadProgress from './_components/UploadProgress';
import { api } from '@/lib/api';

type UploadStatus = 'idle' | 'uploading' | 'processing' | 'completed' | 'error';

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<UploadStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [videoId, setVideoId] = useState<number | null>(null);

  const handleFileSelected = useCallback(async (selectedFile: File) => {
    setFile(selectedFile);
    setStatus('uploading');
    setProgress(0);
    setError(null);

    try {
      // Step 1: Initiate multipart upload
      const initResult = await api.post<{
        upload_id: string;
        s3_key: string;
        video_id: number;
      }>('/videos/upload/initiate', {
        title: selectedFile.name,
        content_type: selectedFile.type || 'video/mp4',
      });

      setVideoId(initResult.video_id);

      // Step 2: Upload file in parts (5MB chunks)
      const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB
      const totalParts = Math.ceil(selectedFile.size / CHUNK_SIZE);
      const parts: { ETag: string; PartNumber: number }[] = [];

      for (let partNumber = 1; partNumber <= totalParts; partNumber++) {
        const start = (partNumber - 1) * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, selectedFile.size);
        const chunk = selectedFile.slice(start, end);

        // Get presigned URL for this part
        const presignResult = await api.get<{ presigned_url: string }>(
          `/videos/upload/presign?upload_id=${initResult.upload_id}&s3_key=${encodeURIComponent(initResult.s3_key)}&part_number=${partNumber}`
        );

        // Upload chunk directly to S3
        const uploadResponse = await fetch(presignResult.presigned_url, {
          method: 'PUT',
          body: chunk,
          headers: { 'Content-Type': 'application/octet-stream' },
        });

        const etag = uploadResponse.headers.get('ETag') || `"part-${partNumber}"`;
        parts.push({ ETag: etag, PartNumber: partNumber });

        // Update progress (upload = 0-80%)
        setProgress(Math.round((partNumber / totalParts) * 80));
      }

      // Step 3: Complete upload — triggers processing pipeline
      setStatus('processing');
      setProgress(85);

      await api.post('/videos/upload/complete', {
        video_id: initResult.video_id,
        s3_key: initResult.s3_key,
        upload_id: initResult.upload_id,
        parts,
      });

      setProgress(100);
      setStatus('completed');

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload failed';
      setError(message);
      setStatus('error');
    }
  }, []);

  const handleReset = () => {
    setFile(null);
    setStatus('idle');
    setProgress(0);
    setError(null);
    setVideoId(null);
  };

  if (status === 'idle') {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Upload Video</h2>
          <p className="text-muted-foreground mt-1">
            Upload your long-form video and our AI will generate viral short clips automatically.
          </p>
        </div>
        <UploadZone onFileSelect={handleFileSelected} />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">
          {status === 'completed' ? 'Upload Complete!' : status === 'error' ? 'Upload Failed' : 'Uploading...'}
        </h2>
      </div>

      <UploadProgress
        file={file!}
        progress={progress}
        status={status === 'error' ? 'failed' : status as 'uploading' | 'processing' | 'completed' | 'failed'}
        onCancel={handleReset}
      />

      {error && (
        <div className="p-4 rounded-lg bg-error/10 border border-error/30 text-error text-sm">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        {status === 'completed' && (
          <>
            <button
              onClick={() => router.push('/shorts')}
              className="px-6 py-2.5 rounded-lg bg-primary text-white font-medium hover:bg-primary-dark transition-colors"
            >
              View Shorts
            </button>
            <button
              onClick={handleReset}
              className="px-6 py-2.5 rounded-lg border border-border text-foreground font-medium hover:bg-surface-light transition-colors"
            >
              Upload Another
            </button>
          </>
        )}
        {status === 'error' && (
          <button
            onClick={handleReset}
            className="px-6 py-2.5 rounded-lg bg-primary text-white font-medium hover:bg-primary-dark transition-colors"
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  );
}
