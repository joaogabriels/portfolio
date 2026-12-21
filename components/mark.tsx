export function Mark({ children, className }: Readonly<{ children: React.ReactNode; className?: string }>) {
  return <mark className={className ? `mark ${className}` : "mark"}>{children}</mark>;
}
