import { Card, Field, InputGroup, MetricCard, PageHeader, Select, Stack, StatsGrid, Grid, Panel, Badge, EmptyState, DataTable, TableHead, TableBody, TableRow, TableHeader, TableCell } from '../../components/ui';
import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Calculator,
  Calendar as CalendarIcon,
  TrendingUp,
  PieChart
} from "lucide-react";
import moment from "moment";
import FormatNumber from "format-number";
import Layout from "../../components/Layout";
import PageContext from "../../contexts/page";
import { PAGE } from "../../constants/PageURL";
import InputMast from "../../components/InputMask";
import DatePicker from "../../components/DatePicker";

const TERM = {
  MONTHLY: "month",
  YEARLY: "year"
};
const DollarFormatter = FormatNumber({ prefix: "$ ", round: 2 });

function EMICalculator({ principle, monthlyRate, totalMonths }: { principle: number; monthlyRate: number; totalMonths: number }) {
  if (monthlyRate === 0) return principle / totalMonths;
  return (
    ((principle ?? NaN) * monthlyRate * (1 + monthlyRate) ** totalMonths) /
    ((1 + monthlyRate) ** totalMonths - 1)
  );
}

function getTotalMonths(period: number, term: string) {
  return term === TERM.MONTHLY ? period : period * 12;
}

function getMonthRate(rate: number, term: string) {
  return term === TERM.MONTHLY ? rate : rate / 12;
}

function toOrdinalNumber(number: number) {
  switch (number) {
    case 1:
      return "1st";
    case 2:
      return "2nd";
    default:
      return `${number}th`;
  }
}

function generatePaymentTable({ principle, emi, monthlyRate, totalMonths }: { principle: number; emi: number; monthlyRate: number; totalMonths: number }) {
  let remain = principle;
  const table = [];
  for (let month = 0; month < totalMonths; month++) {
    const interest = remain * monthlyRate;
    const row = {
      principle: remain,
      remain: (remain -= emi - interest),
      interest
    };
    table.push(row);
  }
  return table;
}


export default function LoadCalculator() {
  const [principle, setPrinciple] = useState<number>();
  const [rate, setRate] = useState<number>();
  const [period, setPeriod] = useState<number>();
  const [term, setTerm] = useState(TERM.YEARLY);
  const totalMonths = getTotalMonths(period ?? NaN, term);
  const monthlyRate = getMonthRate(rate ?? NaN, term) / 100;
  const emi = EMICalculator({ principle: principle ?? NaN, monthlyRate, totalMonths });
  const [startPayingDate, setStartPayingDate] = useState(new Date());

  const validInputs = principle !== undefined && principle > 0 && rate !== undefined && rate >= 0 && Number.isInteger(totalMonths) && totalMonths > 0 && totalMonths <= 1200 && Number.isFinite(emi);
  const guidance = totalMonths > 1200 ? "Choose a period of 100 years or less." : totalMonths > 0 && !Number.isInteger(totalMonths) ? "Choose a period that resolves to whole months." : "Enter a loan amount, interest rate, and period to see your monthly payment.";
  const schedule =
    validInputs
      ? generatePaymentTable({
          principle,
          monthlyRate,
          emi,
          totalMonths
        })
      : [];

  return (
    <PageContext.Provider value={{ activeItem: PAGE.LOAN_CALCULATOR }}>
      <Layout title="Loan Calculator">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <PageHeader title="EMI Loan Calculator" description="EMI (Equated monthly installment) Calculator for Home Loan, Car Loan & Personal Loan" />

          <Grid variant="calculator">
            {/* Inputs Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card variant="accented">

                <Stack gap="lg">
                  <Field htmlFor="principal" label="Principal (loan amount)">
                    <InputMast
                      id="principal"
                      mask={{ prefix: "$ ", allowDecimal: true }}
                      value={principle}
                      onChange={setPrinciple}
                      placeholder="Amount you take from Finance institute"
                    />
                  </Field>

                  <Field htmlFor="interest-rate" label="Interest rate (%)">
                    <InputGroup>
                      <InputMast
                        id="interest-rate"
                        mask={{ prefix: "", suffix: " %", allowDecimal: true }}
                        value={rate}
                        onChange={setRate}
                        placeholder="Year / Monthly Rate"
                      />
                      <Select
                        aria-label="Rate and loan period unit"
                        value={term}
                        onChange={e => setTerm(e.target.value)}
                      >
                        <option value={TERM.YEARLY}>YEARLY</option>
                        <option value={TERM.MONTHLY}>MONTHLY</option>
                      </Select>
                    </InputGroup>
                  </Field>

                  <Field htmlFor="loan-period" label="Loan period" error={period !== undefined && (totalMonths > 1200 || (totalMonths > 0 && !Number.isInteger(totalMonths))) ? guidance : undefined}>
                    <InputMast
                      id="loan-period"
                      value={period}
                      onChange={setPeriod}
                      placeholder="Total Period"
                      mask={{
                        prefix: "",
                        suffix: ` ${term}`,
                        allowDecimal: true
                      }}
                    />
                  </Field>

                  <DatePicker
                    label="Start date"
                    value={startPayingDate}
                    onChange={val => setStartPayingDate(val ? new Date(val) : new Date())}
                  />
                </Stack>
              </Card>
            </motion.div>

            {/* Summary Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <StatsGrid columns={2}>
                <MetricCard featured wide label="Estimated monthly payment" value={validInputs ? DollarFormatter(emi) : "Enter loan details"} description={!validInputs ? guidance : undefined} />
                <MetricCard
                  icon={<CalendarIcon />}
                  label="Total months"
                  value={
                    validInputs
                      ? totalMonths.toString()
                      : "--"
                  }
                />
                <MetricCard
                  icon={<TrendingUp />}
                  label="Total Interest"
                  value={
                    validInputs
                      ? DollarFormatter(
                          schedule.reduce((acc, row) => acc + row.interest, 0)
                        )
                      : "--"
                  }
                />
                <MetricCard
                  icon={<PieChart />}
                  label="Total Payment (Principal + Interest)"
                  value={
                    validInputs
                      ? DollarFormatter(totalMonths * emi)
                      : "--"
                  }
                  wide
                />
              </StatsGrid>
            </motion.div>
          </Grid>

          {/* Table Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8"
          >
            <Panel title="Amortization schedule" icon={<Calculator />} actions={<Badge>{schedule.length} payments</Badge>}>
              <DataTable density="compact">
                <TableHead>
                  <TableRow>
                    <TableHeader># No (payment)</TableHeader>
                    <TableHeader>Date</TableHeader>
                    <TableHeader>Remaining</TableHeader>
                    <TableHeader>Monthly payment</TableHeader>
                    <TableHeader>Principle</TableHeader>
                    <TableHeader>Interest</TableHeader>
                    <TableHeader>Remain Balance</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {schedule.length > 0 ? (
                    schedule.map((row, idx) => (
                      <TableRow
                        key={idx}
                      >
                        <TableCell>
                          {toOrdinalNumber(idx + 1)} (
                          {toOrdinalNumber(Math.ceil((idx + 1) / 12))} year)
                        </TableCell>
                        <TableCell>
                          {moment(startPayingDate)
                            .add(idx, "months")
                            .format("DD MMM YYYY")}
                        </TableCell>
                        <TableCell>
                          {DollarFormatter(row.principle)}
                        </TableCell>
                        <TableCell>
                          {DollarFormatter(emi)}
                        </TableCell>
                        <TableCell>
                          {DollarFormatter(emi - row.interest)}
                        </TableCell>
                        <TableCell>
                          {DollarFormatter(row.interest)}
                        </TableCell>
                        <TableCell>
                          {DollarFormatter(row.remain)}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                      >
                        <EmptyState title="No payments to show" description={guidance} />
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </DataTable>
            </Panel>
          </motion.div>
        </motion.div>
      </Layout>
    </PageContext.Provider>
  );
}
