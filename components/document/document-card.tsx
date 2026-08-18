// components/document-card.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Brain,
  Trash2,
  Download,
  Loader2,
  Calendar,
  User,
  Tag,
  File,
  Sparkles,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Document, AnalysisType } from "@/types";
import { analysisTypes } from "@/app/data/data";
import { DocumentChatDialog } from "@/components/document/document-chat-dialog";

interface DocumentCardProps {
  document: Document;
  isAnalyzing: boolean;
  selectedAnalysisType: AnalysisType;
  onAnalysisTypeChange: (type: AnalysisType) => void;
  onAnalyze: (documentId: string) => void;
  onDelete: (documentId: string) => void;
  onToggleSummary: (documentId: string) => void;
  expandedSummaries: Set<string>;
  formatFileSize: (bytes?: number) => string;
}

export function DocumentCard({
  document: doc,
  isAnalyzing,
  selectedAnalysisType,
  onAnalysisTypeChange,
  onAnalyze,
  onDelete,
  onToggleSummary,
  expandedSummaries,
  formatFileSize,
}: DocumentCardProps) {
  const isExpanded = expandedSummaries.has(doc.id);

  // Get analysis type icon
  const getAnalysisIcon = (type: AnalysisType) => {
    const analysisType = analysisTypes.find((t) => t.value === type);
    const Icon = analysisType?.icon || Sparkles;
    return <Icon className="h-4 w-4 shrink-0" />;
  };

  return (
    <div className="border rounded-lg p-4 sm:p-6 hover:shadow-lg transition-all">
      {/* Outer Layout: Stack on Mobile, Row on Desktop */}
      <div className="flex flex-col lg:flex-row gap-6 items-start justify-between">
        {/* Left Column: Document Info & AI Analysis */}
        <div className="flex flex-col sm:flex-row items-start gap-4 w-full lg:flex-1">
          {/* Document Icon Badge */}
          <div className="p-3 rounded-lg bg-blue-100 shrink-0 hidden sm:block">
            <FileText className="h-6 w-6 text-blue-600" />
          </div>

          <div className="w-full flex-1 min-w-0">
            {/* Header: Title, Mobile Icon, Meta Data, Sentiment */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-blue-100 shrink-0 sm:hidden">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-base sm:text-lg truncate">
                    {doc.name}
                  </h3>
                </div>

                {/* Metadata badges/labels */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-gray-500">
                  <span className="flex items-center gap-1 shrink-0">
                    <User className="h-3.5 w-3.5" />
                    <span className="truncate max-w-[120px] sm:max-w-none">
                      {doc.user.name || doc.user.email}
                    </span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </span>
                  {doc.fileSize && (
                    <span className="flex items-center gap-1 shrink-0">
                      <File className="h-3.5 w-3.5" />
                      {formatFileSize(doc.fileSize)}
                    </span>
                  )}
                </div>
              </div>

              {doc.sentiment && (
                <div className="self-start sm:self-auto">
                  <Badge variant="secondary" className="capitalize">
                    {doc.sentiment}
                  </Badge>
                </div>
              )}
            </div>

            {/* AI Analysis Section */}
            {doc.aiSummary && (
              <div className="mt-4 p-3.5 sm:p-4 bg-linear-to-r from-gray-50 to-blue-50 rounded-lg border w-full">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Brain className="h-5 w-5 text-green-600 shrink-0" />
                    <span className="font-medium text-sm sm:text-base">
                      AI Analysis
                    </span>
                    <Badge variant="outline" className="text-xs">
                      Gemini AI
                    </Badge>
                  </div>
                  {doc.aiSummary.length > 200 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onToggleSummary(doc.id)}
                      className="h-8 text-xs sm:text-sm px-2"
                    >
                      {isExpanded ? "Show less" : "Read more"}
                    </Button>
                  )}
                </div>

                {/* Summary Content */}
                <div className="text-gray-700 text-sm">
                  <div className="prose prose-sm max-w-none">
                    <ReactMarkdown>
                      {isExpanded
                        ? doc.aiSummary
                        : doc.aiSummary.length > 200
                          ? `${doc.aiSummary.substring(0, 200)}...`
                          : doc.aiSummary}
                    </ReactMarkdown>
                  </div>
                </div>

                {/* Keywords */}
                {doc.aiKeywords.length > 0 && (
                  <div className="mt-4 pt-3 border-t">
                    <div className="flex items-center gap-2 mb-2">
                      <Tag className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                      <span className="text-xs sm:text-sm font-medium">
                        Key Topics
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                      {doc.aiKeywords.slice(0, 8).map((keyword, idx) => (
                        <Badge
                          key={idx}
                          variant="secondary"
                          className="px-2.5 py-0.5 text-xs"
                        >
                          {keyword}
                        </Badge>
                      ))}
                      {doc.aiKeywords.length > 8 && (
                        <Badge
                          variant="outline"
                          className="px-2.5 py-0.5 text-xs"
                        >
                          +{doc.aiKeywords.length - 8} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Action Controls */}
        <div className="w-full lg:w-56 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 flex flex-col gap-3">
          {/* Chat with Document Dialog Button */}
          <div className="w-full [&>button]:w-full">
            <DocumentChatDialog document={doc as any} />
          </div>

          {/* Download Button */}
          {doc.fileUrl && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(doc.fileUrl, "_blank")}
              title="Download"
              className="w-full justify-center lg:justify-start"
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          )}

          {/* Analysis Action Group */}
          <div className="space-y-2 w-full">
            <div className="text-xs text-gray-500 font-medium">
              {doc.aiSummary ? "Re-analyze with:" : "Analyze with:"}
            </div>

            <Select
              value={selectedAnalysisType}
              onValueChange={(value: AnalysisType) =>
                onAnalysisTypeChange(value)
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue>
                  <div className="flex items-center gap-2 truncate">
                    {getAnalysisIcon(selectedAnalysisType)}
                    <span className="truncate">
                      {
                        analysisTypes.find(
                          (type) => type.value === selectedAnalysisType,
                        )?.label
                      }
                    </span>
                  </div>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {analysisTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex items-center gap-2">
                      <type.icon className="h-4 w-4 shrink-0" />
                      <span>{type.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              variant={doc.aiSummary ? "outline" : "default"}
              size="sm"
              onClick={() => onAnalyze(doc.id)}
              disabled={isAnalyzing}
              className="w-full justify-center lg:justify-start"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin shrink-0" />
                  {doc.aiSummary ? "Re-analyzing..." : "Analyzing..."}
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4 mr-2 shrink-0" />
                  {doc.aiSummary ? "Re-analyze" : "Analyze"}
                </>
              )}
            </Button>
          </div>

          {/* Delete Action */}
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 justify-center lg:justify-start"
            onClick={() => onDelete(doc.id)}
          >
            <Trash2 className="h-4 w-4 mr-2 shrink-0" />
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}
