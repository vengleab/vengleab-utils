import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import { PageHeader, Card, Textarea, Button, Stack, Toolbar, Label, SectionHeader, Alert, EmptyState, Text } from "../components/ui";
import PageContext from "../contexts/page";
import { PAGE } from "../constants/PageURL";
import JsonViewer from "../components/JsonViewer";
import JSONBeautifierStorage from "../utils/storage/JSON";

export default function JSONBeautifier() {
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => { setText(JSONBeautifierStorage.get("JSONText") || ""); }, []);
  function update(value: string) { setText(value); JSONBeautifierStorage.set("JSONText", value); setNotice(""); }
  let json: unknown;
  let error = "";
  if (text.trim()) {
    try { json = JSON.parse(text); } catch (e) { error = e instanceof Error ? e.message : "Invalid JSON"; }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(JSON.stringify(json, null, 2)); setNotice("Formatted JSON copied"); }
    catch { setNotice("Could not copy. Please try again."); }
  }
  return <PageContext.Provider value={{ activeItem: PAGE.JSON_BEAUTIFIER }}><Layout title="JSON Beautifier">
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="JSON Beautifier" description="Format, validate and inspect your JSON data." />
      <Card>
        <Stack gap="lg">
          <Stack gap="sm">
            <Toolbar align="between"><Label htmlFor="json-input">JSON input</Label><Button variant="ghost" disabled={!text} onClick={() => update("")}>Clear</Button></Toolbar>
            <Textarea id="json-input" value={text} onChange={e => update(e.target.value)} placeholder={'Paste JSON here, for example {"name": "Ada"}'} font="mono" spellCheck={false} aria-invalid={!!error} aria-describedby={error ? "json-error" : undefined} />
            {error && <Alert id="json-error" tone="danger">Invalid JSON: {error}</Alert>}
          </Stack>
          <Stack gap="sm">
            <SectionHeader title="Formatted result" actions={<Button variant="secondary" disabled={!text.trim() || !!error} onClick={copy}>Copy</Button>} />
            <Card tone="muted">
              {!text.trim() ? <EmptyState title="Your formatted JSON will appear here" description="Paste JSON above to validate and inspect it." /> : error ? <EmptyState title="Fix the JSON input" description="Correct the error above to see the formatted result." /> : json !== null && typeof json === "object" ? <JsonViewer json={json} /> : <Text as="p" variant="code">{JSON.stringify(json, null, 2)}</Text>}
            </Card>
            <Text role="status" variant="small" tone="muted">{notice}</Text>
          </Stack>
        </Stack>
      </Card>
    </motion.div></Layout></PageContext.Provider>;
}
