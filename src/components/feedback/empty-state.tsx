import { Panel } from "@/components/shared/panel";

type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <Panel className="px-6 py-10 text-center">
      <h2 className="text-xl font-normal">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
    </Panel>
  );
}
