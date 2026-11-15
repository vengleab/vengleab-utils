import { Card, Field, MetricCard, PageHeader, Stack, StatsGrid, Grid, EmptyState } from '../../components/ui';
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Banknote, Receipt, DollarSign } from "lucide-react";
import FormatNumber from "format-number";
import InputMast from "../../components/InputMask";
import Layout from "../../components/Layout";
import PageContext from "../../contexts/page";
import { PAGE } from "../../constants/PageURL";

const DollarFormatter = FormatNumber({ prefix: "$ ", round: 2 });

export default function CambodiaGrossSalary() {
  const [net, setNetSalary] = useState(0);
  const [exchangeRate, setExchangeRate] = useState(4000);

  function calculateGrossSalary(netSalary: number) {
    if (Number.isNaN(netSalary) || netSalary <= 0 || exchangeRate <= 0) {
      return 0;
    }

    const brackets = [
      { limit: 1500000 / exchangeRate, rate: 0 },
      { limit: 2000000 / exchangeRate, rate: 0.05 },
      { limit: 8500000 / exchangeRate, rate: 0.1 },
      { limit: 12500000 / exchangeRate, rate: 0.15 },
      { limit: Infinity, rate: 0.2 }
    ];

    let cumulativeTax = 0;
    let lastNetMax = 0;
    let prevLimit = 0;
    for (let i = 0; i < brackets.length; i += 1) {
      const { limit, rate } = brackets[i];
      const currentRangeTaxable = (limit - prevLimit) * rate;
      const updatedCumulativeTax = currentRangeTaxable + cumulativeTax;
      const currentNetMax = limit - updatedCumulativeTax;

      if (
        netSalary > lastNetMax &&
        (netSalary <= currentNetMax || limit === Infinity)
      ) {
        const currentTaxable = (netSalary - lastNetMax) / (1 - rate);
        return currentTaxable + prevLimit;
      }

      prevLimit = limit;
      cumulativeTax = updatedCumulativeTax;
      lastNetMax = currentNetMax;
    }
    return 0;
  }

  const grossSalary = calculateGrossSalary(net);


  return (
    <PageContext.Provider value={{ activeItem: PAGE.KH_SALARY_TAX_CALCULATOR }}>
      <Layout title="Cambodia Gross Salary">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <PageHeader title="Cambodia Gross Salary" description="Calculate Gross Salary from your expected Net Salary (Reverse Tax)." />

          <Grid variant="calculator">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card variant="accented">

                <Stack gap="lg">
                  <Field htmlFor="net-salary" label="Expected Net Salary">
                    <InputMast
                      id="net-salary"
                      mask={{ prefix: "$ ", allowDecimal: true }}
                      onChange={setNetSalary}
                      value={net}
                      placeholder="Amount you expect from your employer"
                    />
                  </Field>

                  <Field htmlFor="exchange-rate" label="Exchange Rate" error={exchangeRate <= 0 ? "Enter an exchange rate greater than zero." : undefined}>
                    <InputMast
                      id="exchange-rate"
                      mask={{ prefix: "KHR " }}
                      value={exchangeRate || 0}
                      onChange={setExchangeRate}
                      placeholder="Exchange Rate"
                    />
                  </Field>
                </Stack>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div aria-live="polite">
              {exchangeRate <= 0 ? <Card><EmptyState title="Enter a valid exchange rate" description="Choose an exchange rate greater than zero to calculate salary and tax." /></Card> : net <= 0 ? <Card><EmptyState title="Your salary estimate will appear here" description="Enter a salary amount to see the estimate." /></Card> : <StatsGrid columns={2}>
                <MetricCard
                  featured
                  wide
                  icon={<Banknote />}
                  label="Gross Salary"
                  value={
                    !Number.isNaN(grossSalary)
                      ? DollarFormatter(grossSalary)
                      : "--"
                  }
                />
                <MetricCard
                  icon={<Receipt />}
                  label="Total Tax"
                  value={
                    !Number.isNaN(net) && !Number.isNaN(grossSalary)
                      ? DollarFormatter(grossSalary - net)
                      : "--"
                  }
                />
                <MetricCard
                  icon={<DollarSign />}
                  label="Net Salary"
                  value={!Number.isNaN(net) ? DollarFormatter(net) : "--"}

                />
              </StatsGrid>}
              </div>
            </motion.div>
          </Grid>
        </motion.div>
      </Layout>
    </PageContext.Provider>
  );
}
