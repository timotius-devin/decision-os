import Link from "next/link";
import { DecisionForm } from "@/components/decision-form";
import { SimpleChat } from "@/components/simple-chat";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, MessageSquare, ClipboardList } from "lucide-react";

export default function NewDecisionPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <Link href="/dashboard">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Dashboard
        </Button>
      </Link>

      <Tabs defaultValue="simple">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">New Decision</h1>
          <TabsList>
            <TabsTrigger value="simple">
              <MessageSquare className="h-4 w-4 mr-2" />
              Simple
            </TabsTrigger>
            <TabsTrigger value="advanced">
              <ClipboardList className="h-4 w-4 mr-2" />
              Advanced
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="simple">
          <SimpleChat />
        </TabsContent>

        <TabsContent value="advanced">
          <DecisionForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}
