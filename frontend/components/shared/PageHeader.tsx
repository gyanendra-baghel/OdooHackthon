interface Props {
  title: string;
  subtitle?: string;
  action?: { label: string; onClick: () => void };
}

export default function PageHeader({ title, subtitle, action }: Props) {
  return (
    <div className="page-header">
      <div>
        <h1 className="page-header__title">{title}</h1>
        {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
      </div>
      {action && (
        <button className="page-header__action" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
}
