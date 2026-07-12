export default function SectionCard({
  title,
  children,
  className = '',
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`section-card ${className}`}>
      {title && <h3 className="section-card__title">{title}</h3>}
      {children}
    </div>
  );
}
