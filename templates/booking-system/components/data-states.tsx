import type { ReactNode } from "react";
import { AlertCircle, Image as PictureIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface DataStateAction {
  label: string;
  onClick: () => void;
}

export interface DataStatesProps {
  title?: string;
  description?: string;
  action?: DataStateAction;
}

export function LoadingState({
  title = "Loading",
  description
}: DataStatesProps = {}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
      <div className="h-8 w-8 rounded-full border-4 border-border border-t-primary animate-spin" aria-hidden="true" />
      <h2 className="font-display text-lg font-medium">{title}</h2>
      {description && (
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

export function EmptyState({
  title = "Nothing here yet",
  description,
  action
}: DataStatesProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
      <PictureIcon className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
      <h2 className="font-display text-lg font-medium">{title}</h2>
      {description && (
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">{description}</p>
      )}
      {action && (
        <button onClick={action.onClick} className={cn(buttonVariants({ size: "sm" }), "mt-4")}>
          {action.label}
        </button>
      )}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  action
}: DataStatesProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
      <AlertCircle className="h-10 w-10 text-foreground" aria-hidden="true" />
      <h2 className="font-display text-lg font-medium">{title}</h2>
      {description && (
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">{description}</p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          className={cn(buttonVariants({ size: "sm", variant: "outline" }), "mt-4")}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

export function PopulatedState({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
