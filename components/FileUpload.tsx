"use client";

import { useMemo, useState } from "react";
import { FileCode2, UploadCloud } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { UploadedSourceFile } from "@/lib/scanner/types";

interface FileUploadProps {
  title: string;
  description: string;
  accept: string;
  onFilesReady: (files: UploadedSourceFile[]) => void;
}

async function readFile(file: File): Promise<UploadedSourceFile> {
  const content = await file.text();
  return {
    name: file.name,
    content
  };
}

export function FileUpload({ title, description, accept, onFilesReady }: FileUploadProps) {
  const [files, setFiles] = useState<UploadedSourceFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const acceptedHint = useMemo(() => accept.split(",").join(", "), [accept]);

  async function handleFileList(selected: FileList | null) {
    if (!selected || selected.length === 0) {
      return;
    }

    const parsed = await Promise.all(Array.from(selected).map((file) => readFile(file)));
    setFiles(parsed);
    onFilesReady(parsed);
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileCode2 className="h-5 w-5 text-sky-300" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <label
          className={`flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center transition ${
            isDragging
              ? "border-sky-400 bg-sky-500/10"
              : "border-slate-700 bg-slate-900/40 hover:border-slate-500"
          }`}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            void handleFileList(event.dataTransfer.files);
          }}
        >
          <UploadCloud className="mb-2 h-8 w-8 text-slate-300" />
          <p className="text-sm text-slate-200">Drag and drop files or click to upload</p>
          <p className="mt-1 text-xs text-slate-500">Accepted: {acceptedHint}</p>
          <input
            type="file"
            className="hidden"
            accept={accept}
            multiple
            onChange={(event) => {
              void handleFileList(event.target.files);
            }}
          />
        </label>

        {files.length > 0 ? (
          <div className="mt-4 space-y-2">
            <div className="text-xs uppercase tracking-wide text-slate-500">Files loaded</div>
            {files.map((file) => (
              <div
                key={file.name}
                className="rounded-md border border-slate-800 bg-slate-900/50 px-3 py-2 text-sm text-slate-200"
              >
                {file.name}
              </div>
            ))}
            <Button
              variant="ghost"
              className="mt-2 w-full"
              onClick={() => {
                setFiles([]);
                onFilesReady([]);
              }}
            >
              Clear files
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
