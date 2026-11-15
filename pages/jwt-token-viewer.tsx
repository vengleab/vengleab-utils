import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Key, ShieldCheck } from "lucide-react";
import Layout from "../components/Layout";
import { PageHeader, Card, Textarea, Button, Stack, Toolbar, Label, Alert, Grid, Panel, EmptyState } from "../components/ui";
import PageContext from "../contexts/page";
import { PAGE } from "../constants/PageURL";
import JsonViewer from "../components/JsonViewer";
import JWTStorage from "../utils/storage/JWT";

function decodePart(part: string): object {
  const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(base64), char => char.charCodeAt(0));
  const value: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  if (!value || typeof value !== "object") throw new Error("Invalid JWT part");
  return value;
}
export default function JWT() {
  const [text, setText] = useState("");
  useEffect(() => { setText(JWTStorage.get("JWTText") || ""); }, []);
  function update(value: string) { setText(value); JWTStorage.set("JWTText", value); }
  let header: object | undefined;
  let payload: object | undefined;
  let error = "";
  if (text.trim()) {
    try {
      const parts = text.trim().split(".");
      if (parts.length !== 3 || !parts[0] || !parts[1]) throw new Error("Invalid token");
      header = decodePart(parts[0]);
      payload = decodePart(parts[1]);
    } catch { error = "Enter a JWT with a valid encoded header and payload, separated by periods."; }
  }
  return <PageContext.Provider value={{ activeItem: PAGE.JWT_TOKEN_VIEWER }}><Layout title="JWT Token Viewer">
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="JWT Token Viewer" description="Decode and inspect a JSON Web Token in your browser." />
      <Card>
        <Stack gap="lg">
          <Alert tone="info">This tool decodes the token but does not verify its signature. Do not rely on the contents for authentication.</Alert>
          <Stack gap="sm">
            <Toolbar align="between"><Label htmlFor="jwt-input">JWT token</Label><Button variant="ghost" onClick={() => update("")} disabled={!text}>Clear</Button></Toolbar>
            <Textarea id="jwt-input" value={text} onChange={e => update(e.target.value)} placeholder="Paste a JWT here" font="mono" size="sm" spellCheck={false} aria-invalid={!!error} aria-describedby={error ? "jwt-error" : undefined} />
            {error && <Alert id="jwt-error" tone="danger">{error}</Alert>}
          </Stack>
          <Grid columns={2}>
            {[{ title: "Header", data: header, Icon: ShieldCheck }, { title: "Payload", data: payload, Icon: Key }].map(({ title, data, Icon }) => <Panel key={title} title={title} icon={<Icon />} tone="muted">
              {data ? <JsonViewer json={data} /> : <EmptyState title={error ? "Fix the token above" : "No token provided"} description="Decoded contents will appear here." />}
            </Panel>)}
          </Grid>
        </Stack>
      </Card>
    </motion.div></Layout></PageContext.Provider>;
}
