import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Download,
  Eye,
  FileCode2,
  FileText,
  FolderUp,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

interface FileEntry {
  name: string;
  size: number;
  updatedAt: string;
  extension: string;
  folder: 'uploads' | 'downloads';
}

interface PreviewState {
  name: string;
  size: number;
  isBinary: boolean;
  truncated: boolean;
  content: string;
}

interface UploadProgress {
  fileName: string;
  loaded: number;
  total: number;
  percent: number;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, index);
  return `${value >= 100 || index === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[index]}`;
}

function formatRelativeTime(isoDate: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(isoDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function getFileIcon(ext: string) {
  if (ext === 'zip' || ext === 'tar' || ext === 'gz') {
    return <Archive className="w-5 h-5 text-blue-600" aria-hidden="true" />;
  }
  if (['ts', 'tsx', 'js', 'jsx', 'py', 'json', 'html', 'css', 'xml', 'sql', 'sh', 'yaml', 'yml'].includes(ext)) {
    return <FileCode2 className="w-5 h-5 text-slate-700" aria-hidden="true" />;
  }
  return <FileText className="w-5 h-5 text-slate-600" aria-hidden="true" />;
}

export default function App() {
  const [uploads, setUploads] = useState<FileEntry[]>([]);
  const [downloads, setDownloads] = useState<FileEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'uploads' | 'downloads'>('uploads');
  const [loadingList, setLoadingList] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [loadingPreview, setLoadingPreview] = useState<boolean>(false);
  const [deletingFile, setDeletingFile] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeXhrRef = useRef<XMLHttpRequest | null>(null);

  const fetchFiles = useCallback(async () => {
    setLoadingList(true);
    try {
      const response = await fetch('/api/files');
      if (!response.ok) {
        throw new Error('Could not load workspace files.');
      }
      const data = await response.json();
      const nextUploads = Array.isArray(data.uploads) ? data.uploads : [];
      const nextDownloads = Array.isArray(data.downloads) ? data.downloads : [];
      setUploads(nextUploads);
      setDownloads(nextDownloads);
      if (nextDownloads.length > 0) {
        setActiveTab((prev) => (prev === 'uploads' && nextUploads.length === 0 ? 'downloads' : prev));
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to reach workspace server.',
      });
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const uploadSingleFile = useCallback((file: File): Promise<FileEntry> => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      activeXhrRef.current = xhr;

      xhr.open('POST', `/api/files/upload?filename=${encodeURIComponent(file.name)}`);
      xhr.setRequestHeader('Content-Type', 'application/octet-stream');

      xhr.upload.onprogress = (event) => {
        const total = event.lengthComputable && event.total > 0 ? event.total : file.size;
        const percent = total > 0 ? Math.min(100, Math.round((event.loaded / total) * 100)) : 0;
        setUploadProgress({
          fileName: file.name,
          loaded: event.loaded,
          total,
          percent,
        });
      };

      xhr.onload = () => {
        activeXhrRef.current = null;
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const parsed = JSON.parse(xhr.responseText);
            resolve(parsed.file as FileEntry);
          } catch {
            reject(new Error('Invalid server response after upload.'));
          }
        } else {
          let message = 'Upload failed.';
          try {
            const parsed = JSON.parse(xhr.responseText);
            if (parsed.error) message = parsed.error;
          } catch {
            // Keep default message
          }
          reject(new Error(message));
        }
      };

      xhr.onerror = () => {
        activeXhrRef.current = null;
        reject(new Error('Network error during upload. Please try again.'));
      };

      xhr.onabort = () => {
        activeXhrRef.current = null;
        reject(new Error('Upload canceled.'));
      };

      setUploadProgress({
        fileName: file.name,
        loaded: 0,
        total: file.size,
        percent: 0,
      });
      xhr.send(file);
    });
  }, []);

  const handleSelectedFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      setStatusMessage(null);

      const files = Array.from(fileList);
      const uploadedNames: string[] = [];

      try {
        for (const file of files) {
          const saved = await uploadSingleFile(file);
          uploadedNames.push(saved.name);
        }

        setUploadProgress(null);
        setActiveTab('uploads');
        await fetchFiles();

        setStatusMessage({
          type: 'success',
          text:
            uploadedNames.length === 1
              ? `Saved "${uploadedNames[0]}" to uploads/. Return to chat and describe the edits you want.`
              : `Saved ${uploadedNames.length} files to uploads/. Return to chat and describe the edits you want.`,
        });
      } catch (err) {
        setUploadProgress(null);
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Upload failed.',
        });
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    },
    [fetchFiles, uploadSingleFile],
  );

  const handleCancelUpload = () => {
    if (activeXhrRef.current) {
      activeXhrRef.current.abort();
    }
  };

  const handlePreview = async (fileName: string) => {
    setLoadingPreview(true);
    setStatusMessage(null);
    try {
      const response = await fetch(`/api/files/${encodeURIComponent(fileName)}/preview`);
      if (!response.ok) {
        throw new Error('Could not open file preview.');
      }
      const data = (await response.json()) as PreviewState;
      setPreview(data);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to preview file.',
      });
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleDelete = async (fileName: string) => {
    setDeletingFile(fileName);
    setStatusMessage(null);
    try {
      const response = await fetch(`/api/files/${encodeURIComponent(fileName)}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Could not remove file.');
      }
      if (preview?.name === fileName) {
        setPreview(null);
      }
      await fetchFiles();
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Delete failed.',
      });
    } finally {
      setDeletingFile(null);
    }
  };

  const openPicker = () => {
    fileInputRef.current?.click();
  };

  const visibleFiles = activeTab === 'uploads' ? uploads : downloads;

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900 flex flex-col">
      {/* Compact Top Bar (3-zone contract, <=56px mobile sticky cap) */}
      <header className="sticky top-0 z-30 h-14 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            File Dock
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('uploads')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'uploads' ? 'text-slate-900' : ''
              }`}
            >
              Uploaded Files
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('downloads')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'downloads' ? 'text-slate-900' : ''
              }`}
            >
              Zip Downloads
            </button>
            <button
              type="button"
              onClick={fetchFiles}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Refresh List
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={openPicker}
              disabled={Boolean(uploadProgress)}
              className="min-h-[40px] px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Upload File
            </button>
          </div>
        </div>
      </header>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={(e) => handleSelectedFiles(e.target.files)}
        className="sr-only"
        aria-label="Choose files to upload to workspace"
      />

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Transfer large files to the workspace
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
            Select a file from your phone or computer to place it directly in the workspace explorer, then return to
            chat for edits and zipped downloads.
          </p>
        </div>

        {/* Latest ZIP download quick access */}
        {downloads.length > 0 && (
          <div className="mb-6 rounded-2xl bg-white border border-blue-200/90 px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                <Archive className="w-5 h-5 text-blue-600" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Ready to download</p>
                <p className="text-sm font-semibold text-slate-900 font-mono truncate">
                  {downloads[0].name}{' '}
                  <span className="font-sans font-normal text-slate-500">
                    ({formatBytes(downloads[0].size)})
                  </span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={`/api/downloads/${encodeURIComponent(downloads[0].name)}`}
                download={downloads[0].name}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download {downloads[0].name}</span>
              </a>
            </div>
          </div>
        )}

        {/* Status feedback banner */}
        {statusMessage && (
          <div
            role="status"
            className={`mb-6 rounded-2xl border px-4 py-3.5 flex items-start justify-between gap-3 text-sm ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                : 'bg-red-50/80 border-red-200 text-red-900'
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              {statusMessage.type === 'success' && (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <p className="leading-relaxed break-words">{statusMessage.text}</p>
            </div>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              aria-label="Dismiss notification"
              className="min-h-[36px] min-w-[36px] -mr-1.5 -mt-1 flex items-center justify-center rounded-lg hover:bg-black/5 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Upload Dropzone & Steps */}
          <section className="lg:col-span-5 space-y-5">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleSelectedFiles(e.dataTransfer.files);
              }}
              className={`rounded-2xl bg-white border transition-colors p-6 sm:p-8 ${
                isDragging ? 'border-blue-500 bg-blue-50/30' : 'border-slate-200/90'
              }`}
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
                  <FolderUp className="w-7 h-7 text-blue-600" aria-hidden="true" />
                </div>

                <h2 className="text-lg font-semibold text-slate-900">Add a file from your device</h2>
                <p className="mt-1.5 text-sm text-slate-600 max-w-xs leading-relaxed">
                  Streams files up to 250 MB directly into the workspace without pasting in chat.
                </p>

                {uploadProgress ? (
                  <div className="w-full mt-6 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-700">
                      <span className="font-medium truncate">{uploadProgress.fileName}</span>
                      <span className="font-mono tabular-nums shrink-0">{uploadProgress.percent}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-[width] duration-150"
                        style={{ width: `${uploadProgress.percent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
                      <span>
                        {formatBytes(uploadProgress.loaded)} / {formatBytes(uploadProgress.total)}
                      </span>
                      <button
                        type="button"
                        onClick={handleCancelUpload}
                        className="font-sans font-medium text-red-600 hover:text-red-700 min-h-[36px] px-2 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={openPicker}
                    className="mt-6 w-full min-h-[48px] px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>Choose File from Device</span>
                  </button>
                )}

                <p className="mt-4 text-xs text-slate-500">
                  Any file format supported · Saved directly to <span className="font-mono text-slate-700">uploads/</span>
                </p>
              </div>
            </div>

            {/* Clean workflow steps */}
            <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6">
              <h3 className="text-sm font-semibold text-slate-900">How it works</h3>
              <ol className="mt-3.5 space-y-3 text-sm text-slate-600">
                <li className="flex gap-3">
                  <span className="font-mono text-xs font-medium text-slate-400 pt-0.5 tabular-nums">01.</span>
                  <span>Tap Choose File from Device and pick your file from your phone or computer.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs font-medium text-slate-400 pt-0.5 tabular-nums">02.</span>
                  <span>Once it appears in Uploaded Files, switch to chat and tell me what edits to make.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs font-medium text-slate-400 pt-0.5 tabular-nums">03.</span>
                  <span>Download each edited, incremented version from the chat zip link or Zip Downloads tab.</span>
                </li>
              </ol>
            </div>
          </section>

          {/* Right Column: File Explorer & Downloads */}
          <section className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/90 overflow-hidden">
            {/* Toolbar */}
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setActiveTab('uploads')}
                  className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'uploads'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Uploaded Files ({uploads.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('downloads')}
                  className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'downloads'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Zip Downloads ({downloads.length})
                </button>
              </div>

              <button
                type="button"
                onClick={fetchFiles}
                disabled={loadingList}
                aria-label="Refresh file list"
                className="min-h-[44px] min-w-[44px] px-3 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${loadingList ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>

            {/* File list */}
            {loadingList && visibleFiles.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">Loading workspace files...</div>
            ) : visibleFiles.length === 0 ? (
              <div className="p-10 sm:p-14 text-center">
                <p className="text-sm font-medium text-slate-900">
                  {activeTab === 'uploads' ? 'No files uploaded yet' : 'No zip downloads yet'}
                </p>
                <p className="mt-1.5 text-sm text-slate-500 max-w-sm mx-auto">
                  {activeTab === 'uploads'
                    ? 'Tap Choose File from Device to upload your file directly into the workspace.'
                    : 'After your file is edited, each numbered zip archive will appear here and in chat.'}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {visibleFiles.map((file) => (
                  <li
                    key={`${file.folder}-${file.name}`}
                    className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                        {getFileIcon(file.extension)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate font-mono">{file.name}</p>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono tabular-nums">{formatBytes(file.size)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatRelativeTime(file.updatedAt)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="uppercase">{file.extension}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {file.folder === 'uploads' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handlePreview(file.name)}
                            disabled={loadingPreview}
                            aria-label={`Preview ${file.name}`}
                            className="min-h-[44px] min-w-[44px] rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(file.name)}
                            disabled={deletingFile === file.name}
                            aria-label={`Delete ${file.name}`}
                            className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <a
                          href={`/api/downloads/${encodeURIComponent(file.name)}`}
                          download={file.name}
                          className="min-h-[44px] px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Download className="w-4 h-4" aria-hidden="true" />
                          <span>Download</span>
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>

      {/* File Preview Sheet / Modal */}
      {preview && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-6"
          onClick={() => setPreview(null)}
        >
          <div
            className="w-full sm:max-w-3xl max-h-[85vh] bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3" />
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-900 font-mono truncate">{preview.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                  {formatBytes(preview.size)}
                  {preview.truncated ? ' · Showing first 32 KB' : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreview(null)}
                aria-label="Close preview"
                className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-5 bg-slate-50">
              {preview.isBinary ? (
                <p className="text-sm text-slate-600">
                  This is a binary file ({formatBytes(preview.size)}). It is safely saved in the workspace and ready for
                  processing.
                </p>
              ) : (
                <pre className="text-xs font-mono text-slate-800 whitespace-pre-wrap break-words leading-relaxed">
                  {preview.content || '(Empty file)'}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
