import { Badge, Card, Field, MetricCard, PageHeader, Select, Stack, Grid, InputGroup, Panel, EmptyState, Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '../../components/ui';
import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  PiggyBank,
  DollarSign,
  Calendar as CalendarIcon,
  TrendingUp,
  Coins
} from "lucide-react";
import moment from "moment";
import FormatNumber from "format-number";
import Layout from "../../components/Layout";
import PageContext from "../../contexts/page";
import { PAGE } from "../../constants/PageURL";
import InputMask from "../../components/InputMask";
import DatePicker from "../../components/DatePicker";

const RATE_TERM = {
  YEARLY: "yearly",
  MONTHLY: "monthly"
};

const PERIOD_UNIT = {
  YEARS: "years",
  MONTHS: "months"
};

const INTEREST_PAYOUT = {
  END_OF_MONTH: "end_of_month",
  END_OF_MATURITY: "end_of_maturity"
};

const DollarFormatter = FormatNumber({ prefix: "$ ", round: 2 });

function getTotalMonths(period: number | undefined, periodUnit: string) {
  if (!period || Number.isNaN(Number(period))) return 0;
  const numericPeriod = Number(period);
  return periodUnit === PERIOD_UNIT.MONTHS
    ? Math.round(numericPeriod)
    : Math.round(numericPeriod * 12);
}

function getMonthlyRate(rate: number | undefined, rateTerm: string) {
  if (!rate || Number.isNaN(Number(rate))) return 0;
  const numericRate = Number(rate);
  return (rateTerm === RATE_TERM.MONTHLY ? numericRate : numericRate / 12) / 100;
}

function toOrdinalNumber(number: number) {
  switch (number) {
    case 1:
      return "1st";
    case 2:
      return "2nd";
    case 3:
      return "3rd";
    default:
      return `${number}th`;
  }
}

function generateSavingsSchedule({
  initialDeposit = 0,
  monthlyDeposit = 0,
  monthlyRate = 0,
  totalMonths = 0,
  interestPayout = INTEREST_PAYOUT.END_OF_MONTH
}) {
  const initDep = Number(initialDeposit) || 0;
  const mDep = Number(monthlyDeposit) || 0;
  const mRate = Number(monthlyRate) || 0;
  const months = Number(totalMonths) || 0;

  if (months <= 0 || (initDep <= 0 && mDep <= 0)) {
    return [];
  }

  const schedule = [];
  let accumulatedInterest = 0;

  if (interestPayout === INTEREST_PAYOUT.END_OF_MONTH) {
    // Interest calculated & compounded monthly
    let currentBalance = initDep;
    for (let month = 1; month <= months; month++) {
      const startBalance = currentBalance;
      const interestEarned = startBalance * mRate;
      currentBalance = startBalance + mDep + interestEarned;
      accumulatedInterest += interestEarned;

      schedule.push({
        month,
        startBalance,
        deposit: mDep,
        interestEarned,
        totalInterest: accumulatedInterest,
        endBalance: currentBalance
      });
    }
  } else {
    // Interest paid at end of maturity (simple interest on deposited principal)
    let currentPrincipal = initDep;
    for (let month = 1; month <= months; month++) {
      const startBalance = currentPrincipal + accumulatedInterest;
      const interestEarned = currentPrincipal * mRate;
      currentPrincipal += mDep;
      accumulatedInterest += interestEarned;
      const endBalance = currentPrincipal + accumulatedInterest;

      schedule.push({
        month,
        startBalance,
        deposit: mDep,
        interestEarned,
        totalInterest: accumulatedInterest,
        endBalance
      });
    }
  }

  return schedule;
}


export default function SavingsPlanCalculator() {
  const [initialDeposit, setInitialDeposit] = useState<number | undefined>();
  const [monthlyDeposit, setMonthlyDeposit] = useState<number | undefined>();
  const [rate, setRate] = useState<number | undefined>();
  const [rateTerm, setRateTerm] = useState(RATE_TERM.YEARLY);
  const [period, setPeriod] = useState<number | undefined>();
  const [periodUnit, setPeriodUnit] = useState(PERIOD_UNIT.YEARS);
  const [interestPayout, setInterestPayout] = useState(INTEREST_PAYOUT.END_OF_MONTH);
  const [startDate, setStartDate] = useState(new Date());

  const totalMonths = getTotalMonths(period, periodUnit);
  const monthlyRate = getMonthlyRate(rate, rateTerm);

  const guidance = totalMonths > 1200 ? "Choose a savings period of 100 years or less." : "Enter an initial or monthly deposit and a savings period to see your projected balance.";
  const schedule = totalMonths <= 1200 ? generateSavingsSchedule({
    initialDeposit,
    monthlyDeposit,
    monthlyRate,
    totalMonths,
    interestPayout
  }) : [];

  const lastRow = schedule.length > 0 ? schedule[schedule.length - 1] : null;
  const totalBalance = lastRow ? lastRow.endBalance : null;
  const totalInterest = lastRow ? lastRow.totalInterest : null;
  const totalDeposited = schedule.length > 0
    ? (Number(initialDeposit) || 0) + (Number(monthlyDeposit) || 0) * totalMonths
    : null;

  return (
    <PageContext.Provider value={{ activeItem: PAGE.SAVINGS_PLAN }}>
      <Layout title="Savings Plan Calculator">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <PageHeader title="Monthly Deposit Savings Plan Calculator" description="Calculate future wealth, compound interest growth, and monthly deposit investment schedules." />

          <Stack gap="xl">
            <Grid columns={2} gap="lg">
              <Card variant="accented">
                <Stack gap="lg">
                  <Field label="Initial Deposit / Starting Balance" htmlFor="initial-deposit">
                    <InputMask id="initial-deposit" mask={{ prefix: "$ ", allowDecimal: true }} value={initialDeposit} onChange={setInitialDeposit} placeholder="Optional lump sum starting amount" />
                  </Field>
                  <Field label="Monthly Deposit Amount" htmlFor="monthly-deposit" help="Deposits are made at the end of each month, after interest is calculated.">
                    <InputMask id="monthly-deposit" mask={{ prefix: "$ ", allowDecimal: true }} value={monthlyDeposit} onChange={setMonthlyDeposit} placeholder="Regular amount saved every month" />
                  </Field>
                  <Field label="Interest Rate (%)" htmlFor="interest-rate">
                    <InputGroup>
                      <InputMask id="interest-rate" mask={{ suffix: " %", allowDecimal: true }} value={rate} onChange={setRate} placeholder="Interest rate" />
                      <Select aria-label="Interest rate frequency" value={rateTerm} onChange={(e) => setRateTerm(e.target.value)}>
                        <option value={RATE_TERM.YEARLY}>YEARLY</option>
                        <option value={RATE_TERM.MONTHLY}>MONTHLY</option>
                      </Select>
                    </InputGroup>
                  </Field>
                  <Field label="Savings Period" htmlFor="savings-period" error={totalMonths > 1200 ? guidance : undefined}>
                    <InputGroup>
                      <InputMask id="savings-period" value={period} onChange={setPeriod} placeholder="Total duration" mask={{ suffix: ` ${periodUnit}`, allowDecimal: true }} />
                      <Select aria-label="Savings period unit" value={periodUnit} onChange={(e) => setPeriodUnit(e.target.value)}>
                        <option value={PERIOD_UNIT.YEARS}>YEARS</option>
                        <option value={PERIOD_UNIT.MONTHS}>MONTHS</option>
                      </Select>
                    </InputGroup>
                  </Field>
                  <Field label="Interest Payment" htmlFor="interest-payment">
                    <Select id="interest-payment" value={interestPayout} onChange={(e) => setInterestPayout(e.target.value)}>
                      <option value={INTEREST_PAYOUT.END_OF_MONTH}>End of Month</option>
                      <option value={INTEREST_PAYOUT.END_OF_MATURITY}>End of Maturity</option>
                    </Select>
                  </Field>
                  <DatePicker label="Start Date (Optional)" value={startDate} onChange={(val) => setStartDate(val ? new Date(val) : new Date())} />
                </Stack>
              </Card>
              <Stack>
                <MetricCard featured icon={<PiggyBank />} label="Estimated future balance" value={totalBalance !== null ? DollarFormatter(totalBalance) : undefined} description={totalBalance === null ? guidance : undefined} />
                <Grid columns={2}>
                  <MetricCard icon={<Coins />} label="Total Principal Deposited" value={totalDeposited !== null ? DollarFormatter(totalDeposited) : "--"} />
                  <MetricCard icon={<TrendingUp />} label="Total Interest Earned" value={totalInterest !== null ? DollarFormatter(totalInterest) : "--"} />
                  <MetricCard icon={<CalendarIcon />} label="Total Months" value={totalMonths > 0 && schedule.length > 0 ? `${totalMonths} months` : "--"} />
                  <MetricCard icon={<DollarSign />} label="Monthly Deposit" value={monthlyDeposit ? DollarFormatter(monthlyDeposit) : "--"} />
                </Grid>
              </Stack>
            </Grid>
            <Panel title="Savings Growth Schedule" icon={<PiggyBank />} actions={<Badge>{schedule.length} Months</Badge>}>
              {schedule.length ? (
                <Table>
                    <TableHead>
                      <TableRow>{["# Month", "Date", "Start Balance", "Monthly Deposit", "Interest Earned", "Total Interest", "Ending Balance"].map(label => <TableHeader key={label}>{label}</TableHeader>)}</TableRow>
                    </TableHead>
                    <TableBody>
                      <TableRow>
                        <TableCell>Starting balance</TableCell>
                        <TableCell>{moment(startDate).format("DD MMM YYYY")}</TableCell>
                        <TableCell>{DollarFormatter(Number(initialDeposit) || 0)}</TableCell>
                        <TableCell>{DollarFormatter(0)}</TableCell>
                        <TableCell>{DollarFormatter(0)}</TableCell>
                        <TableCell>{DollarFormatter(0)}</TableCell>
                        <TableCell>{DollarFormatter(Number(initialDeposit) || 0)}</TableCell>
                      </TableRow>
                      {schedule.map((row, idx) => (
                        <TableRow key={idx}>
                          <TableCell>{toOrdinalNumber(row.month)} ({toOrdinalNumber(Math.ceil(row.month / 12))} year)</TableCell>
                          <TableCell>{moment(startDate).add(idx + 1, "months").format("DD MMM YYYY")}</TableCell>
                          <TableCell>{DollarFormatter(row.startBalance)}</TableCell>
                          <TableCell>{DollarFormatter(row.deposit)}</TableCell>
                          <TableCell>{DollarFormatter(row.interestEarned)}</TableCell>
                          <TableCell>{DollarFormatter(row.totalInterest)}</TableCell>
                          <TableCell>{DollarFormatter(row.endBalance)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
              ) : <EmptyState title="Build your savings schedule" description={guidance} icon={<CalendarIcon />} />}
            </Panel>
          </Stack>
        </motion.div>
      </Layout>
    </PageContext.Provider>
  );
}
