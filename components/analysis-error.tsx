"use client";

import { AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface AnalysisErrorProps {
  error: string;
  agentType?: string;
  onRetry?: () => void;
}

export function AnalysisError({ error, agentType, onRetry }: AnalysisErrorProps) {
  const isApiKeyError = error.toLowerCase().includes("api key") || error.toLowerCase().includes("api_key");

  return (
    <Card className="border-red-200 bg-red-50">
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <div className="rounded-full bg-red-100 p-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
          </div>
          <div className="flex-1 space-y-2">
            <h3 className="font-semibold text-red-800">
              Analysis {agentType ? `${agentType} Agent` : ""} Failed
            </h3>
            <p className="text-sm text-red-700">{error}</p>
            {isApiKeyError && (
              <p className="text-sm text-red-600 font-medium">
                Check your API key and try again.
              </p>
            )}
            {onRetry && (
              <Button
                variant="destructive"
                size="sm"
                onClick={onRetry}
              >
                Retry Agent
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
