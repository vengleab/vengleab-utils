import React, { useState, useEffect, Suspense, lazy } from "react";
import type { ReactJsonViewProps } from "@microlink/react-json-view";
import {
  Settings,
  ChevronDown,
  ChevronRight,
  Clipboard,
  Type,
  Box,
  Indent,
  Maximize2,
  Minimize2,
  MousePointer2,
  Sun,
  Moon
} from "lucide-react";

import { Alert, Button, Card, Field, Grid, Select, Stack, Toolbar } from "../ui";

const ReactJson = lazy(() => import("@microlink/react-json-view"));

const THEMES = [
  "apathy",
  "apathy:inverted",
  "ashes",
  "bespin",
  "brewer",
  "bright:inverted",
  "bright",
  "chalk",
  "codeschool",
  "colors",
  "eighties",
  "embers",
  "flat",
  "google",
  "grayscale",
  "grayscale:inverted",
  "greenscreen",
  "harmonic",
  "hopscotch",
  "isotope",
  "marrakesh",
  "mocha",
  "monokai",
  "ocean",
  "paraiso",
  "pop",
  "railscasts",
  "rjv-default",
  "shapeshifter",
  "shapeshifter:inverted",
  "solarized",
  "summerfruit",
  "summerfruit:inverted",
  "threezerotwofour",
  "tomorrow",
  "tube",
  "twilight"
];

const ICON_STYLE = {
  CIRCLE: "circle",
  SQUARE: "square",
  TRIANGLE: "triangle"
};

const ICON_STYLES = [ICON_STYLE.CIRCLE, ICON_STYLE.SQUARE, ICON_STYLE.TRIANGLE];
const INDENT_WIDTHS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const COLLAPSED_OPTIONS = [
  { value: false, label: "None" },
  { value: true, label: "All" },
  { value: 1, label: "Level 1" },
  { value: 2, label: "Level 2" }
];
const STRING_COLLAPSE_OPTIONS = [
  { value: false, label: "None" },
  { value: 5, label: "5 chars" },
  { value: 10, label: "10 chars" },
  { value: 15, label: "15 chars" },
  { value: 20, label: "20 chars" }
];

type OptionValue = string | number | boolean;
type FieldProps = { label: string; icon?: React.ComponentType<{ size?: number; className?: string }>; value: OptionValue; onChange: (value: OptionValue) => void };
type SelectProps = FieldProps & { options: Array<OptionValue | { value: OptionValue; label: string }>; name?: string };

export default function JSONView({ json }: { json: object }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const [settings, setSettings] = useState({
    theme: "rjv-default",
    iconStyle: ICON_STYLE.CIRCLE,
    onEdit: false,
    onAdd: false,
    onDelete: false,
    enableClipboard: true,
    displayDataTypes: true,
    displayObjectSize: true,
    indentWidth: 2,
    collapsed: false,
    collapseStringsAfter: false,
    showSettings: false,
    isLightMode: true
  });

  const updateSetting = (field: string, value: OptionValue) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const toggleSettings = () => {
    setSettings(prev => ({ ...prev, showSettings: !prev.showSettings }));
  };

  const toggleMode = () => {
    const newLightMode = !settings.isLightMode;
    setSettings(prev => ({
      ...prev,
      isLightMode: newLightMode,
      theme: newLightMode ? "rjv-default" : "monokai"
    }));
  };

  const SelectField = ({ label, value, options, onChange }: SelectProps) => (
    <Field label={label}>
      <Select aria-label={label} value={String(value)} onChange={e => {
        const val = e.target.value;
        if (val === "true") onChange(true);
        else if (val === "false") onChange(false);
        else if (!Number.isNaN(Number(val)) && val !== "" && val !== "null") onChange(Number(val));
        else onChange(val);
      }}>
        {options.map((opt, i) => {
          const isObject = typeof opt === "object" && opt !== null;
          return <option key={i} value={String(isObject ? opt.value : opt)}>{String(isObject ? opt.label : opt)}</option>;
        })}
      </Select>
    </Field>
  );

  const ToggleField = ({ label, icon: Icon, value, onChange }: FieldProps) => (
    <Button variant="option" selected={!!value} aria-pressed={!!value} onClick={() => onChange(!value)}>
      {Icon && <Icon size={16} />}{label}
    </Button>
  );

  return (
    <Stack>
      <Toolbar align="between">
        <Grid columns={2} gap="sm">
          <Field label="Preview theme">
            <Select aria-label="JSON preview theme" value={settings.theme} onChange={e => updateSetting("theme", e.target.value)}>
              {THEMES.map(theme => <option key={theme} value={theme}>{theme}</option>)}
            </Select>
          </Field>
          <Field label="Expand icon style">
            <Select aria-label="JSON expand icon style" value={settings.iconStyle} onChange={e => updateSetting("iconStyle", e.target.value)}>
              {ICON_STYLES.map(style => <option key={style} value={style}>{style}</option>)}
            </Select>
          </Field>
        </Grid>
        <Toolbar>
          <Button variant="secondary" size="icon" onClick={toggleMode} title={settings.isLightMode ? "Switch to Dark Mode" : "Switch to Light Mode"} aria-label={settings.isLightMode ? "Switch to Dark Mode" : "Switch to Light Mode"}>
            {settings.isLightMode ? <Sun size={18} /> : <Moon size={18} />}
          </Button>
          <Button variant="secondary" selected={settings.showSettings} aria-expanded={settings.showSettings} onClick={toggleSettings}>
            <Settings size={16} /> Settings {settings.showSettings ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </Button>
        </Toolbar>
      </Toolbar>
      {settings.showSettings && <Card tone="muted">
        <Stack>
          <Grid columns={3}>
            <SelectField label="Indent Width" icon={Indent} value={settings.indentWidth} options={INDENT_WIDTHS} onChange={val => updateSetting("indentWidth", val)} />
            <SelectField label="Collapsed" icon={Minimize2} value={settings.collapsed} options={COLLAPSED_OPTIONS} onChange={val => updateSetting("collapsed", val)} />
            <SelectField label="Collapse Strings" icon={Maximize2} value={settings.collapseStringsAfter} options={STRING_COLLAPSE_OPTIONS} onChange={val => updateSetting("collapseStringsAfter", val)} />
          </Grid>
          <Grid columns={4} gap="sm">
            <ToggleField label="Data Types" icon={Type} value={settings.displayDataTypes} onChange={val => updateSetting("displayDataTypes", val)} />
            <ToggleField label="Object Size" icon={Box} value={settings.displayObjectSize} onChange={val => updateSetting("displayObjectSize", val)} />
            <ToggleField label="Clipboard" icon={Clipboard} value={settings.enableClipboard} onChange={val => updateSetting("enableClipboard", val)} />
            <ToggleField label="Editable" icon={MousePointer2} value={settings.onEdit} onChange={val => updateSetting("onEdit", val)} />
          </Grid>
        </Stack>
      </Card>}
      <Card tone={settings.isLightMode ? "muted" : "dark"} padding="none">
        {mounted && <Suspense fallback={null}><ReactJson
          name={false}
          src={json}
          theme={settings.theme as ReactJsonViewProps["theme"]}
          iconStyle={settings.iconStyle as ReactJsonViewProps["iconStyle"]}
          indentWidth={settings.indentWidth}
          collapsed={settings.collapsed}
          collapseStringsAfterLength={settings.collapseStringsAfter as ReactJsonViewProps["collapseStringsAfterLength"]}
          displayDataTypes={settings.displayDataTypes}
          displayObjectSize={settings.displayObjectSize}
          enableClipboard={settings.enableClipboard}
          onEdit={settings.onEdit ? () => {} : false}
          onAdd={settings.onAdd ? () => {} : false}
          onDelete={settings.onDelete ? () => {} : false}
          style={{ backgroundColor: "transparent", fontSize: "14px", fontFamily: "var(--font-mono)", padding: "12px", minHeight: "300px" }}
        /></Suspense>}
      </Card>
      {(settings.onEdit || settings.onAdd) && <Alert title="Editing enabled">Use Ctrl/Cmd + click to edit. Press Enter to submit and Esc to cancel.</Alert>}
    </Stack>
  );
}
