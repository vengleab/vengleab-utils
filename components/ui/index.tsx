import React, { createContext, forwardRef, useContext, useId } from 'react';
import { Search } from 'lucide-react';

/** Shared controls expose deliberate variants rather than arbitrary visual overrides. */
type NativeControl<T> = Omit<T, 'className' | 'style'> & { className?: never; style?: never };
type Font = 'body' | 'mono';
type Width = 'full' | 'auto' | 'compact';

type FieldAccessibility = Pick<React.AriaAttributes, 'aria-describedby' | 'aria-invalid'>;
const FieldContext = createContext<FieldAccessibility>({});
function useFieldAccessibility(props: FieldAccessibility): FieldAccessibility {
  const field = useContext(FieldContext);
  const descriptions = [...new Set([field['aria-describedby'], props['aria-describedby']].filter(Boolean).flatMap(value => value!.split(/\s+/)))];
  return {
    'aria-describedby': descriptions.join(' ') || undefined,
    'aria-invalid': field['aria-invalid'] || props['aria-invalid'],
  };
}

export function PageHeader({ title, description, children }: { title: React.ReactNode; description?: React.ReactNode; children?: React.ReactNode }) {
  return <header className="ui-page-header"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{children}</header>;
}

export type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  variant?: 'default' | 'accented'; padding?: 'none' | 'sm' | 'md' | 'lg';
  tone?: 'default' | 'muted' | 'accent' | 'dark'; fullHeight?: boolean;
};
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card({ children, className = '', variant = 'default', padding = 'md', tone = 'default', fullHeight = false, ...props }, ref) {
  return <div ref={ref} className={`ui-card ui-card--${variant} ui-card--padding-${padding} ui-card--tone-${tone}${fullHeight ? ' ui-card--full-height' : ''} ${className}`} {...props}>{children}</div>;
});

type ButtonProps = NativeControl<React.ButtonHTMLAttributes<HTMLButtonElement>> & {
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'option' | 'segment' | 'tab' | 'toolbar' | 'toolbarDark' | 'disclosure' | 'listItem' | 'danger' | 'subtle' | 'swatch';
  size?: 'default' | 'sm' | 'xs' | 'icon'; selected?: boolean; fullWidth?: boolean;
  grow?: boolean; align?: 'start' | 'center' | 'between'; direction?: 'row' | 'column';
  icon?: React.ReactNode; color?: string;
};
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ children, variant = 'primary', size = 'default', selected, fullWidth = false, grow = false, align = 'center', direction = 'row', icon, color, type = 'button', ...props }, ref) {
  const styles = `ui-button ui-button--${variant} ui-button--${size} ui-button-align--${align} ui-button-direction--${direction}${fullWidth ? ' ui-button--full-width' : ''}${grow ? ' ui-grow' : ''}`;
  return <button {...props} ref={ref} type={type} data-selected={selected || undefined} className={styles} style={variant === 'swatch' && color ? { '--ui-swatch-color': color } as React.CSSProperties : undefined}>{icon && <span className="ui-button-icon" aria-hidden="true">{icon}</span>}{children}</button>;
});

export const Label = forwardRef<HTMLLabelElement, NativeControl<React.LabelHTMLAttributes<HTMLLabelElement>> & { inline?: boolean }>(function Label({ inline = false, ...props }, ref) {
  return <label {...props} ref={ref} className={`ui-label${inline ? ' ui-label--inline' : ''}`} style={undefined} />;
});

export function Field({ label, children, htmlFor, className = '', help, error }: { label: React.ReactNode; children: React.ReactNode; htmlFor?: string; className?: string; help?: React.ReactNode; error?: React.ReactNode }) {
  const generatedId = useId();
  const directControl = React.isValidElement<{ id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }>(children) && [Input, Textarea, Select, SearchInput].some((component) => children.type === component);
  const child = directControl ? children as React.ReactElement<{ id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }> : undefined;
  const inputId = htmlFor ?? child?.props.id ?? (child ? generatedId : undefined);
  const helpId = help ? `${generatedId}-help` : undefined;
  const errorId = error ? `${generatedId}-error` : undefined;
  const description = [child?.props['aria-describedby'], helpId, errorId].filter(Boolean).join(' ') || undefined;
  const control = child ? React.cloneElement(child, { id: inputId, 'aria-describedby': description, 'aria-invalid': error ? true : child.props['aria-invalid'] }) : children;
  return <div className={`ui-field ${className}`}><Label htmlFor={inputId}>{label}</Label><FieldContext.Provider value={{ 'aria-describedby': [helpId, errorId].filter(Boolean).join(' ') || undefined, 'aria-invalid': error ? true : undefined }}>{control}</FieldContext.Provider>{help && <p id={helpId} className="ui-field-help">{help}</p>}{error && <p id={errorId} className="ui-field-error" role="alert">{error}</p>}</div>;
}

export type InputProps = Omit<NativeControl<React.InputHTMLAttributes<HTMLInputElement>>, 'width'> & { variant?: 'default' | 'cell' | 'cellHeader'; font?: Font; grow?: boolean; width?: Width };
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ type = 'text', variant = 'default', font = 'body', grow = false, width = 'full', ...props }, ref) {
  const field = useFieldAccessibility(props);
  const special = ['checkbox', 'radio', 'range', 'color', 'file'].includes(type);
  return <input {...props} {...field} ref={ref} type={type} className={`${special ? `ui-control ui-control--${type}` : `ui-input ui-input--${variant}`} ui-font--${font} ui-width--${width}${grow ? ' ui-grow' : ''}`} style={undefined} />;
});

export const SearchInput = forwardRef<HTMLInputElement, InputProps>(function SearchInput(props, ref) {
  return <span className="ui-search"><Search aria-hidden="true" /><Input ref={ref} type="search" {...props} /></span>;
});

export const InputGroup = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function InputGroup({ className = '', ...props }, ref) {
  return <div ref={ref} className={`ui-input-group ${className}`} {...props} />;
});

export const SegmentGroup = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function SegmentGroup({ className = '', ...props }, ref) {
  return <div ref={ref} className={`ui-segment-group ${className}`} {...props} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, NativeControl<React.TextareaHTMLAttributes<HTMLTextAreaElement>> & { font?: Font; size?: 'sm' | 'md' | 'lg' | 'editor'; resize?: 'none' | 'vertical' | 'both'; grow?: boolean }>(function Textarea({ font = 'body', size = 'md', resize = 'vertical', grow = false, ...props }, ref) {
  const field = useFieldAccessibility(props);
  return <textarea {...props} {...field} ref={ref} className={`ui-input ui-textarea ui-textarea--${size} ui-resize--${resize} ui-font--${font}${grow ? ' ui-grow' : ''}`} style={undefined} />;
});

export const Select = forwardRef<HTMLSelectElement, NativeControl<React.SelectHTMLAttributes<HTMLSelectElement>> & { width?: Width; font?: Font; grow?: boolean }>(function Select({ children, width = 'full', font = 'body', grow = false, ...props }, ref) {
  const field = useFieldAccessibility(props);
  return <select {...props} {...field} ref={ref} className={`ui-input ui-select ui-width--${width} ui-font--${font}${grow ? ' ui-grow' : ''}`} style={undefined}>{children}</select>;
});

export function Badge({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <span className={`ui-badge ${className}`}>{children}</span>;
}

export function MetricCard({ icon, label, value, description, className = '', featured = false, wide = false }: { icon?: React.ReactNode; label: React.ReactNode; value?: React.ReactNode; description?: React.ReactNode; className?: string; featured?: boolean; wide?: boolean }) {
  return <div className={`ui-metric ${featured ? 'ui-metric--featured' : ''}${wide ? ' ui-metric--wide' : ''} ${className}`}>{icon && <div className="ui-metric-icon">{icon}</div>}<div><p>{label}</p>{value !== undefined && <strong>{value}</strong>}{description && <p className="ui-metric-description">{description}</p>}</div></div>;
}

export { ActionCard, Alert, ChoiceCard, DataTable, EmptyState, Grid, IconBadge, Panel, SectionHeader, Stack, StatsGrid, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Text, Toggle, Toolbar } from './patterns';
