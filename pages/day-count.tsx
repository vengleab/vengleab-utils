import { Button, Input, Select, Text, Grid, Card, Stack, Label, Panel, EmptyState, Field, PageHeader } from '../components/ui';
import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays,
  CalendarRange,
  Plus,
  Trash2,
  Bookmark,
  Calendar,
  Clock,
  Sparkles,
  RefreshCw,
  Info,
  Check
} from "lucide-react";
import moment from "moment";
import Layout from "../components/Layout";
import PageContext from "../contexts/page";
import { PAGE } from "../constants/PageURL";
import DayCountStorage from "../utils/storage/DayCount";
import DatePicker from "../components/DatePicker";

type Milestone = { id: string; title: string; date: string };

export default function DayCountCalculator() {
  const activeItem = PAGE.DAY_COUNT;

  // Tabs: "difference" | "adjust" | "milestones"
  const [activeTab, setActiveTab] = useState("difference");

  // State for Duration / Difference Calculator
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [includeEndDate, setIncludeEndDate] = useState(false);
  const [dayFilter, setDayFilter] = useState("all"); // "all" | "weekdays" | "weekends"
  const [bookmarkTitle, setBookmarkTitle] = useState("");
  const [isBookmarked, setIsBookmarked] = useState(false);

  // State for Date Adjuster
  const [adjustStartDate, setAdjustStartDate] = useState("");
  const [adjustOp, setAdjustOp] = useState("add"); // "add" | "subtract"
  const [adjustYears, setAdjustYears] = useState(0);
  const [adjustMonths, setAdjustMonths] = useState(0);
  const [adjustWeeks, setAdjustWeeks] = useState(0);
  const [adjustDays, setAdjustDays] = useState(0);

  // Saved Milestones
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState("");
  const [newMilestoneDate, setNewMilestoneDate] = useState("");

  // Initialize dates and load from LocalStorage
  useEffect(() => {
    const today = new Date();
    const formattedToday = moment(today).format("YYYY-MM-DD");

    const futureDate = new Date();
    futureDate.setDate(today.getDate() + 30);
    const formattedFuture = moment(futureDate).format("YYYY-MM-DD");

    // Load Difference State
    const savedStart = DayCountStorage.get("diff_start");
    const savedEnd = DayCountStorage.get("diff_end");
    const savedIncludeEnd = DayCountStorage.get("diff_include_end");
    const savedFilter = DayCountStorage.get("diff_filter");

    setStartDate(savedStart || formattedToday);
    setEndDate(savedEnd || formattedFuture);
    setIncludeEndDate(savedIncludeEnd === "true");
    setDayFilter(savedFilter || "all");

    // Load Adjust State
    const savedAdjustStart = DayCountStorage.get("adj_start");
    const savedAdjustOp = DayCountStorage.get("adj_op");
    const savedAdjY = DayCountStorage.get("adj_y");
    const savedAdjM = DayCountStorage.get("adj_m");
    const savedAdjW = DayCountStorage.get("adj_w");
    const savedAdjD = DayCountStorage.get("adj_d");

    setAdjustStartDate(savedAdjustStart || formattedToday);
    setAdjustOp(savedAdjustOp || "add");
    setAdjustYears(savedAdjY ? parseInt(savedAdjY, 10) : 0);
    setAdjustMonths(savedAdjM ? parseInt(savedAdjM, 10) : 0);
    setAdjustWeeks(savedAdjW ? parseInt(savedAdjW, 10) : 0);
    setAdjustDays(savedAdjD ? parseInt(savedAdjD, 10) : 7);

    // Load Milestones
    const savedMilestones = DayCountStorage.get("milestones");
    if (savedMilestones) {
      try {
        setMilestones(JSON.parse(savedMilestones));
      } catch (e) {
        console.error("Failed to parse milestones from storage", e);
      }
    } else {
      const defaultMilestones = [
        {
          id: "1",
          title: "New Year's Day",
          date: `${today.getFullYear() + 1}-01-01`,
        },
        {
          id: "2",
          title: "Summer Solstice",
          date: `${today.getFullYear()}-06-21`,
        }
      ];
      setMilestones(defaultMilestones);
      DayCountStorage.set("milestones", JSON.stringify(defaultMilestones));
    }
  }, []);

  // Save Difference Inputs to LocalStorage
  const handleDiffDateChange = (field: "start" | "end", value: string) => {
    if (field === "start") {
      setStartDate(value);
      DayCountStorage.set("diff_start", value);
    } else if (field === "end") {
      setEndDate(value);
      DayCountStorage.set("diff_end", value);
    }
    setIsBookmarked(false);
  };

  const handleIncludeEndToggle = (value: boolean) => {
    setIncludeEndDate(value);
    DayCountStorage.set("diff_include_end", value ? "true" : "false");
    setIsBookmarked(false);
  };

  const handleDayFilterChange = (value: string) => {
    setDayFilter(value);
    DayCountStorage.set("diff_filter", value);
    setIsBookmarked(false);
  };

  // Save Adjust Inputs to LocalStorage
  const handleAdjustDateChange = (field: "start" | "op", value: string) => {
    if (field === "start") {
      setAdjustStartDate(value);
      DayCountStorage.set("adj_start", value);
    } else if (field === "op") {
      setAdjustOp(value);
      DayCountStorage.set("adj_op", value);
    }
  };

  const handleAdjustValueChange = (unit: "y" | "m" | "w" | "d", val: string | number) => {
    const numericVal = Math.max(0, parseInt(String(val || 0), 10));
    if (unit === "y") {
      setAdjustYears(numericVal);
      DayCountStorage.set("adj_y", numericVal.toString());
    } else if (unit === "m") {
      setAdjustMonths(numericVal);
      DayCountStorage.set("adj_m", numericVal.toString());
    } else if (unit === "w") {
      setAdjustWeeks(numericVal);
      DayCountStorage.set("adj_w", numericVal.toString());
    } else if (unit === "d") {
      setAdjustDays(numericVal);
      DayCountStorage.set("adj_d", numericVal.toString());
    }
  };

  // Reset Adjust values
  const resetAdjustments = () => {
    setAdjustYears(0);
    setAdjustMonths(0);
    setAdjustWeeks(0);
    setAdjustDays(0);
    DayCountStorage.set("adj_y", "0");
    DayCountStorage.set("adj_m", "0");
    DayCountStorage.set("adj_w", "0");
    DayCountStorage.set("adj_d", "0");
  };

  // Perform Calculations
  const diffCalculation = useMemo(() => {
    if (!startDate || !endDate) return null;

    const start = moment(startDate, "YYYY-MM-DD").toDate();
    const end = moment(endDate, "YYYY-MM-DD").toDate();

    let isNegative = false;
    let baseStart = start;
    let baseEnd = end;

    if (start > end) {
      isNegative = true;
      baseStart = end;
      baseEnd = start;
    }

    let totalDays = 0;
    let workingDays = 0;
    let weekendDays = 0;

    const cur = new Date(baseStart);
    const limit = new Date(baseEnd);
    if (includeEndDate) {
      limit.setDate(limit.getDate() + 1);
    }

    while (cur < limit) {
      const day = cur.getDay();
      const isWeekend = day === 0 || day === 6;
      totalDays++;
      if (isWeekend) {
        weekendDays++;
      } else {
        workingDays++;
      }
      cur.setDate(cur.getDate() + 1);
    }

    let displayCount = totalDays;
    if (dayFilter === "weekdays") displayCount = workingDays;
    if (dayFilter === "weekends") displayCount = weekendDays;

    // Detailed Breakdown
    let years = baseEnd.getFullYear() - baseStart.getFullYear();
    let months = baseEnd.getMonth() - baseStart.getMonth();
    let days = baseEnd.getDate() - baseStart.getDate();

    if (days < 0) {
      months--;
      const prevMonth = new Date(baseEnd.getFullYear(), baseEnd.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const totalWeeks = Math.floor(totalDays / 7);
    const remainingDaysInWeek = totalDays % 7;

    return {
      displayCount,
      totalDays,
      workingDays,
      weekendDays,
      isNegative,
      years,
      months,
      days,
      weeks: totalWeeks,
      remainingDays: remainingDaysInWeek,
      hours: totalDays * 24,
      minutes: totalDays * 24 * 60,
      seconds: totalDays * 24 * 60 * 60
    };
  }, [startDate, endDate, includeEndDate, dayFilter]);

  const adjustCalculation = useMemo(() => {
    if (!adjustStartDate) return null;

    const result = moment(adjustStartDate, "YYYY-MM-DD").toDate();
    const sign = adjustOp === "add" ? 1 : -1;

    if (adjustYears) result.setFullYear(result.getFullYear() + adjustYears * sign);
    if (adjustMonths) result.setMonth(result.getMonth() + adjustMonths * sign);

    const extraDays = (adjustWeeks * 7 + adjustDays) * sign;
    if (extraDays) result.setDate(result.getDate() + extraDays);

    const relativeStr = () => {
      const parts = [];
      if (adjustYears) parts.push(`${adjustYears} year${adjustYears > 1 ? "s" : ""}`);
      if (adjustMonths) parts.push(`${adjustMonths} month${adjustMonths > 1 ? "s" : ""}`);
      if (adjustWeeks) parts.push(`${adjustWeeks} week${adjustWeeks > 1 ? "s" : ""}`);
      if (adjustDays) parts.push(`${adjustDays} day${adjustDays > 1 ? "s" : ""}`);
      if (parts.length === 0) return "0 days";
      return parts.join(", ");
    };

    return {
      formattedDate: moment(result).format("dddd, MMMM D, YYYY"),
      relativeText: `${adjustOp === "add" ? "Plus" : "Minus"} ${relativeStr()}`
    };
  }, [adjustStartDate, adjustOp, adjustYears, adjustMonths, adjustWeeks, adjustDays]);

  // Saved Milestones Calculations
  const processedMilestones = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return milestones.map((item) => {
      const target = moment(item.date, "YYYY-MM-DD").toDate();
      target.setHours(0, 0, 0, 0);

      const diffTime = target.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      return {
        ...item,
        daysDifference: diffDays,
        isFuture: diffDays > 0,
        isToday: diffDays === 0
      };
    }).sort((a, b) => Math.abs(a.daysDifference) - Math.abs(b.daysDifference));
  }, [milestones]);

  // Actions for Milestones
  const handleAddMilestone = (title: string, date: string) => {
    if (!title || !date) return;
    const newMilestone = {
      id: Date.now().toString(),
      title,
      date
    };
    const updated = [...milestones, newMilestone];
    setMilestones(updated);
    DayCountStorage.set("milestones", JSON.stringify(updated));
    setNewMilestoneTitle("");
    setNewMilestoneDate("");
  };

  const handleDeleteMilestone = (id: string) => {
    const updated = milestones.filter(item => item.id !== id);
    setMilestones(updated);
    DayCountStorage.set("milestones", JSON.stringify(updated));
  };

  // Add current calculation as a milestone
  const handleBookmarkCalculation = () => {
    if (!bookmarkTitle.trim() || !endDate) return;
    const newMilestone = {
      id: Date.now().toString(),
      title: bookmarkTitle.trim(),
      date: endDate
    };
    const updated = [...milestones, newMilestone];
    setMilestones(updated);
    DayCountStorage.set("milestones", JSON.stringify(updated));
    setBookmarkTitle("");
    setIsBookmarked(true);
    setTimeout(() => setIsBookmarked(false), 3000);
  };

  return (
    <PageContext.Provider value={{ activeItem }}>
      <Layout title="Day Count Calculator">
        <div className="max-w-4xl mx-auto">
          <PageHeader title="Day Count Calculator" description="Calculate date differences, add or subtract periods, and save counters for deadlines and milestones." />

          {/* Navigation Tabs */}
          <div className="flex flex-wrap bg-slate-200/60 p-1.5 rounded-2xl mb-8 border border-slate-300/30">
            {[
              { id: "difference", name: "Duration Calculator", icon: CalendarRange },
              { id: "adjust", name: "Adjust Date", icon: RefreshCw },
              { id: "milestones", name: "Saved Milestones", icon: Bookmark }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <Button variant="segment"
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  selected={isActive}
                  aria-pressed={isActive}
                  grow
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <Icon className="w-4 h-4" />
                    {tab.name}
                  </span>
                </Button>
              );
            })}
          </div>

          {/* Tab Contents */}
          <div className="relative">
            <AnimatePresence mode="wait">
              {activeTab === "difference" && (
                <motion.div
                  key="difference"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <Grid columns={3} gap="lg">
                    {/* Inputs */}
                    <Card className="md:col-span-1 space-y-5 flex flex-col justify-between" padding="md">
                      <Stack gap="lg">
                        <Text as="h2" variant="heading">Options</Text>

                        <DatePicker
                          label="Start Date"
                          value={startDate}
                          onChange={(val) => handleDiffDateChange("start", val)}
                        />

                        <DatePicker
                          label="End Date"
                          value={endDate}
                          onChange={(val) => handleDiffDateChange("end", val)}
                        />

                        <div className="space-y-1.5">
                          <Label >Include End Date</Label>
                          <Label >
                            <Input
                              type="checkbox"
                              checked={includeEndDate}
                              onChange={(e) => handleIncludeEndToggle(e.target.checked)}

                            />
                            <div className="text-xs">
                              <Text variant="body" tone="default">Add end date (+1 day)</Text>
                              <Text variant="body" tone="muted">Include target day in the total count</Text>
                            </div>
                          </Label>
                        </div>

                        <Field label={<>Day Exclusion</>}>

                          <Select
                            value={dayFilter}
                            onChange={(e) => handleDayFilterChange(e.target.value)}

                          >
                            <option value="all">All calendar days</option>
                            <option value="weekdays">Working days only (Mon - Fri)</option>
                            <option value="weekends">Weekend days only (Sat - Sun)</option>
                          </Select>
                        </Field>
                      </Stack>

                      {/* Bookmark Section */}
                      {endDate && (
                        <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 bg-slate-50/50 p-3 rounded-2xl">
                          <Label >Save Calculation</Label>
                          <div className="flex gap-2">
                            <Input
                              type="text"
                              placeholder="Title (e.g. Vacation)"
                              value={bookmarkTitle}
                              onChange={(e) => setBookmarkTitle(e.target.value)}
                              grow
                            />
                            <Button variant="primary"
                              onClick={handleBookmarkCalculation}
                              disabled={!bookmarkTitle.trim()}

                            >
                              {isBookmarked ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  Saved
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" />
                                  Add
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      )}
                    </Card>

                    {/* Results Display */}
                    <div className="md:col-span-2 space-y-6">
                      {diffCalculation ? (
                        <>
                          {/* Giant Counter Display */}
                          <Card className="relative flex flex-col items-center justify-center min-h-[200px]" padding="md">
                            <div className="absolute top-0 left-0 w-full h-1.5 bg-lime-400" />

                            <motion.span
                              key={`${diffCalculation.displayCount}-${dayFilter}`}
                              initial={{ scale: 0.85, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="text-7xl sm:text-8xl font-black text-slate-900 tracking-tighter"
                            >
                              {diffCalculation.displayCount}
                            </motion.span>

                            <span className="mt-2 text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                              <Sparkles className="w-4 h-4 text-lime-500" />
                              {dayFilter === "all" && "Total Calendar Days"}
                              {dayFilter === "weekdays" && "Total Working Days"}
                              {dayFilter === "weekends" && "Total Weekend Days"}
                            </span>

                            {diffCalculation.isNegative && (
                              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lime-50 border border-lime-200 text-lime-700 text-xs font-medium">
                                <Info className="w-3.5 h-3.5" />
                                Note: Start date was after end date (Absolute difference shown)
                              </div>
                            )}
                          </Card>

                          {/* Breakdown Grid */}
                          <Grid columns={2} gap="md">
                            {/* Breakdown Option 1 */}
                            <Panel padding="md" title={<>Calendar Breakdown</>}>

                              <Stack gap="xs">
                                <div className="flex justify-between items-baseline py-1 border-b border-slate-50">
                                  <span className="text-sm text-slate-500">Years</span>
                                  <span className="font-bold text-slate-800 text-lg">{diffCalculation.years}</span>
                                </div>
                                <div className="flex justify-between items-baseline py-1 border-b border-slate-50">
                                  <span className="text-sm text-slate-500">Months</span>
                                  <span className="font-bold text-slate-800 text-lg">{diffCalculation.months}</span>
                                </div>
                                <div className="flex justify-between items-baseline py-1">
                                  <span className="text-sm text-slate-500">Days</span>
                                  <span className="font-bold text-slate-800 text-lg">{diffCalculation.days}</span>
                                </div>
                              </Stack>
                            </Panel>

                            {/* Breakdown Option 2 */}
                            <Panel padding="md" title={<>Alt Breakdown</>}>

                              <Stack gap="xs">
                                <div className="flex justify-between items-baseline py-1 border-b border-slate-50">
                                  <span className="text-sm text-slate-500">Weeks & Days</span>
                                  <span className="font-semibold text-slate-800">
                                    {diffCalculation.weeks}w {diffCalculation.remainingDays}d
                                  </span>
                                </div>
                                <div className="flex justify-between items-baseline py-1 border-b border-slate-50">
                                  <span className="text-sm text-slate-500">Total Hours</span>
                                  <span className="font-semibold text-slate-800">{diffCalculation.hours.toLocaleString()} h</span>
                                </div>
                                <div className="flex justify-between items-baseline py-1">
                                  <span className="text-sm text-slate-500">Total Minutes</span>
                                  <span className="font-semibold text-slate-800 text-sm truncate max-w-[140px]">{diffCalculation.minutes.toLocaleString()} m</span>
                                </div>
                              </Stack>
                            </Panel>
                          </Grid>
                        </>
                      ) : (
                        <Card><EmptyState title="Choose your dates" description="Choose valid starting and ending dates to calculate the difference." icon={<Calendar />} /></Card>
                      )}
                    </div>
                  </Grid>
                </motion.div>
              )}

              {activeTab === "adjust" && (
                <motion.div
                  key="adjust"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <Grid columns={3} gap="lg">
                    {/* Control Panel */}
                    <Card className="space-y-6" padding="md">
                      <div>
                        <Text as="h2" variant="heading">Adjust Value</Text>
                      </div>

                      <DatePicker
                        label="Start Date"
                        value={adjustStartDate}
                        onChange={(val) => handleAdjustDateChange("start", val)}
                      />

                      <div className="space-y-1.5">
                        <Label >Operation</Label>
                        <div className="flex bg-slate-100 p-1 rounded-xl">
                          <Button variant="segment" size="sm"
                            onClick={() => handleAdjustDateChange("op", "add")}
                            selected={adjustOp === "add"}
                            aria-pressed={adjustOp === "add"}
                            grow
                          >
                            Add (+1)
                          </Button>
                          <Button variant="segment" size="sm"
                            onClick={() => handleAdjustDateChange("op", "subtract")}
                            selected={adjustOp === "subtract"}
                            aria-pressed={adjustOp === "subtract"}
                            grow
                          >
                            Subtract (-1)
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-3.5">
                        <Label >Values to Adjust</Label>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-slate-500 uppercase">Years</span>
                            <Input
                              type="number"
                              min="0"
                              value={adjustYears || ""}
                              onChange={(e) => handleAdjustValueChange("y", e.target.value)}
                              placeholder="0"

                            />
                          </div>

                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-slate-500 uppercase">Months</span>
                            <Input
                              type="number"
                              min="0"
                              value={adjustMonths || ""}
                              onChange={(e) => handleAdjustValueChange("m", e.target.value)}
                              placeholder="0"

                            />
                          </div>

                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-slate-500 uppercase">Weeks</span>
                            <Input
                              type="number"
                              min="0"
                              value={adjustWeeks || ""}
                              onChange={(e) => handleAdjustValueChange("w", e.target.value)}
                              placeholder="0"

                            />
                          </div>

                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-slate-500 uppercase">Days</span>
                            <Input
                              type="number"
                              min="0"
                              value={adjustDays || ""}
                              onChange={(e) => handleAdjustValueChange("d", e.target.value)}
                              placeholder="0"

                            />
                          </div>
                        </div>

                        <Button variant="secondary"
                          onClick={resetAdjustments}
                          fullWidth
                        >
                          Clear adjustments
                        </Button>
                      </div>
                    </Card>

                    {/* Target Date Output & Presets */}
                    <div className="md:col-span-2 space-y-6">
                      {/* Giant Target Display */}
                      {adjustCalculation ? (
                        <Card className="flex flex-col justify-center min-h-[180px] relative" padding="md">
                          <div className="absolute top-0 left-0 w-full h-1.5 bg-lime-400" />
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">{adjustCalculation.relativeText}</span>
                          <Text as="h3" variant="heading">{adjustCalculation.formattedDate}</Text>
                        </Card>
                      ) : (
                        <Card><EmptyState title="Choose a starting date" description="Then add or subtract a period to see the target date." icon={<Calendar />} /></Card>
                      )}

                      {/* Quick Presets Grid */}
                      <Panel padding="md" title={<><Clock className="w-4 h-4 text-lime-500" />Quick Adjustment Presets
                        </>}>


                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {[
                            { name: "+1 Week", action: () => { resetAdjustments(); handleAdjustValueChange("d", 7); setAdjustOp("add"); } },
                            { name: "+30 Days", action: () => { resetAdjustments(); handleAdjustValueChange("d", 30); setAdjustOp("add"); } },
                            { name: "+90 Days", action: () => { resetAdjustments(); handleAdjustValueChange("d", 90); setAdjustOp("add"); } },
                            { name: "+1 Year", action: () => { resetAdjustments(); handleAdjustValueChange("y", 1); setAdjustOp("add"); } },
                            { name: "-1 Week", action: () => { resetAdjustments(); handleAdjustValueChange("d", 7); setAdjustOp("subtract"); } },
                            { name: "-30 Days", action: () => { resetAdjustments(); handleAdjustValueChange("d", 30); setAdjustOp("subtract"); } },
                            { name: "-90 Days", action: () => { resetAdjustments(); handleAdjustValueChange("d", 90); setAdjustOp("subtract"); } },
                            { name: "-1 Year", action: () => { resetAdjustments(); handleAdjustValueChange("y", 1); setAdjustOp("subtract"); } },
                          ].map((preset, index) => (
                            <Button variant="option" size="sm"
                              key={index}
                              onClick={preset.action}
                            >
                              {preset.name}
                            </Button>
                          ))}
                        </div>
                      </Panel>
                    </div>
                  </Grid>
                </motion.div>
              )}

              {activeTab === "milestones" && (
                <motion.div
                  key="milestones"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  {/* Create New Milestone form */}
                  <Panel padding="md" title={<><Plus className="w-5 h-5 text-lime-500" />Add Custom Date Tracker
                    </>}>


                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                      <Field label={<>Milestone Name</>}>

                        <Input
                          type="text"
                          placeholder="e.g. Wedding Anniversary"
                          value={newMilestoneTitle}
                          onChange={(e) => setNewMilestoneTitle(e.target.value)}

                        />
                      </Field>

                      <DatePicker
                        label="Target Date"
                        value={newMilestoneDate}
                        onChange={(val) => setNewMilestoneDate(val)}
                      />

                      <Button variant="primary"
                        onClick={() => handleAddMilestone(newMilestoneTitle, newMilestoneDate)}
                        disabled={!newMilestoneTitle.trim() || !newMilestoneDate}

                      >
                        <Plus className="w-4 h-4" />
                        Create Tracker
                      </Button>
                    </div>
                  </Panel>

                  {/* Milestones Listing */}
                  <Grid columns={2} gap="md">
                    {processedMilestones.length > 0 ? (
                      processedMilestones.map((item) => {
                        const daysAbs = Math.abs(item.daysDifference);
                        const displayDate = moment(item.date, "YYYY-MM-DD").format("MMM D, YYYY");

                        return (
                          <motion.div
                            key={item.id}
                            layout
                            className="group relative bg-white border border-slate-200 rounded-3xl p-5 shadow-sm hover:shadow-md hover:border-lime-500/30 transition-all overflow-hidden flex flex-col justify-between"
                          >
                            <div className={`absolute top-0 left-0 w-1.5 h-full ${
                              item.isToday ? "bg-emerald-500" : item.isFuture ? "bg-lime-500" : "bg-lime-500"
                            }`} />

                            <div className="pl-2.5">
                              <div className="flex justify-between items-start gap-2 mb-2">
                                <Text as="h3" variant="heading" >{item.title}</Text>
                                <div className="shrink-0 flex gap-1.5">
                                  {item.isToday ? (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 text-[10px] font-extrabold uppercase">Today</span>
                                  ) : item.isFuture ? (
                                    <span className="px-2 py-0.5 rounded-full bg-lime-50 border border-lime-200 text-lime-600 text-[10px] font-extrabold uppercase">Countdown</span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-full bg-lime-50 border border-lime-200 text-lime-600 text-[10px] font-extrabold uppercase">Countup</span>
                                  )}
                                </div>
                              </div>

                              <span className="text-xs text-slate-500 font-semibold block mb-4 flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                {displayDate}
                              </span>

                              <div className="flex items-baseline gap-1.5">
                                <span className={`text-4xl font-black tracking-tight ${
                                  item.isToday ? "text-emerald-600" : item.isFuture ? "text-lime-600" : "text-lime-600"
                                }`}>
                                  {daysAbs}
                                </span>
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                                  {item.isToday ? "days" : item.isFuture ? "days left" : "days ago"}
                                </span>
                              </div>
                            </div>

                            <Button variant="danger" size="icon"
                              onClick={() => handleDeleteMilestone(item.id)}

                              title="Delete tracker"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </motion.div>
                        );
                      })
                    ) : (
                      <Card className="col-span-full"><EmptyState title="No saved counters yet" description="Create one above to track a deadline or milestone." icon={<Bookmark />} /></Card>
                    )}
                  </Grid>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </Layout>
    </PageContext.Provider>
  );
}
