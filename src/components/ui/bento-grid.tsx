import { cn } from "@/lib/utils";

export const BentoGrid = ({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        "mx-auto grid max-w-6xl grid-cols-1 gap-4 md:auto-rows-[14rem] md:grid-cols-3",
        className,
      )}
    >
      {children}
    </div>
  );
};

export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  icon,
}: {
  className?: string;
  title?: string | React.ReactNode;
  description?: string | React.ReactNode;
  header?: React.ReactNode;
  icon?: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        "group/bento row-span-1 flex flex-col justify-between space-y-4 rounded-xl border border-border bg-card p-6 transition-all duration-300 hover:shadow-lg hover:border-primary/30 hover:-translate-y-1",
        className,
      )}
    >
      {header}
      <div className="transition duration-200 group-hover/bento:translate-x-2">
        {icon && (
          <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3 group-hover/bento:bg-primary/20 transition-colors">
            {icon}
          </div>
        )}
        {title && (
          <div className="mb-2 text-lg font-semibold text-foreground group-hover/bento:text-primary transition-colors">
            {title}
          </div>
        )}
        {description && (
          <div className="text-sm font-normal text-muted-foreground leading-relaxed">
            {description}
          </div>
        )}
      </div>
    </div>
  );
};
