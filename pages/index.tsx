import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Link, type LinkProps } from '@tanstack/react-router';
import Layout from '../components/Layout';
import { Card, SearchInput, ActionCard, Stack, Grid, Badge, Text, SectionHeader, EmptyState, PageHeader, Toolbar } from '../components/ui';
import { MENU_ITEMS, MENU_GROUPS } from '../constants/PageURL';
import { TOOLS } from '../constants/Tools';

const TOOLS_BY_ID = Object.fromEntries(TOOLS.map((tool) => [tool.id, tool]));
type Tool = (typeof TOOLS)[number];

function ToolCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon;
  const item = MENU_ITEMS[tool.id as keyof typeof MENU_ITEMS];
  if (!item) return null;
  return (
    <Link to={`/${item.page.replace(/^\//, '')}` as LinkProps['to']}>
      <ActionCard title={tool.name} description={tool.description} icon={<Icon />} />
    </Link>
  );
}

export default function LandingPage() {
  const [query, setQuery] = useState('');
  const groups = useMemo(() => MENU_GROUPS.map((group) => ({
    ...group, tools: group.items.map((id) => TOOLS_BY_ID[id]).filter(Boolean),
  })).filter((group) => group.tools.length > 0), []);
  const toolCount = new Set(groups.flatMap((group) => group.tools.map((tool) => tool.id))).size;
  const q = query.trim().toLowerCase();
  const matches = useMemo(() => {
    if (!q) return [];
    const seen = new Set<string>();
    return groups.flatMap((group) => group.tools).filter((tool) => {
      if (seen.has(tool.id)) return false;
      seen.add(tool.id);
      return tool.name.toLowerCase().includes(q) || tool.description.toLowerCase().includes(q);
    });
  }, [groups, q]);

  return (
    <Layout>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-8">
        <Stack gap="xl">
          <Grid columns={2}>
            <Card padding="lg">
              <Stack gap="lg">
                <Badge>Your everyday toolkit</Badge>
                <PageHeader title="A little help for the work you do." description="A collection of useful calculators, converters and generators, all in one place." />
                <SearchInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your tools..." aria-label="Search tools" autoComplete="off" />
              </Stack>
            </Card>
            <Card padding="lg" tone="accent" fullHeight>
              <Stack gap="xl">
                <Toolbar><Badge>Made for the everyday</Badge><Sparkles aria-hidden="true" /></Toolbar>
                <Stack gap="sm">
                  <Text variant="small">Ready when you need them</Text>
                  <Text variant="value">{toolCount} useful tools</Text>
                  <Text tone="muted">Simple solutions for the little things.</Text>
                </Stack>
              </Stack>
            </Card>
          </Grid>
          {q ? (
            <Stack gap="md">
              <SectionHeader title="Search results" actions={<Badge>{matches.length} found</Badge>} />
              {matches.length ? <Grid columns={3}>{matches.map((tool) => <ToolCard key={tool.id} tool={tool} />)}</Grid> : <Card><EmptyState title="No tools found" description={`Try a different search than “${query}”.`} /></Card>}
            </Stack>
          ) : groups.map((group) => (
            <Stack key={group.id} gap="md">
              <SectionHeader title={group.name} actions={<Badge>{group.tools.length} tools</Badge>} />
              <Grid columns={3}>{group.tools.map((tool) => <ToolCard key={tool.id} tool={tool} />)}</Grid>
            </Stack>
          ))}
        </Stack>
      </motion.div>
    </Layout>
  );
}
