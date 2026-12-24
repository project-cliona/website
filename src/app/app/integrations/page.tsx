import { PageHeading } from "@/components/ui/PageHeading";
import { ClaudeConnectorCard } from "@/components/integrations/ClaudeConnectorCard";
import { ConnectedApps } from "@/components/integrations/ConnectedApps";

export default function IntegrationsPage() {
  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Integrations"
        title="Integrations"
        subtitle="Connect Squalto to the AI assistants and tools you already use."
      />
      <ClaudeConnectorCard />
      <ConnectedApps />
    </div>
  );
}
