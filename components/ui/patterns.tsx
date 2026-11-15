import React, { forwardRef, useId } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { Button, Card, Input, type CardProps } from './index';

type Tone = 'default' | 'muted' | 'success' | 'danger' | 'accent';
type Spacing = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export const Stack = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & {
  direction?: 'column' | 'row'; gap?: Spacing; align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between'; wrap?: boolean;
}>(function Stack({ direction = 'column', gap = 'md', align, justify = 'start', wrap = false, className = '', ...props }, ref) {
  return <div ref={ref} className={`ui-stack ui-stack--${direction} ui-gap--${gap} ui-align--${align ?? (direction === 'row' ? 'center' : 'stretch')} ui-justify--${justify}${wrap ? ' ui-stack--wrap' : ''} ${className}`} {...props} />;
});

type GridProps = React.HTMLAttributes<HTMLDivElement> & { columns?: 1 | 2 | 3 | 4; gap?: 'sm' | 'md' | 'lg'; variant?: 'default' | 'calculator' };
export const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid({ columns = 2, gap = 'md', variant = 'default', className = '', ...props }, ref) {
  return <div ref={ref} className={`ui-grid ui-grid--${columns} ui-grid--${variant} ui-gap--${gap} ${className}`} {...props} />;
});

export function StatsGrid({ columns = 3, ...props }: GridProps) {
  return <Grid columns={columns} {...props} />;
}

export function Text({ as: Component = 'p', variant = 'body', tone = 'default', className = '', ...props }: React.HTMLAttributes<HTMLElement> & {
  as?: 'p' | 'span' | 'h2' | 'h3' | 'h4';
  variant?: 'body' | 'small' | 'caption' | 'label' | 'heading' | 'title' | 'value' | 'code'; tone?: Tone;
}) {
  return <Component className={`ui-text ui-text--${variant} ui-text--${tone} ${className}`} {...props} />;
}

export function IconBadge({ children, tone = 'accent', size = 'md', className = '', ...props }: React.HTMLAttributes<HTMLSpanElement> & {
  tone?: Tone; size?: 'sm' | 'md' | 'lg';
}) {
  return <span className={`ui-icon-badge ui-icon-badge--${tone} ui-icon-badge--${size} ${className}`} aria-hidden="true" {...props}>{children}</span>;
}

type HeadingProps = {
  title: React.ReactNode; description?: React.ReactNode; icon?: React.ReactNode; actions?: React.ReactNode;
};

export function SectionHeader({ title, description, icon, actions }: HeadingProps) {
  return <div className="ui-section-header"><div className="ui-section-heading">{icon && <IconBadge>{icon}</IconBadge>}<div><Text as="h2" variant="heading">{title}</Text>{description && <Text variant="small" tone="muted">{description}</Text>}</div></div>{actions && <div className="ui-section-actions">{actions}</div>}</div>;
}

export const Toolbar = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { align?: 'start' | 'between' | 'end'; wrap?: boolean }>(function Toolbar({ align = 'between', wrap = true, className = '', ...props }, ref) {
  return <div ref={ref} className={`ui-toolbar ui-toolbar--${align}${wrap ? ' ui-toolbar--wrap' : ''} ${className}`} {...props} />;
});

export function Panel({ title, description, icon, actions, footer, children, padding = 'md', ...props }: Omit<CardProps, 'title'> & HeadingProps & { footer?: React.ReactNode }) {
  return <Card padding="none" {...props}><div className={`ui-panel-header ui-panel-padding--${padding}`}><SectionHeader title={title} description={description} icon={icon} actions={actions} /></div><div className={`ui-panel-body ui-panel-padding--${padding}`}>{children}</div>{footer && <div className={`ui-panel-footer ui-panel-padding--${padding}`}>{footer}</div>}</Card>;
}

export function EmptyState({ title, description, icon, action }: { title: React.ReactNode; description?: React.ReactNode; icon?: React.ReactNode; action?: React.ReactNode }) {
  return <div className="ui-empty-state">{icon && <IconBadge size="lg" tone="muted">{icon}</IconBadge>}<Text variant="heading">{title}</Text>{description && <Text variant="small" tone="muted">{description}</Text>}{action && <div>{action}</div>}</div>;
}

export function Alert({ title, children, tone = 'info', className = '', ...props }: Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> & {
  title?: React.ReactNode; tone?: 'info' | 'success' | 'warning' | 'danger';
}) {
  return <div className={`ui-alert ui-alert--${tone} ${className}`} role={tone === 'danger' ? 'alert' : 'status'} {...props}>{title && <strong className="ui-alert-title">{title}</strong>}{children && <div>{children}</div>}</div>;
}

export function ActionCard({ title, description, icon, children }: HeadingProps & { children?: React.ReactNode }) {
  return <Card fullHeight><Stack gap="md"><Toolbar>{icon && <IconBadge>{icon}</IconBadge>}<ArrowUpRight aria-hidden="true" className="ui-action-card-arrow" /></Toolbar><Stack gap="xs"><Text as="h3" variant="heading">{title}</Text>{description && <Text variant="small" tone="muted">{description}</Text>}</Stack>{children}</Stack></Card>;
}

export function Toggle({ label, hint, checked, onChange, disabled = false }: {
  label: React.ReactNode; hint?: React.ReactNode; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean;
}) {
  const id = useId();
  return <label htmlFor={id} className={`ui-toggle${disabled ? ' ui-toggle--disabled' : ''}`}><span className="ui-toggle-copy"><Text as="span" variant="label">{label}</Text>{hint && <Text as="span" variant="caption" tone="muted">{hint}</Text>}</span><span className="ui-toggle-control"><Input id={id} type="checkbox" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} disabled={disabled} /><span aria-hidden="true" className="ui-toggle-track" /></span></label>;
}

export function ChoiceCard({ label, description, icon, selected, onClick, disabled = false }: {
  label: React.ReactNode; description?: React.ReactNode; icon?: React.ReactNode; selected: boolean; onClick: () => void; disabled?: boolean;
}) {
  return <Button variant="option" selected={selected} aria-pressed={selected} fullWidth align="between" onClick={onClick} disabled={disabled}><Stack direction="row" gap="sm">{icon && <IconBadge size="sm">{icon}</IconBadge>}<Stack gap="xs" align="start"><Text as="span" variant="label">{label}</Text>{description && <Text as="span" variant="caption" tone="muted">{description}</Text>}</Stack></Stack><span className={`ui-choice-check${selected ? ' ui-choice-check--selected' : ''}`} aria-hidden="true">{selected && <Check />}</span></Button>;
}

type TableProps = React.TableHTMLAttributes<HTMLTableElement> & {
  density?: 'default' | 'compact'; variant?: 'default' | 'editable';
};
export const Table = forwardRef<HTMLTableElement, TableProps>(function Table({ children, density = 'default', variant = 'default', className = '', ...props }, ref) {
  return <div className="ui-table-scroll"><table ref={ref} className={`ui-table ui-table--${density} ui-table--${variant} ${className}`} {...props}>{children}</table></div>;
});
export const DataTable = Table;
export const TableHead = forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(function TableHead(props, ref) { return <thead ref={ref} {...props} />; });
export const TableBody = forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(function TableBody(props, ref) { return <tbody ref={ref} {...props} />; });
export const TableRow = forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement> & { selected?: boolean }>(function TableRow({ selected, ...props }, ref) { return <tr ref={ref} data-selected={selected || undefined} {...props} />; });
export const TableHeader = forwardRef<HTMLTableCellElement, Omit<React.ThHTMLAttributes<HTMLTableCellElement>, 'align'> & { align?: 'start' | 'center' | 'end' }>(function TableHeader({ align = 'start', className = '', scope = 'col', ...props }, ref) { return <th ref={ref} scope={scope} className={`ui-table-align--${align} ${className}`} {...props} />; });
export const TableCell = forwardRef<HTMLTableCellElement, Omit<React.TdHTMLAttributes<HTMLTableCellElement>, 'align'> & { align?: 'start' | 'center' | 'end' }>(function TableCell({ align = 'start', className = '', ...props }, ref) { return <td ref={ref} className={`ui-table-align--${align} ${className}`} {...props} />; });
