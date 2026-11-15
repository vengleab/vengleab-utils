import { PageHeader, Button, Input, Card, Stack, Grid, Text, Panel, Field, ChoiceCard, Toolbar, Alert, IconBadge } from '../components/ui';
import React, { useState, useEffect, useCallback } from "react";
import {
  Copy,
  RefreshCw,
  Check,
  ShieldCheck,
  ShieldAlert,
  Shield,
  Lock
} from "lucide-react";
import Layout from "../components/Layout";
import PageContext from "../contexts/page";
import { PAGE } from "../constants/PageURL";

const CHARSET = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?"
};

export default function PasswordGenerator() {
  const [password, setPassword] = useState("");
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true
  });
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [strength, setStrength] = useState({ label: "Strong", color: "text-emerald-500", score: 3 });

  const generatePassword = useCallback(() => {
    let charset = "";
    if (options.uppercase) charset += CHARSET.uppercase;
    if (options.lowercase) charset += CHARSET.lowercase;
    if (options.numbers) charset += CHARSET.numbers;
    if (options.symbols) charset += CHARSET.symbols;

    if (charset === "") {
      setPassword("");
      return;
    }

    let generatedPassword = "";
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      generatedPassword += charset[randomIndex];
    }
    setPassword(generatedPassword);
    setCopied(false);
  }, [length, options]);

  useEffect(() => {
    generatePassword();
  }, [generatePassword]);

  useEffect(() => {
    // Calculate strength
    let score = 0;
    if (length > 8) score++;
    if (length > 12) score++;
    if (options.uppercase && options.lowercase) score++;
    if (options.numbers) score++;
    if (options.symbols) score++;

    if (score <= 2) {
      setStrength({ label: "Weak", color: "text-rose-500", score: 1 });
    } else if (score <= 4) {
      setStrength({ label: "Medium", color: "text-amber-500", score: 2 });
    } else {
      setStrength({ label: "Strong", color: "text-emerald-500", score: 3 });
    }
  }, [length, options]);

  const copyToClipboard = async () => {
    if (!password) return;
    setCopyError("");
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError("Could not copy. Select the password and copy it manually.");
    }
  };

  const toggleOption = (option: keyof typeof options) => {
    setOptions(prev => {
      const newOptions = { ...prev, [option]: !prev[option] };
      // Ensure at least one option is selected
      if (Object.values(newOptions).every(val => !val)) {
        return prev;
      }
      return newOptions;
    });
  };

  return (
    <PageContext.Provider value={{ activeItem: PAGE.PASSWORD_GENERATOR }}>
      <Layout title="Password Generator">
        <PageHeader title="Password Generator" description="Create secure, random passwords locally in your browser." />
        <Grid columns={2} gap="lg">
          <Panel title="Generate a password" icon={<Lock />}>
            <Stack gap="lg">
              <Card tone="muted">
                <Stack gap="md">
                  <Text variant="code">{password || "Choose password options to begin."}</Text>
                  <Toolbar align="end">
                    <Button variant="secondary" onClick={generatePassword} icon={<RefreshCw />}>Regenerate</Button>
                    <Button variant="primary" onClick={copyToClipboard} disabled={!password} icon={copied ? <Check /> : <Copy />}>{copied ? "Copied" : "Copy password"}</Button>
                  </Toolbar>
                </Stack>
              </Card>
              {(copyError || copied) && <Alert tone={copyError ? "danger" : "success"}>{copyError || "Password copied to clipboard."}</Alert>}
              <Field label={`Password length: ${length}`} htmlFor="password-length" help="Choose between 4 and 64 characters. Use at least 16 for important accounts.">
                <Input id="password-length" type="range" min="4" max="64" value={length} onChange={e => setLength(parseInt(e.target.value))} />
              </Field>
              <Grid columns={2}>
                {(Object.keys(options) as Array<keyof typeof options>).map(option => (
                  <ChoiceCard key={option} selected={options[option]} onClick={() => toggleOption(option)} label={`Include ${option}`} icon={{ uppercase: 'ABC', lowercase: 'abc', numbers: '123', symbols: '#$&' }[option]} />
                ))}
              </Grid>
            </Stack>
          </Panel>
          <Stack gap="lg">
            <Panel title="Security strength" icon={<ShieldCheck />}>
              <Stack gap="md" align="center">
                <IconBadge size="lg" tone={strength.score === 1 ? 'danger' : strength.score === 3 ? 'success' : 'muted'}>
                  {strength.score === 1 ? <ShieldAlert /> : strength.score === 3 ? <ShieldCheck /> : <Shield />}
                </IconBadge>
                <Text variant="value" tone={strength.score === 1 ? 'danger' : strength.score === 3 ? 'success' : 'default'}>{strength.label}</Text>
                <Text variant="small" tone="muted">Based on complexity and length.</Text>
              </Stack>
            </Panel>
            <Panel title="Best practices" icon={<Lock />}>
              <Stack gap="md">
                <Text variant="small">Use at least 16 characters for critical accounts.</Text>
                <Text variant="small">Mix uppercase, numbers, and symbols.</Text>
                <Text variant="small">Use a password manager to store them safely.</Text>
              </Stack>
            </Panel>
          </Stack>
        </Grid>
      </Layout>
    </PageContext.Provider>
  );
}
