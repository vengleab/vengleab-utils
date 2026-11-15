import { Alert, EmptyState, Badge, SegmentGroup, PageHeader, Button, Input, Textarea, Label, Card, Stack, Text, Grid, Toolbar } from '../components/ui';
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Shuffle, UserPlus, Copy, Trash2, RotateCcw, Check, LayoutGrid, ListOrdered, GripVertical } from "lucide-react";
import Layout from "../components/Layout";
import PageContext from "../contexts/page";
import { PAGE } from "../constants/PageURL";

const DRAG_EFFECT = {
  MOVE: "move" as const
};

const GROUP_MODE = {
  COUNT: "count",
  SIZE: "size"
};

export default function RandomGroupGenerator() {
  const [inputText, setInputText] = useState("");
  const [groupSize, setGroupSize] = useState(2);
  const [groupMode, setGroupMode] = useState(GROUP_MODE.COUNT); // 'count' or 'size'
  const [results, setResults] = useState<{ title: string; items: string[] }[] | null>(null);
  const [pickedWinner, setPickedWinner] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [draggedItem, setDraggedItem] = useState<{ groupIndex: number; itemIndex: number } | null>(null);

  const getItems = () => {
    return inputText
      .split("\n")
      .map(item => item.trim())
      .filter(item => item !== "");
  };

  const shuffleArray = (array: string[]) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const handlePickRandom = () => {
    const items = getItems();
    if (items.length === 0) return;
    const winner = items[Math.floor(Math.random() * items.length)];
    setPickedWinner(winner);
    setResults(null);
  };

  const handleShuffle = () => {
    const items = getItems();
    if (items.length === 0) return;
    const shuffled = shuffleArray(items);
    setResults([{ title: "Shuffled List", items: shuffled }]);
    setPickedWinner(null);
  };

  const handleGenerateGroups = () => {
    const items = shuffleArray(getItems());
    if (items.length === 0) return;

    const groups: { title: string; items: string[] }[] = [];
    if (groupMode === GROUP_MODE.COUNT) {
      // Split into X number of groups
      const numGroups = Math.max(1, Math.min(items.length, groupSize));
      for (let i = 0; i < numGroups; i++) {
        groups.push({ title: `Group ${i + 1}`, items: [] });
      }
      items.forEach((item, index) => {
        groups[index % numGroups].items.push(item);
      });
    } else {
      // Split into groups of size X
      const size = Math.max(1, groupSize);
      for (let i = 0; i < items.length; i += size) {
        groups.push({
          title: `Group ${Math.floor(i / size) + 1}`,
          items: items.slice(i, i + size)
        });
      }
    }

    setResults(groups);
    setPickedWinner(null);
  };

  const onDragStart = (e: React.DragEvent, groupIndex: number, itemIndex: number) => {
    setDraggedItem({ groupIndex, itemIndex });
    // This makes the ghost image look nicer
    e.dataTransfer.effectAllowed = DRAG_EFFECT.MOVE;
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = DRAG_EFFECT.MOVE;
  };

  const onDrop = (e: React.DragEvent, targetGroupIndex: number) => {
    e.preventDefault();
    if (!draggedItem || !results) return;

    const { groupIndex: sourceGroupIndex, itemIndex } = draggedItem;
    if (sourceGroupIndex === targetGroupIndex) return;

    const newResults = [...results];
    const [item] = newResults[sourceGroupIndex].items.splice(itemIndex, 1);
    newResults[targetGroupIndex].items.push(item);

    setResults(newResults);
    setDraggedItem(null);
  };

  const handleClear = () => {
    setInputText("");
    setResults(null);
    setPickedWinner(null);
  };

  const copyToClipboard = async (text: string) => {
    setCopyError("");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError("Could not copy the groups. Please select and copy them manually.");
    }
  };

  return (
    <PageContext.Provider value={{ activeItem: PAGE.RANDOM_GROUP_GENERATOR }}>
      <Layout title="Random & Grouping">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          <PageHeader title="Random & Grouping" description="Split people into teams, shuffle lists, or pick a random winner instantly." />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input Section */}
            <div className="lg:col-span-5 space-y-6">
              <Card padding="lg">

                <Toolbar >
                  <Label htmlFor="group-list" >
                    <UserPlus className="w-4 h-4 text-lime-500" />
                    Enter List (One per line)
                  </Label>
                  <Button variant="ghost"
                    onClick={handleClear}
                  >
                    <Trash2 className="w-3 h-3" /> Clear
                  </Button>
                </Toolbar>

                <Textarea
                  id="group-list"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="John Doe&#10;Jane Smith&#10;Alex Johnson..."
                  size="editor" resize="none"
                />

                <Badge>{getItems().length} items detected</Badge>
              </Card>

              {/* Configuration */}
              <Card padding="lg">
                <Stack gap="md">
                  <Label >
                    Grouping Options
                  </Label>

                  <SegmentGroup>
                    <Button variant="option"
                      onClick={() => setGroupMode(GROUP_MODE.COUNT)} aria-pressed={groupMode === GROUP_MODE.COUNT} grow
                    >
                      Number of Groups
                    </Button>
                    <Button variant="option"
                      onClick={() => setGroupMode(GROUP_MODE.SIZE)} aria-pressed={groupMode === GROUP_MODE.SIZE} grow
                    >
                      Group Size
                    </Button>
                  </SegmentGroup>

                  <Stack direction="row" gap="md" align="center">
                    <Input
                      type="range"
                      aria-label={groupMode === GROUP_MODE.COUNT ? "Number of groups" : "Group size"}
                      min="1"
                      max={Math.max(1, getItems().length)}
                      value={groupSize}
                      onChange={(e) => setGroupSize(parseInt(e.target.value))}
                      grow
                    />
                    <Badge>{groupSize}</Badge>
                  </Stack>
                </Stack>

                <div className="grid grid-cols-1 gap-3">
                  <Button variant="primary"
                    onClick={handleGenerateGroups}
                    disabled={getItems().length === 0}
                  >
                    <Users className="w-5 h-5" /> Generate Groups
                  </Button>
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="secondary"
                      onClick={handlePickRandom}
                      disabled={getItems().length === 0}
                    >
                      <RotateCcw className="w-4 h-4" /> Pick One
                    </Button>
                    <Button variant="secondary"
                      onClick={handleShuffle}
                      disabled={getItems().length === 0}
                    >
                      <Shuffle className="w-4 h-4" /> Shuffle
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* Results Section */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                {pickedWinner ? (
                  <motion.div
                    key="winner"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-gradient-to-br from-lime-300 to-lime-400 rounded-[2.5rem] p-1 shadow-2xl shadow-lime-500/20 h-full flex flex-col items-center justify-center text-center min-h-[400px]"
                  >
                    <div className="bg-white/10 backdrop-blur-xl rounded-[2.25rem] w-full h-full flex flex-col items-center justify-center p-8 text-green-950">
                      <div className="bg-white text-green-800 p-6 rounded-full mb-6 shadow-xl animate-bounce">
                        <Users className="w-12 h-12" />
                      </div>
                      <Text as="h2" variant="heading">And the winner is...</Text>
                      <div className="text-5xl sm:text-7xl font-semibold mb-8 break-all">
                        {pickedWinner}
                      </div>
                      <Button variant="secondary"
                        onClick={() => handlePickRandom()}
                      >
                        <RotateCcw className="w-5 h-5" /> Pick Again
                      </Button>
                    </div>
                  </motion.div>
                ) : results ? (
                  <motion.div
                    key="results"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6"
                  >
                    <Toolbar >
                      <Text as="h3" variant="heading">
                        <ListOrdered className="w-5 h-5 text-lime-500" />
                        Generated Results
                      </Text>
                      <Button variant="secondary" size="sm"
                        onClick={() => copyToClipboard(results.map(g => `${g.title}:\n${g.items.join('\n')}`).join('\n\n'))}
                      >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {copied ? 'Copied All' : 'Copy All'}
                      </Button>
                    </Toolbar>

                    {(copyError || copied) && <Alert tone={copyError ? "danger" : "success"}>{copyError || "Groups copied to clipboard."}</Alert>}
                    <Grid columns={2} gap="md">
                      {results.map((group, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          onDragOver={onDragOver}
                          onDrop={(e) => onDrop(e, idx)}
                          className={`bg-white rounded-3xl border-2 overflow-hidden shadow-sm hover:shadow-md transition-all group ${draggedItem && draggedItem.groupIndex !== idx ? 'border-dashed border-lime-200 bg-lime-50/30' : 'border-slate-200'}`}
                        >
                          <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center">
                            <span className="font-bold text-slate-900 text-sm tracking-tight">{group.title}</span>
                            <span className="text-xs font-bold text-lime-500 bg-lime-50 px-2 py-1 rounded-lg">
                              {group.items.length} items
                            </span>
                          </div>
                          <div className="p-4 space-y-2 min-h-[100px]">
                            {group.items.map((item, i) => (
                              <div
                                key={i}
                                draggable={true}
                                onDragStart={(e) => onDragStart(e, idx, i)}
                                className="flex items-center gap-2 p-2 bg-white border border-slate-100 rounded-xl text-slate-600 group/item cursor-grab active:cursor-grabbing hover:border-lime-200 hover:shadow-sm transition-all"
                              >
                                <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover/item:text-green-400" />
                                <span className="text-sm font-medium truncate">{item}</span>
                              </div>
                            ))}
                            {group.items.length === 0 && (
                              <div className="h-full flex items-center justify-center text-slate-300 text-xs font-medium py-8 italic">
                                Drop items here
                              </div>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </Grid>
                  </motion.div>
                ) : (
                  <Card tone="muted" fullHeight>
                    <EmptyState icon={<LayoutGrid />} title="No results yet" description="Enter a list of items, then generate groups, shuffle the list, or pick one person." />
                  </Card>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </Layout>
    </PageContext.Provider>
  );
}
