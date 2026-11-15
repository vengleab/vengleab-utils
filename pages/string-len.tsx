import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Activity, Type, AlignLeft, Sparkles } from "lucide-react";
import { encode } from "gpt-tokenizer/encoding/o200k_base";
import Layout from "../components/Layout";
import PageContext from "../contexts/page";
import { PAGE } from "../constants/PageURL";
import StringLengthStorage from "../utils/storage/StringLength";
import { Button, Card, Field, PageHeader, Textarea, Grid, Stack, Toolbar, MetricCard, Text, IconBadge } from "../components/ui";

export default function StringLength() {
  const [text, setText] = useState("");

  useEffect(() => {
    const saved = StringLengthStorage.get("text");
    if (saved) setText(saved);
  }, []);

  const handleOnChange = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const { value } = e.currentTarget;
    setText(value);
    StringLengthStorage.set("text", value);
  };

  const { wordCount, sentenceCount, tokenCount } = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const sentences = (text.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [])
      .map(s => s.trim())
      .filter(Boolean).length;
    // BPE token count using OpenAI's o200k_base encoding (GPT-4o / GPT-4.1).
    const tokens = text ? encode(text).length : 0;
    return { wordCount: words, sentenceCount: sentences, tokenCount: tokens };
  }, [text]);

  return (
    <PageContext.Provider value={{ activeItem: PAGE.STRING_LEN }}>
      <Layout title="String Length">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <PageHeader title="String Length" description="Count characters, words, sentences and tokens as you type." />
          <Grid columns={2}>
            <Card>
              <Stack>
                <Field label="Your text" htmlFor="string-text">
                  <Textarea id="string-text" value={text} onChange={handleOnChange} placeholder="Type or paste your text here..." rows={12} />
                </Field>
                <Toolbar align="end">
                  <Button variant="secondary" disabled={!text} onClick={() => { setText(""); StringLengthStorage.set("text", ""); }}>Clear</Button>
                </Toolbar>
              </Stack>
            </Card>
            <Stack>
              <MetricCard featured icon={<Activity />} label="Character count" value={text.length.toLocaleString()} />
              <Text variant="small" tone="muted">Characters including spaces</Text>
              <Card>
                <Stack>
                  {[
                    { label: "Words", value: wordCount, icon: Type },
                    { label: "Sentences", value: sentenceCount, icon: AlignLeft },
                    { label: "LLM Tokens (o200k)", value: tokenCount, icon: Sparkles },
                  ].map(({ label, value, icon: Icon }) => (
                    <Toolbar key={label} align="between">
                      <Stack direction="row" align="center" gap="sm"><IconBadge><Icon /></IconBadge><Text variant="small" tone="muted">{label}</Text></Stack>
                      <Text variant="value">{value.toLocaleString()}</Text>
                    </Toolbar>
                  ))}
                </Stack>
              </Card>
            </Stack>
          </Grid>
        </motion.div>
      </Layout>
    </PageContext.Provider>
  );
}
