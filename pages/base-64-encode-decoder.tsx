import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import { PageHeader, Card, Textarea, Button, Label, Text, Stack, Grid, Toolbar, Alert } from '../components/ui';
import PageContext from "../contexts/page";
import { PAGE } from "../constants/PageURL";
import Base64Storage from "../utils/storage/Base64";

function encodeText(value: string) {
  return btoa(Array.from(new TextEncoder().encode(value), byte => String.fromCharCode(byte)).join(""));
}
function decodeText(value: string) {
  const bytes = Uint8Array.from(atob(value), char => char.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export default function Base64Decoder() {
  const [text, setText] = useState("");
  const [encoded, setEncoded] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function updateText(value: string) {
    setText(value);
    Base64Storage.set("text", value);
    setEncoded(encodeText(value));
    setError("");
  }
  useEffect(() => { updateText(Base64Storage.get("text") || ""); }, []);
  function updateEncoded(value: string) {
    setEncoded(value);
    try {
      const decoded = decodeText(value);
      setText(decoded);
      Base64Storage.set("text", decoded);
      setError("");
    } catch {
      setText("");
      Base64Storage.set("text", "");
      setError("Enter valid Base64 containing UTF-8 text to decode it.");
    }
  }
  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice(`${label} copied`);
    } catch { setNotice("Could not copy. Select the text and copy it manually."); }
  }

  return <PageContext.Provider value={{ activeItem: PAGE.BASE_64_ENCODE_DECODER }}>
    <Layout title="Base64 Encode / Decode"><motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Base64 Encode / Decode" description="Type in either field to convert text and Base64 instantly." />
      <Card>
        <Stack gap="lg">
          <Grid columns={2}>
            <Stack>
              <Toolbar align="between">
                <Label htmlFor="base64-text">Text</Label>
                <Button variant="ghost" onClick={() => copy(text, "Text")} disabled={!text}>Copy</Button>
              </Toolbar>
              <Textarea id="base64-text" value={text} onChange={e => updateText(e.target.value)} font="mono" size="lg" placeholder="Type or paste text to encode" spellCheck={false} />
            </Stack>
            <Stack>
              <Toolbar align="between">
                <Label htmlFor="base64-encoded">Base64</Label>
                <Button variant="ghost" onClick={() => copy(encoded, "Base64")} disabled={!encoded}>Copy</Button>
              </Toolbar>
              <Textarea id="base64-encoded" value={encoded} onChange={e => updateEncoded(e.target.value)} font="mono" size="lg" placeholder="Paste Base64 to decode" spellCheck={false} aria-invalid={!!error} aria-describedby={error ? "base64-error" : undefined} />
              {error && <Alert id="base64-error" tone="danger">{error}</Alert>}
            </Stack>
          </Grid>
          <Toolbar align="between">
            <Text role="status" variant="small" tone="muted">{notice || "Text is converted instantly as you type."}</Text>
            <Button variant="secondary" disabled={!text && !encoded} onClick={() => { updateText(""); setNotice(""); }}>Clear</Button>
          </Toolbar>
        </Stack>
      </Card>
    </motion.div></Layout>
  </PageContext.Provider>;
}
