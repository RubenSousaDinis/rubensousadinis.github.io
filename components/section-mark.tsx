/** Man-page section: a mono heading in the left gutter, body to the right. */
export function Section({
  id,
  label,
  className,
  children,
}: {
  id?: string;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={className ? `sect ${className}` : "sect"}>
      <h2 className="sect-head">{label}</h2>
      {children}
    </section>
  );
}
