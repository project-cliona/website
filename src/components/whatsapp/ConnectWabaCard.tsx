"use client";

import Link from "next/link";
import { BookOpen, ChevronDown, FileText } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScheduleMeetingButton } from "@/components/whatsapp/ScheduleMeetingButton";
import { WHATSAPP_SETUP_GUIDE_PATH } from "@/lib/support";
import { useConnectWaba } from "@/hooks/useConnectWaba";
import { useWaba } from "@/providers/wabaProvider";

interface ConnectWabaCardProps {
  /** "full" is the first-run empty state; "compact" is an inline action. */
  variant?: "full" | "compact";
  title?: string;
  description?: string;
  className?: string;
}

export function ConnectWabaCard({
  variant = "full",
  title = "Connect your WhatsApp Business Account",
  description = "Connect an account to start sending campaigns, managing templates and tracking delivery reports.",
  className,
}: ConnectWabaCardProps) {
  const { setSelectedWabaId } = useWaba();
  const { connect, isConnecting, error } = useConnectWaba({
    onConnected: (wabaId) => setSelectedWabaId(wabaId),
  });

  const button = (
    <Button onClick={() => void connect()} loading={isConnecting}>
      Connect WhatsApp
    </Button>
  );

  if (variant === "compact") {
    return (
      <div className={className}>
        {button}
        {error && <p className="mt-2 text-caption text-destructive">{error}</p>}
      </div>
    );
  }

  return (
    <Card className={`p-6 ${className ?? ""}`}>
      <h3 className="text-h3 mb-2">{title}</h3>
      <p className="text-small text-muted-foreground mb-4">{description}</p>
      {button}
      {error && (
        <div className="mt-3 px-3 py-2 bg-destructive/10 border border-destructive/30 rounded-md text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Help for first-timers: the guide walks through Meta's popup step by step. */}
      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <span className="mr-1 text-small text-muted-foreground">Need help getting set up?</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <BookOpen className="h-4 w-4" />
              Setup guide
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-72">
            <DropdownMenuItem asChild>
              <Link href={WHATSAPP_SETUP_GUIDE_PATH} className="flex items-start gap-3 py-2">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  <span className="block text-sm font-medium text-foreground">Step-by-step document</span>
                  <span className="block text-xs text-muted-foreground">
                    Every screen from this dashboard to a connected number
                  </span>
                </span>
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <ScheduleMeetingButton size="sm" />
      </div>
    </Card>
  );
}
