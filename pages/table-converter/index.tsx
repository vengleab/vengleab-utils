import React from "react";
import { Copy, Check, Download, ArrowUpDown, RotateCcw, Plus, Trash2, FileCode, FileText, Sparkles, HelpCircle, Code, Settings, Grid as GridIcon } from "lucide-react";
import Layout from "../../components/Layout";
import { PageHeader, Button, Field, Input, Textarea, Select, Alert, Badge, EmptyState, Grid, Panel, SearchInput, SectionHeader, SegmentGroup, Stack, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Text, Toggle, Toolbar } from "../../components/ui";
import PageContext from "../../contexts/page";
import { PAGE } from "../../constants/PageURL";
import { useTableConverterViewModel } from "../../components/table-converter/use-table-converter";

export default function TableConverter() {
  const {
    inputText,
    data,
    inputFormat,
    setInputFormat,
    csvDelimiter,
    setCsvDelimiter,
    hasHeader,
    setHasHeader,
    htmlStyleType,
    setHtmlStyleType,
    activeOutputTab,
    setActiveOutputTab,
    copiedSection,
    previewSearch,
    setPreviewSearch,
    autodetectedFormat,
    outputs,
    filteredBodyData,
    handleRawTextChange,
    loadSample,
    handleCellChange,
    addRow,
    deleteRow,
    addColumn,
    deleteColumn,
    transposeTable,
    clearAll,
    handlePaste,
    copyToClipboard,
    downloadFile
  } = useTableConverterViewModel();

  const empty = !data || data.length === 0 || (data.length === 1 && data[0].length === 1 && data[0][0] === "");
  const outputTabs = [
    { id: "preview", label: "Live Grid", icon: GridIcon },
    { id: "html", label: "HTML Table", icon: FileCode },
    { id: "csv", label: "CSV", icon: FileText },
    { id: "tsv", label: "TSV", icon: FileText },
    { id: "md", label: "Markdown", icon: Code },
    { id: "json", label: "JSON", icon: Code }
  ];
  const outputType = activeOutputTab as 'csv' | 'html' | 'json' | 'md' | 'tsv';
  const codeContent = outputs[outputType] ?? "";

  return (
    <PageContext.Provider value={{ activeItem: PAGE.TABLE_CONVERTER }}>
      <Layout title="Convertable HTML, Tab, Comma Table">
        <PageHeader title="Table Converter" description="Convert and edit HTML, CSV, TSV, Markdown and JSON tables.">
          <Button onClick={loadSample} icon={<Sparkles />}>Load sample data</Button>
        </PageHeader>
        <Grid columns={2} gap="lg">
          <Panel title="Paste raw table text" actions={<Badge>Autodetect: {autodetectedFormat}</Badge>}>
            <Stack gap="lg">
              <Field label="Table data" htmlFor="table-input">
                <Textarea id="table-input" value={inputText} onChange={e => handleRawTextChange(e.target.value)} onPaste={handlePaste} font="mono" rows={10} placeholder={"Name\tAge\tCountry\nAlice\t24\tUSA\nBob\t30\tUK"} />
              </Field>
              <Toolbar align="end"><Button variant="secondary" size="sm" onClick={clearAll} disabled={!inputText} icon={<RotateCcw />}>Clear input</Button></Toolbar>
              <SectionHeader title="Parser settings" icon={<Settings />} />
              <Grid columns={2}>
                <Field label="Input format" htmlFor="table-input-format">
                  <Select id="table-input-format" value={inputFormat} onChange={e => setInputFormat(e.target.value)}>
                    <option value="auto">Auto Detect</option><option value="html">HTML Table</option><option value="csv">Delimited / CSV</option><option value="tsv">Tab Delimited (TSV)</option>
                  </Select>
                </Field>
                <Field label="CSV delimiter" htmlFor="table-delimiter">
                  <Select id="table-delimiter" value={csvDelimiter} onChange={e => setCsvDelimiter(e.target.value)} disabled={inputFormat === "html" || inputFormat === "tsv"}>
                    <option value=",">Comma (,)</option><option value=";">Semicolon (;)</option><option value="&#9;">Tab</option><option value="|">Pipe (|)</option>
                  </Select>
                </Field>
              </Grid>
              <Toggle label="First row is header" checked={hasHeader} onChange={setHasHeader} />
            </Stack>
          </Panel>
          <Stack>
            <SegmentGroup role="group" aria-label="Output format">
              {outputTabs.map(({ id, label, icon: Icon }) => <Button key={id} variant="tab" size="sm" selected={activeOutputTab === id} aria-pressed={activeOutputTab === id} onClick={() => setActiveOutputTab(id)} icon={<Icon />}>{label}</Button>)}
            </SegmentGroup>
            <Panel title={activeOutputTab === "preview" ? "Interactive grid" : `${activeOutputTab.toUpperCase()} output`}>
              {activeOutputTab === "preview" ? <Stack>
                <Toolbar align="between">
                  <Toolbar align="start">
                    <Button variant="secondary" size="sm" onClick={addRow} icon={<Plus />}>Add row</Button>
                    <Button variant="secondary" size="sm" onClick={addColumn} icon={<Plus />}>Add column</Button>
                    <Button variant="secondary" size="sm" onClick={transposeTable} disabled={empty} icon={<ArrowUpDown />}>Transpose</Button>
                  </Toolbar>
                  <SearchInput value={previewSearch} onChange={e => setPreviewSearch(e.target.value)} placeholder="Filter grid rows..." aria-label="Filter grid rows" width="compact" />
                </Toolbar>
                <Table variant="editable" density="compact">
                  <TableHead><TableRow>
                    <TableHeader align="center">#</TableHeader>
                    {data[0]?.map((colVal, colIdx) => <TableHeader key={colIdx}>
                      <Stack direction="row" gap="xs">
                        {hasHeader ? <Input variant="cellHeader" value={colVal || ""} onChange={e => handleCellChange(0, colIdx, e.target.value)} placeholder={`Header ${colIdx + 1}`} aria-label={`Header ${colIdx + 1}`} /> : <Text variant="caption">Col {colIdx + 1}</Text>}
                        <Button variant="danger" size="xs" onClick={() => deleteColumn(colIdx)} title="Delete column" aria-label={`Delete column ${colIdx + 1}`} icon={<Trash2 />} />
                      </Stack>
                    </TableHeader>)}
                  </TableRow></TableHead>
                  <TableBody>{filteredBodyData.map(({ row, index: originalRowIndex }, rowIdx) => originalRowIndex === -1 ? null : <TableRow key={rowIdx}>
                    <TableCell align="center"><Stack gap="xs" align="center"><Text variant="caption" tone="muted">{hasHeader ? originalRowIndex : originalRowIndex + 1}</Text><Button variant="danger" size="xs" onClick={() => deleteRow(originalRowIndex)} title="Delete row" aria-label={`Delete row ${originalRowIndex + 1}`} icon={<Trash2 />} /></Stack></TableCell>
                    {row.map((cell, colIdx) => <TableCell key={colIdx}><Input variant="cell" value={cell || ""} onChange={e => handleCellChange(originalRowIndex, colIdx, e.target.value)} aria-label={`Row ${originalRowIndex + 1}, column ${colIdx + 1}`} /></TableCell>)}
                  </TableRow>)}</TableBody>
                </Table>
                {empty && <EmptyState title="No table data loaded" description="Paste raw data, type directly in the grid, or load sample data to start." icon={<HelpCircle />} />}
              </Stack> : <Stack>
                {activeOutputTab === "html" && <Field label="HTML styling"><SegmentGroup>{[{ id: "tailwind", label: "Tailwind classes" }, { id: "inline", label: "Inline CSS" }, { id: "plain", label: "Plain tags" }].map(option => <Button key={option.id} variant="segment" size="sm" selected={htmlStyleType === option.id} aria-pressed={htmlStyleType === option.id} onClick={() => setHtmlStyleType(option.id)}>{option.label}</Button>)}</SegmentGroup></Field>}
                <Toolbar align="end">
                  <Button variant="secondary" size="sm" onClick={() => copyToClipboard(outputType, codeContent)} disabled={!codeContent} icon={copiedSection === outputType ? <Check /> : <Copy />}>{copiedSection === outputType ? "Copied" : "Copy"}</Button>
                  <Button variant="secondary" size="sm" onClick={() => downloadFile(outputType, codeContent)} disabled={!codeContent} icon={<Download />}>Download</Button>
                </Toolbar>
                {copiedSection === outputType && <Alert tone="success">Copied to clipboard.</Alert>}
                <Textarea readOnly value={codeContent} placeholder="No data to display." aria-label={`${activeOutputTab.toUpperCase()} output`} font="mono" rows={14} />
              </Stack>}
            </Panel>
          </Stack>
        </Grid>
      </Layout>
    </PageContext.Provider>
  );
}
