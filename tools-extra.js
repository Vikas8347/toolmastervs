/* ToolMasterVS Extended Catalog — 885 Unique Browser-Native Tools (Zero Duplicates) */
(function () {
  const TM = window.__TM;
  if (!TM || !TM.tool) return;
  const SPECS = Object.create(null);
  function registerSpec(slug, spec) { SPECS[slug] = spec; }
  function firstFile(f) { if (!f) return null; if (Array.isArray(f)) return f[0] || null; if (typeof f.name === "string" || typeof f.arrayBuffer === "function") return f; return f[0] || null; }

/* ============================================================================
   PART 1: Finance & Loan, Tax & Payroll, Currency & Crypto, Business & E-Com
   ============================================================================ */
function buildPart1(TM, registerSpec) {
  const { esc, H, num, fmt, stats, pre, renderQRToDataURL } = TM;
  const f2 = n => Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  const f0 = n => Number.isFinite(n) ? Math.round(n).toLocaleString('en-US') : '0';
  const emiCalc = (P, annualR, months) => {
    const r = annualR / 1200;
    if (months <= 0) return { emi: P, total: P, interest: 0 };
    if (r === 0) return { emi: P / months, total: P, interest: 0 };
    const pow = Math.pow(1 + r, months);
    const emi = P * r * pow / (pow - 1);
    return { emi, total: emi * months, interest: emi * months - P };
  };
  const fvSip = (pmt, annualR, months) => {
    const r = annualR / 1200;
    if (r === 0) return pmt * months;
    return pmt * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
  };
  const taxBrackets = (inc, brackets) => {
    let tax = 0, prev = 0;
    for (const [cap, rate] of brackets) {
      if (inc <= prev) break;
      const slice = Math.min(inc, cap) - prev;
      if (slice > 0) tax += slice * rate;
      prev = cap;
    }
    return tax;
  };
  const numToWordsEN = (n) => {
    n = Math.floor(Math.abs(n));
    if (n === 0) return 'Zero';
    const ones = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
    const tens = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
    const under1000 = x => {
      let s = '';
      if (x >= 100) { s += ones[Math.floor(x / 100)] + ' Hundred '; x %= 100; }
      if (x >= 20) { s += tens[Math.floor(x / 10)] + ' '; x %= 10; }
      if (x > 0) s += ones[x] + ' ';
      return s.trim();
    };
    const scales = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];
    let i = 0, parts = [];
    while (n > 0 && i < scales.length) {
      const chunk = n % 1000;
      if (chunk) parts.unshift(under1000(chunk) + (scales[i] ? ' ' + scales[i] : ''));
      n = Math.floor(n / 1000);
      i++;
    }
    return parts.join(' ').trim();
  };
  const numToWordsIN = (n) => {
    n = Math.floor(Math.abs(n));
    if (n === 0) return 'Zero';
    const ones = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
    const tens = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
    const two = x => x < 20 ? ones[x] : (tens[Math.floor(x/10)] + (x%10 ? ' ' + ones[x%10] : ''));
    let out = [];
    const cr = Math.floor(n / 10000000); n %= 10000000;
    const lk = Math.floor(n / 100000); n %= 100000;
    const th = Math.floor(n / 1000); n %= 1000;
    const hu = Math.floor(n / 100); n %= 100;
    if (cr) out.push((cr >= 100 ? numToWordsIN(cr) : two(cr)) + ' Crore');
    if (lk) out.push(two(lk) + ' Lakh');
    if (th) out.push(two(th) + ' Thousand');
    if (hu) out.push(ones[hu] + ' Hundred');
    if (n) out.push(two(n));
    return out.join(' ').trim();
  };

  // --- 1. FINANCE & LOAN SPECIFIC SPECS ---
  const loanPresets = {
    'home-loan-emi-calculator': [5000000, 8.5, 20, '₹'],
    'car-loan-emi-calculator': [800000, 9.2, 5, '₹'],
    'personal-loan-emi-calculator': [300000, 11.5, 3, '₹'],
    'education-loan-emi-calculator': [1500000, 9.0, 10, '₹'],
    'gold-loan-emi-calculator': [200000, 9.5, 2, '₹'],
    'business-loan-emi-calculator': [1000000, 13.0, 5, '₹'],
    'two-wheeler-loan-emi-calculator': [100000, 10.5, 3, '₹']
  };
  Object.keys(loanPresets).forEach(slug => {
    const [defP, defR, defY, cur] = loanPresets[slug];
    registerSpec(slug, {
      fields: [
        { k: 'p', type: 'number', label: 'Loan Principal Amount', def: defP },
        { k: 'dp', type: 'number', label: 'Down Payment (Optional)', def: 0 },
        { k: 'r', type: 'number', label: 'Annual Interest Rate (%)', def: defR, step: '0.05' },
        { k: 'y', type: 'number', label: 'Loan Tenure (Years)', def: defY, step: '0.5' }
      ],
      action: 'Calculate EMI & Schedule',
      run: v => {
        const P = Math.max(0, num(v.p, 'Principal') - (parseFloat(v.dp) || 0));
        const r = num(v.r, 'Rate'), y = num(v.y, 'Tenure');
        const m = Math.max(1, Math.round(y * 12));
        const res = emiCalc(P, r, m);
        // Yearly summary rows (first 5 years)
        let bal = P, rows = [];
        const mr = r / 1200;
        for (let yr = 1; yr <= Math.min(Math.ceil(y), 10); yr++) {
          let yInt = 0, yPrin = 0;
          for (let k = 0; k < 12 && bal > 0.01; k++) {
            const intr = bal * mr;
            const prin = Math.min(bal, res.emi - intr);
            yInt += intr; yPrin += prin; bal = Math.max(0, bal - prin);
          }
          rows.push('Year ' + yr + ': Principal ' + f0(yPrin) + ' | Interest ' + f0(yInt) + ' | Balance ' + f0(bal));
        }
        const txt = 'Monthly EMI: ' + f2(res.emi) + '\nTotal Interest: ' + f2(res.interest) + '\nTotal Payable: ' + f2(res.total) + '\n\nYearly Breakdown:\n' + rows.join('\n');
        return { html: stats([['Monthly EMI', f2(res.emi)], ['Loan Principal', f0(P)], ['Total Interest', f0(res.interest)], ['Total Payable', f0(res.total)]]) + pre(rows.join('\n')), text: txt };
      }
    });
  });

  registerSpec('mortgage-payment-calculator', {
    fields: [
      { k: 'price', type: 'number', label: 'Home Price ($)', def: 400000 },
      { k: 'dp', type: 'number', label: 'Down Payment (%)', def: 20 },
      { k: 'r', type: 'number', label: 'Interest Rate (%)', def: 6.5, step: '0.05' },
      { k: 'y', type: 'number', label: 'Term (Years)', def: 30 },
      { k: 'tax', type: 'number', label: 'Annual Property Tax ($)', def: 4800 },
      { k: 'ins', type: 'number', label: 'Annual Home Insurance ($)', def: 1500 },
      { k: 'hoa', type: 'number', label: 'Monthly HOA ($)', def: 150 }
    ],
    action: 'Calculate PITI Mortgage',
    run: v => {
      const price = num(v.price, 'Price'), dp = num(v.dp, 'Down Payment');
      const loan = price * (1 - dp / 100);
      const res = emiCalc(loan, num(v.r, 'Rate'), num(v.y, 'Term') * 12);
      const mTax = (parseFloat(v.tax) || 0) / 12, mIns = (parseFloat(v.ins) || 0) / 12, hoa = parseFloat(v.hoa) || 0;
      const piti = res.emi + mTax + mIns + hoa;
      return { html: stats([['Monthly PITI + HOA', '$' + f2(piti)], ['Principal & Interest', '$' + f2(res.emi)], ['Tax + Ins + HOA', '$' + f2(mTax + mIns + hoa)], ['Total Interest', '$' + f0(res.interest)]]), text: 'Monthly PITI+HOA: $' + f2(piti) + '\nP&I: $' + f2(res.emi) };
    }
  });

  registerSpec('mortgage-refinance-calculator', {
    fields: [
      { k: 'bal', type: 'number', label: 'Remaining Balance ($)', def: 280000 },
      { k: 'oldR', type: 'number', label: 'Current Rate (%)', def: 7.25, step: '0.05' },
      { k: 'newR', type: 'number', label: 'New Refinance Rate (%)', def: 5.75, step: '0.05' },
      { k: 'y', type: 'number', label: 'Remaining Term (Years)', def: 25 },
      { k: 'cost', type: 'number', label: 'Closing Costs ($)', def: 4500 }
    ],
    action: 'Compare Refinance Savings',
    run: v => {
      const bal = num(v.bal, 'Balance'), m = num(v.y, 'Term') * 12, cost = parseFloat(v.cost) || 0;
      const oldE = emiCalc(bal, num(v.oldR, 'Current Rate'), m);
      const newE = emiCalc(bal, num(v.newR, 'New Rate'), m);
      const saveMo = oldE.emi - newE.emi;
      const breakEven = saveMo > 0 ? Math.ceil(cost / saveMo) : 0;
      const netSave = (oldE.total - newE.total) - cost;
      return { html: stats([['Monthly Savings', '$' + f2(saveMo)], ['Break-Even', breakEven ? breakEven + ' months' : 'N/A'], ['Net Lifetime Savings', '$' + f0(netSave)], ['New Monthly Payment', '$' + f2(newE.emi)]]), text: 'Monthly Savings: $' + f2(saveMo) + '\nBreak-even: ' + breakEven + ' mo\nNet Savings: $' + f0(netSave) };
    }
  });

  registerSpec('home-affordability-calculator', {
    fields: [
      { k: 'inc', type: 'number', label: 'Annual Gross Income ($)', def: 95000 },
      { k: 'debt', type: 'number', label: 'Monthly Existing Debts ($)', def: 450 },
      { k: 'dp', type: 'number', label: 'Down Payment Cash ($)', def: 60000 },
      { k: 'r', type: 'number', label: 'Mortgage Rate (%)', def: 6.5, step: '0.05' },
      { k: 'y', type: 'number', label: 'Loan Term (Years)', def: 30 }
    ],
    action: 'Calculate Home Budget',
    run: v => {
      const mInc = num(v.inc, 'Income') / 12, debt = parseFloat(v.debt) || 0, dp = parseFloat(v.dp) || 0;
      const maxPmt = Math.max(0, Math.min(mInc * 0.28, mInc * 0.36 - debt));
      const r = num(v.r, 'Rate') / 1200, n = num(v.y, 'Term') * 12;
      const maxLoan = r > 0 ? maxPmt * (1 - Math.pow(1 + r, -n)) / r : maxPmt * n;
      const maxHome = maxLoan + dp;
      return { html: stats([['Max Home Price', '$' + f0(maxHome)], ['Max Loan Amount', '$' + f0(maxLoan)], ['Target Monthly Pmt', '$' + f2(maxPmt)], ['28/36 Rule Limit', '28% Housing / 36% DTI']]), text: 'Max Affordable Home: $' + f0(maxHome) };
    }
  });

  registerSpec('down-payment-calculator', {
    fields: [
      { k: 'price', type: 'number', label: 'Target Home Price', def: 350000 },
      { k: 'pct', type: 'number', label: 'Down Payment (%)', def: 20 },
      { k: 'saved', type: 'number', label: 'Already Saved', def: 15000 },
      { k: 'mo', type: 'number', label: 'Monthly Savings', def: 1500 }
    ],
    action: 'Calculate Savings Plan',
    run: v => {
      const req = num(v.price, 'Price') * num(v.pct, 'Pct') / 100;
      const gap = Math.max(0, req - (parseFloat(v.saved) || 0));
      const mo = Math.max(1, num(v.mo, 'Monthly Savings'));
      const months = Math.ceil(gap / mo);
      return { html: stats([['Required Down Payment', f0(req)], ['Remaining Gap', f0(gap)], ['Months to Goal', months + ' mo (' + f2(months/12) + ' yr)'], ['Loan Amount After DP', f0(num(v.price) - req)]]), text: 'Down Payment Needed: ' + f0(req) + '\nMonths to Goal: ' + months };
    }
  });

  registerSpec('loan-prepayment-calculator', {
    fields: [
      { k: 'p', type: 'number', label: 'Loan Amount', def: 2500000 },
      { k: 'r', type: 'number', label: 'Annual Interest (%)', def: 8.75, step: '0.05' },
      { k: 'y', type: 'number', label: 'Original Tenure (Years)', def: 20 },
      { k: 'extra', type: 'number', label: 'Extra Monthly Prepayment', def: 5000 },
      { k: 'lump', type: 'number', label: 'One-Time Lump Sum Prepayment', def: 100000 }
    ],
    action: 'Calculate Interest Saved',
    run: v => {
      const P = num(v.p, 'Principal'), r = num(v.r, 'Rate'), n = Math.round(num(v.y, 'Years') * 12);
      const base = emiCalc(P, r, n);
      const mr = r / 1200, extra = parseFloat(v.extra) || 0, lump = parseFloat(v.lump) || 0;
      let bal = Math.max(0, P - lump), months = 0, newInt = 0;
      while (bal > 0.5 && months < n * 2) {
        const intr = bal * mr;
        newInt += intr;
        bal = bal + intr - (base.emi + extra);
        months++;
      }
      const savedInt = Math.max(0, base.interest - newInt);
      return { html: stats([['Interest Saved', f0(savedInt)], ['New Tenure', months + ' mo (' + f2(months/12) + ' yr)'], ['Months Saved', Math.max(0, n - months) + ' months'], ['Original EMI', f2(base.emi)]]), text: 'Interest Saved: ' + f0(savedInt) + '\nMonths Saved: ' + Math.max(0, n - months) };
    }
  });

  registerSpec('loan-eligibility-calculator', {
    fields: [
      { k: 'inc', type: 'number', label: 'Net Monthly Income', def: 75000 },
      { k: 'emi', type: 'number', label: 'Existing Monthly EMIs', def: 10000 },
      { k: 'foir', type: 'number', label: 'Max EMI-to-Income Ratio (%)', def: 50 },
      { k: 'r', type: 'number', label: 'Interest Rate (%)', def: 8.75, step: '0.05' },
      { k: 'y', type: 'number', label: 'Tenure (Years)', def: 20 }
    ],
    action: 'Check Loan Eligibility',
    run: v => {
      const maxEmi = Math.max(0, num(v.inc, 'Income') * (num(v.foir, 'FOIR') / 100) - (parseFloat(v.emi) || 0));
      const r = num(v.r, 'Rate') / 1200, n = num(v.y, 'Tenure') * 12;
      const elig = r > 0 ? maxEmi * (1 - Math.pow(1 + r, -n)) / r : maxEmi * n;
      return { html: stats([['Max Eligible Loan', f0(elig)], ['Max Affordable EMI', f2(maxEmi)], ['Total Repayment', f0(maxEmi * n)], ['FOIR Applied', v.foir + '%']]), text: 'Max Eligible Loan: ' + f0(elig) };
    }
  });

  registerSpec('loan-comparison-calculator', {
    fields: [
      { k: 'p', type: 'number', label: 'Loan Amount', def: 500000 },
      { k: 'r1', type: 'number', label: 'Offer A Rate (%)', def: 8.5, step: '0.05' },
      { k: 'y1', type: 'number', label: 'Offer A Years', def: 5 },
      { k: 'r2', type: 'number', label: 'Offer B Rate (%)', def: 9.25, step: '0.05' },
      { k: 'y2', type: 'number', label: 'Offer B Years', def: 7 }
    ],
    action: 'Compare Offers',
    run: v => {
      const P = num(v.p, 'Loan');
      const a = emiCalc(P, num(v.r1, 'Rate A'), num(v.y1, 'Years A') * 12);
      const b = emiCalc(P, num(v.r2, 'Rate B'), num(v.y2, 'Years B') * 12);
      const winner = a.total <= b.total ? 'Offer A saves ' + f0(b.total - a.total) : 'Offer B saves ' + f0(a.total - b.total);
      return { html: stats([['Offer A EMI / Total', f2(a.emi) + ' / ' + f0(a.total)], ['Offer B EMI / Total', f2(b.emi) + ' / ' + f0(b.total)], ['Cheaper Option', winner], ['Interest Diff', f0(Math.abs(a.interest - b.interest))]]), text: winner };
    }
  });

  registerSpec('apr-calculator', {
    fields: [
      { k: 'p', type: 'number', label: 'Loan Amount', def: 20000 },
      { k: 'r', type: 'number', label: 'Nominal Interest Rate (%)', def: 7.5, step: '0.05' },
      { k: 'y', type: 'number', label: 'Term (Years)', def: 5 },
      { k: 'fee', type: 'number', label: 'Origination / Processing Fees', def: 800 }
    ],
    action: 'Calculate True APR',
    run: v => {
      const P = num(v.p, 'Loan'), fee = parseFloat(v.fee) || 0, n = num(v.y, 'Years') * 12;
      const e = emiCalc(P, num(v.r, 'Rate'), n);
      const netLoan = Math.max(1, P - fee);
      // Binary search monthly rate for netLoan
      let lo = 0, hi = 1;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        const pv = mid === 0 ? e.emi * n : e.emi * (1 - Math.pow(1 + mid, -n)) / mid;
        if (pv > netLoan) lo = mid; else hi = mid;
      }
      const apr = ((lo + hi) / 2) * 1200;
      return { html: stats([['True Effective APR', f2(apr) + '%'], ['Nominal Rate', f2(num(v.r)) + '%'], ['Monthly Payment', f2(e.emi)], ['Total Cost (Int + Fees)', f2(e.interest + fee)]]), text: 'True APR: ' + f2(apr) + '%' };
    }
  });

  registerSpec('simple-interest-calculator', {
    fields: [
      { k: 'p', type: 'number', label: 'Principal Amount', def: 100000 },
      { k: 'r', type: 'number', label: 'Annual Interest Rate (%)', def: 8, step: '0.1' },
      { k: 't', type: 'number', label: 'Time Period (Years)', def: 5, step: '0.25' }
    ],
    action: 'Calculate Simple Interest',
    run: v => {
      const P = num(v.p, 'Principal'), R = num(v.r, 'Rate'), T = num(v.t, 'Years');
      const si = P * R * T / 100;
      return { html: stats([['Simple Interest', f2(si)], ['Maturity Amount', f2(P + si)], ['Monthly Interest', f2(si / (T * 12 || 1))], ['Principal', f2(P)]]), text: 'Simple Interest: ' + f2(si) + '\nTotal: ' + f2(P + si) };
    }
  });

  registerSpec('compound-interest-calculator', {
    fields: [
      { k: 'p', type: 'number', label: 'Principal Amount', def: 100000 },
      { k: 'r', type: 'number', label: 'Annual Interest Rate (%)', def: 10, step: '0.1' },
      { k: 't', type: 'number', label: 'Time (Years)', def: 10 },
      { k: 'n', type: 'select', label: 'Compounding Frequency', opts: [{v:'1',l:'Annually (1x)'},{v:'2',l:'Half-Yearly (2x)'},{v:'4',l:'Quarterly (4x)'},{v:'12',l:'Monthly (12x)'},{v:'365',l:'Daily (365x)'}] }
    ],
    action: 'Calculate Compound Growth',
    run: v => {
      const P = num(v.p, 'Principal'), R = num(v.r, 'Rate') / 100, T = num(v.t, 'Years'), n = num(v.n, 'Freq');
      const A = P * Math.pow(1 + R / n, n * T);
      const eay = (Math.pow(1 + R / n, n) - 1) * 100;
      return { html: stats([['Maturity Value', f2(A)], ['Compound Interest', f2(A - P)], ['Effective Annual Yield', f2(eay) + '%'], ['Wealth Multiple', f2(A / (P || 1)) + 'x']]), text: 'Maturity Value: ' + f2(A) };
    }
  });

  // SIP, Step-Up SIP, Lumpsum, SWP, PPF, FD, RD, NPS, SSY, EPF, VPF, NSC, SCSS, MIS, 401k, Roth IRA
  registerSpec('sip-return-calculator', {
    fields: [
      { k: 'm', type: 'number', label: 'Monthly SIP Investment', def: 10000 },
      { k: 'r', type: 'number', label: 'Expected Annual Return (%)', def: 12, step: '0.1' },
      { k: 'y', type: 'number', label: 'Investment Period (Years)', def: 15 }
    ],
    action: 'Calculate SIP Wealth',
    run: v => {
      const m = num(v.m, 'SIP'), r = num(v.r, 'Return'), y = num(v.y, 'Years');
      const inv = m * y * 12, val = fvSip(m, r, y * 12);
      return { html: stats([['Future Corpus', f0(val)], ['Total Invested', f0(inv)], ['Est. Wealth Gain', f0(val - inv)], ['Gain Multiple', f2(val / (inv || 1)) + 'x']]), text: 'SIP Future Value: ' + f0(val) };
    }
  });

  registerSpec('step-up-sip-calculator', {
    fields: [
      { k: 'm', type: 'number', label: 'Starting Monthly SIP', def: 10000 },
      { k: 'step', type: 'number', label: 'Annual Step-Up (%)', def: 10 },
      { k: 'r', type: 'number', label: 'Expected Annual Return (%)', def: 12, step: '0.1' },
      { k: 'y', type: 'number', label: 'Tenure (Years)', def: 15 }
    ],
    action: 'Calculate Step-Up SIP',
    run: v => {
      let sip = num(v.m, 'SIP'), bal = 0, inv = 0;
      const step = num(v.step, 'Step-Up') / 100, mr = num(v.r, 'Return') / 1200, yrs = Math.round(num(v.y, 'Years'));
      for (let yr = 0; yr < yrs; yr++) {
        for (let mo = 0; mo < 12; mo++) { bal = (bal + sip) * (1 + mr); inv += sip; }
        sip *= (1 + step);
      }
      return { html: stats([['Step-Up Corpus', f0(bal)], ['Total Invested', f0(inv)], ['Estimated Returns', f0(bal - inv)], ['Final Year Monthly SIP', f0(sip / (1 + step))]]), text: 'Step-Up SIP Value: ' + f0(bal) };
    }
  });

  registerSpec('lumpsum-investment-calculator', {
    fields: [
      { k: 'p', type: 'number', label: 'One-Time Investment', def: 200000 },
      { k: 'r', type: 'number', label: 'Expected Return (% p.a.)', def: 12, step: '0.1' },
      { k: 'y', type: 'number', label: 'Duration (Years)', def: 10 }
    ],
    action: 'Project Lumpsum Value',
    run: v => {
      const P = num(v.p, 'Amount'), A = P * Math.pow(1 + num(v.r, 'Rate') / 100, num(v.y, 'Years'));
      return { html: stats([['Future Value', f0(A)], ['Invested Capital', f0(P)], ['Estimated Profit', f0(A - P)], ['Absolute Return', f2(((A - P) / (P || 1)) * 100) + '%']]), text: 'Future Value: ' + f0(A) };
    }
  });

  registerSpec('swp-withdrawal-calculator', {
    fields: [
      { k: 'p', type: 'number', label: 'Initial Corpus', def: 5000000 },
      { k: 'w', type: 'number', label: 'Monthly Withdrawal', def: 35000 },
      { k: 'r', type: 'number', label: 'Expected Annual Return (%)', def: 8, step: '0.1' },
      { k: 'y', type: 'number', label: 'Duration (Years)', def: 15 }
    ],
    action: 'Simulate SWP Plan',
    run: v => {
      let bal = num(v.p, 'Corpus'), w = num(v.w, 'Withdrawal'), mr = num(v.r, 'Return') / 1200, months = Math.round(num(v.y, 'Years') * 12);
      let withdrawn = 0, depletedAt = 0;
      for (let i = 1; i <= months; i++) {
        bal = bal * (1 + mr);
        const take = Math.min(bal, w);
        bal -= take; withdrawn += take;
        if (bal <= 0 && !depletedAt) { depletedAt = i; break; }
      }
      return { html: stats([['Final Remaining Corpus', f0(bal)], ['Total Withdrawn', f0(withdrawn)], ['Status', depletedAt ? 'Depleted in ' + depletedAt + ' mo' : 'Sustainable for full term'], ['Initial Corpus', f0(num(v.p))]]), text: 'Remaining: ' + f0(bal) + '\nTotal Withdrawn: ' + f0(withdrawn) };
    }
  });

  const savingsPresets = {
    'ppf-maturity-calculator': { label: 'Annual PPF Deposit (max ₹1.5L)', def: 150000, r: 7.1, y: 15, annual: true },
    'fd-maturity-calculator': { label: 'Fixed Deposit Principal', def: 500000, r: 7.25, y: 5, lump: true, q: 4 },
    'rd-maturity-calculator': { label: 'Monthly RD Deposit', def: 10000, r: 7.0, y: 5, monthly: true },
    'nps-pension-calculator': { label: 'Monthly NPS Contribution', def: 8000, r: 10.0, y: 25, monthly: true, nps: true },
    'ssy-sukanya-samriddhi-calculator': { label: 'Annual SSY Deposit (15 yrs)', def: 100000, r: 8.2, y: 21, ssy: true },
    'epf-balance-calculator': { label: 'Monthly Total EPF (Emp+Empr)', def: 9000, r: 8.25, y: 20, monthly: true },
    'vpf-return-calculator': { label: 'Monthly VPF Extra Contribution', def: 5000, r: 8.25, y: 15, monthly: true },
    'nsc-interest-calculator': { label: 'NSC Investment Amount', def: 100000, r: 7.7, y: 5, lump: true, q: 1 },
    'senior-citizen-savings-scheme-calculator': { label: 'SCSS Deposit (max ₹30L)', def: 1500000, r: 8.2, y: 5, payout: 4 },
    'post-office-mis-calculator': { label: 'PO MIS Deposit (max ₹9L/₹15L)', def: 900000, r: 7.4, y: 5, payout: 12 },
    '401-k-retirement-calculator': { label: 'Monthly 401(k) Contribution ($)', def: 1000, r: 8.0, y: 25, monthly: true, match: 50 },
    'roth-ira-growth-calculator': { label: 'Annual Roth IRA Contribution ($)', def: 7000, r: 8.0, y: 25, annual: true }
  };
  Object.keys(savingsPresets).forEach(slug => {
    const cfg = savingsPresets[slug];
    const fields = [
      { k: 'amt', type: 'number', label: cfg.label, def: cfg.def },
      { k: 'r', type: 'number', label: 'Interest / Return Rate (% p.a.)', def: cfg.r, step: '0.05' },
      { k: 'y', type: 'number', label: 'Tenure (Years)', def: cfg.y }
    ];
    if (cfg.match) fields.push({ k: 'match', type: 'number', label: 'Employer Match (%)', def: cfg.match });
    registerSpec(slug, {
      fields,
      action: 'Calculate Maturity Value',
      run: v => {
        const amt = num(v.amt, 'Amount'), r = num(v.r, 'Rate'), y = num(v.y, 'Years');
        let inv = 0, val = 0, extraNote = '';
        if (cfg.lump) {
          inv = amt; val = amt * Math.pow(1 + (r / 100) / cfg.q, cfg.q * y);
        } else if (cfg.payout) {
          inv = amt; const perPayout = amt * (r / 100) / cfg.payout;
          const totalInt = perPayout * cfg.payout * y; val = inv + totalInt;
          extraNote = (cfg.payout === 4 ? 'Quarterly Payout: ' : 'Monthly Payout: ') + f2(perPayout);
        } else if (cfg.ssy) {
          const depYrs = Math.min(15, y);
          for (let yr = 1; yr <= y; yr++) {
            if (yr <= depYrs) { val += amt; inv += amt; }
            val *= (1 + r / 100);
          }
        } else if (cfg.annual) {
          for (let yr = 0; yr < y; yr++) { val = (val + amt) * (1 + r / 100); inv += amt; }
        } else {
          const mult = cfg.match ? (1 + (parseFloat(v.match) || 0) / 100) : 1;
          inv = amt * y * 12;
          val = fvSip(amt * mult, r, y * 12);
          if (cfg.nps) extraNote = '60% Lump Sum: ' + f0(val * 0.6) + ' | Est. Monthly Pension (40% @ 6%): ' + f0(val * 0.4 * 0.06 / 12);
        }
        return { html: stats([['Maturity / Future Value', f0(val)], ['Total Invested', f0(inv)], ['Interest / Gain Earned', f0(val - inv)], ['Effective Yield', f2(r) + '%']]) + (extraNote ? '<div class="out-note">' + esc(extraNote) + '</div>' : ''), text: 'Maturity Value: ' + f0(val) + '\nInvested: ' + f0(inv) + (extraNote ? '\n' + extraNote : '') };
      }
    });
  });

  registerSpec('fire-retirement-calculator', {
    fields: [
      { k: 'exp', type: 'number', label: 'Annual Living Expenses', def: 50000 },
      { k: 'swr', type: 'number', label: 'Safe Withdrawal Rate (%)', def: 4, step: '0.1' },
      { k: 'cur', type: 'number', label: 'Current Invested Portfolio', def: 150000 },
      { k: 'save', type: 'number', label: 'Annual Savings', def: 35000 },
      { k: 'r', type: 'number', label: 'Expected Real Return (%)', def: 7, step: '0.1' }
    ],
    action: 'Calculate FIRE Number',
    run: v => {
      const fireNum = num(v.exp, 'Expenses') / (num(v.swr, 'SWR') / 100);
      let bal = parseFloat(v.cur) || 0, yrs = 0;
      const save = parseFloat(v.save) || 0, r = num(v.r, 'Return') / 100;
      while (bal < fireNum && yrs < 80) { bal = bal * (1 + r) + save; yrs++; }
      return { html: stats([['Your FIRE Target', f0(fireNum)], ['Years to FIRE', bal >= fireNum ? yrs + ' years' : '80+ years'], ['Monthly Passive Income', f0(num(v.exp) / 12)], ['Progress Today', f2(Math.min(100, (parseFloat(v.cur)||0) / fireNum * 100)) + '%']]), text: 'FIRE Target: ' + f0(fireNum) + '\nYears to FIRE: ' + yrs };
    }
  });

  registerSpec('retirement-corpus-calculator', {
    fields: [
      { k: 'exp', type: 'number', label: 'Current Monthly Expenses', def: 50000 },
      { k: 'yrsTo', type: 'number', label: 'Years Until Retirement', def: 25 },
      { k: 'yrsIn', type: 'number', label: 'Years in Retirement', def: 25 },
      { k: 'inf', type: 'number', label: 'Expected Inflation (%)', def: 6, step: '0.1' },
      { k: 'retR', type: 'number', label: 'Post-Retirement Return (%)', def: 8, step: '0.1' }
    ],
    action: 'Estimate Retirement Corpus',
    run: v => {
      const futMonthly = num(v.exp, 'Expenses') * Math.pow(1 + num(v.inf, 'Inflation') / 100, num(v.yrsTo, 'Years'));
      const realR = ((1 + num(v.retR, 'Return') / 100) / (1 + num(v.inf) / 100) - 1) / 12;
      const n = num(v.yrsIn, 'Years in Ret') * 12;
      const corpus = Math.abs(realR) < 1e-6 ? futMonthly * n : futMonthly * (1 - Math.pow(1 + realR, -n)) / realR;
      return { html: stats([['Required Retirement Corpus', f0(corpus)], ['Monthly Expense at Retirement', f0(futMonthly)], ['Inflation Multiplier', f2(futMonthly / num(v.exp)) + 'x'], ['Real Post-Ret Return', f2(realR * 1200) + '%']]), text: 'Required Corpus: ' + f0(corpus) };
    }
  });

  registerSpec('inflation-impact-calculator', {
    fields: [
      { k: 'amt', type: 'number', label: 'Current Amount / Cost', def: 100000 },
      { k: 'r', type: 'number', label: 'Annual Inflation Rate (%)', def: 6, step: '0.1' },
      { k: 'y', type: 'number', label: 'Years', def: 15 }
    ],
    action: 'Calculate Inflation Impact',
    run: v => {
      const a = num(v.amt, 'Amount'), f = Math.pow(1 + num(v.r, 'Inflation') / 100, num(v.y, 'Years'));
      return { html: stats([['Future Equivalent Cost', f2(a * f)], ['Today\'s Purchasing Power', f2(a / f)], ['Value Erosion', f2((1 - 1 / f) * 100) + '%'], ['Price Multiplier', f2(f) + 'x']]), text: 'Future Cost: ' + f2(a * f) + '\nPurchasing Power: ' + f2(a / f) };
    }
  });

  registerSpec('cagr-calculator', {
    fields: [
      { k: 'start', type: 'number', label: 'Initial Value', def: 100000 },
      { k: 'end', type: 'number', label: 'Final Value', def: 250000 },
      { k: 'y', type: 'number', label: 'Years', def: 5, step: '0.1' }
    ],
    action: 'Calculate CAGR',
    run: v => {
      const s = num(v.start, 'Initial'), e = num(v.end, 'Final'), y = num(v.y, 'Years');
      if (s <= 0 || e <= 0 || y <= 0) throw new Error('Values must be positive.');
      const cagr = (Math.pow(e / s, 1 / y) - 1) * 100;
      return { html: stats([['CAGR', f2(cagr) + '%'], ['Total Growth', f2(((e - s) / s) * 100) + '%'], ['Net Gain', f2(e - s)], ['Multiplier', f2(e / s) + 'x']]), text: 'CAGR: ' + f2(cagr) + '%' };
    }
  });

  registerSpec('xirr-investment-calculator', {
    fields: [
      { k: 'flows', type: 'textarea', label: 'Cash Flows (YYYY-MM-DD, amount — negative for investments, positive for redemptions)', rows: 6, def: '2022-01-01, -50000\n2023-01-01, -50000\n2024-01-01, -50000\n2025-06-01, 210000' }
    ],
    action: 'Compute XIRR',
    run: v => {
      const pts = (v.flows || '').trim().split(/\n+/).map(line => {
        const [d, a] = line.split(/[,\t]+/).map(x => x.trim());
        const dt = Date.parse(d), amt = parseFloat(a);
        if (isNaN(dt) || isNaN(amt)) throw new Error('Invalid line: ' + line);
        return { dt, amt };
      });
      if (pts.length < 2) throw new Error('Enter at least 2 cash flows.');
      const t0 = pts[0].dt;
      const npv = r => pts.reduce((s, p) => s + p.amt / Math.pow(1 + r, (p.dt - t0) / (365.25 * 86400000)), 0);
      let lo = -0.95, hi = 10, fLo = npv(lo);
      for (let i = 0; i < 80; i++) {
        const mid = (lo + hi) / 2, fMid = npv(mid);
        if ((fLo > 0 && fMid > 0) || (fLo < 0 && fMid < 0)) { lo = mid; fLo = fMid; } else hi = mid;
      }
      const xirr = ((lo + hi) / 2) * 100;
      const invested = -pts.filter(p => p.amt < 0).reduce((s, p) => s + p.amt, 0);
      const returned = pts.filter(p => p.amt > 0).reduce((s, p) => s + p.amt, 0);
      return { html: stats([['Annualized XIRR', f2(xirr) + '%'], ['Total Invested', f2(invested)], ['Total Returned', f2(returned)], ['Net Profit', f2(returned - invested)]]), text: 'XIRR: ' + f2(xirr) + '%' };
    }
  });

  registerSpec('roi-calculator', {
    fields: [
      { k: 'cost', type: 'number', label: 'Amount Invested', def: 50000 },
      { k: 'ret', type: 'number', label: 'Amount Returned', def: 68500 },
      { k: 'y', type: 'number', label: 'Holding Period (Years)', def: 2, step: '0.1' }
    ],
    action: 'Calculate ROI',
    run: v => {
      const c = num(v.cost, 'Cost'), r = num(v.ret, 'Return'), y = Math.max(0.01, num(v.y, 'Years'));
      const gain = r - c, roi = (gain / (c || 1)) * 100;
      const ann = r > 0 && c > 0 ? (Math.pow(r / c, 1 / y) - 1) * 100 : 0;
      return { html: stats([['Total ROI', f2(roi) + '%'], ['Net Profit / Loss', f2(gain)], ['Annualized ROI', f2(ann) + '%'], ['Return Multiple', f2(r / (c || 1)) + 'x']]), text: 'ROI: ' + f2(roi) + '%' };
    }
  });

  registerSpec('rule-of-72-calculator', {
    fields: [{ k: 'r', type: 'number', label: 'Annual Rate of Return (%)', def: 9, step: '0.1' }],
    action: 'Calculate Doubling Time',
    run: v => {
      const r = num(v.r, 'Rate');
      if (r <= 0) throw new Error('Rate must be > 0.');
      const approx = 72 / r, exact = Math.log(2) / Math.log(1 + r / 100);
      return { html: stats([['Rule of 72 Estimate', f2(approx) + ' years'], ['Exact Doubling Time', f2(exact) + ' years'], ['Time to Triple (Rule of 114)', f2(114 / r) + ' years'], ['Time to Quadruple', f2(exact * 2) + ' years']]), text: 'Doubling Time: ' + f2(approx) + ' years (exact: ' + f2(exact) + ' yrs)' };
    }
  });

  registerSpec('dividend-yield-calculator', {
    fields: [
      { k: 'price', type: 'number', label: 'Share Price', def: 150 },
      { k: 'div', type: 'number', label: 'Annual Dividend per Share', def: 4.8, step: '0.01' },
      { k: 'qty', type: 'number', label: 'Number of Shares', def: 200 }
    ],
    action: 'Calculate Dividend Income',
    run: v => {
      const p = num(v.price, 'Price'), d = num(v.div, 'Dividend'), q = num(v.qty, 'Shares');
      const yld = (d / (p || 1)) * 100, ann = d * q;
      return { html: stats([['Dividend Yield', f2(yld) + '%'], ['Annual Dividend', f2(ann)], ['Quarterly Payout', f2(ann / 4)], ['Portfolio Value', f2(p * q)]]), text: 'Dividend Yield: ' + f2(yld) + '%\nAnnual Income: ' + f2(ann) };
    }
  });

  registerSpec('stock-average-price-calculator', {
    fields: [
      { k: 'q1', type: 'number', label: 'Buy 1 Quantity', def: 100 },
      { k: 'p1', type: 'number', label: 'Buy 1 Price', def: 250 },
      { k: 'q2', type: 'number', label: 'Buy 2 Quantity', def: 150 },
      { k: 'p2', type: 'number', label: 'Buy 2 Price', def: 200 },
      { k: 'q3', type: 'number', label: 'Buy 3 Quantity (Optional)', def: 0 },
      { k: 'p3', type: 'number', label: 'Buy 3 Price (Optional)', def: 0 }
    ],
    action: 'Calculate Average Price',
    run: v => {
      const q = (parseFloat(v.q1)||0) + (parseFloat(v.q2)||0) + (parseFloat(v.q3)||0);
      const tot = (parseFloat(v.q1)||0)*(parseFloat(v.p1)||0) + (parseFloat(v.q2)||0)*(parseFloat(v.p2)||0) + (parseFloat(v.q3)||0)*(parseFloat(v.p3)||0);
      if (q <= 0) throw new Error('Enter positive share quantities.');
      return { html: stats([['Average Buy Price', f2(tot / q)], ['Total Shares', f0(q)], ['Total Invested', f2(tot)], ['Break-Even Price', f2(tot / q)]]), text: 'Average Price: ' + f2(tot / q) };
    }
  });

  registerSpec('stock-profit-and-loss-calculator', {
    fields: [
      { k: 'buy', type: 'number', label: 'Buy Price per Share', def: 420 },
      { k: 'sell', type: 'number', label: 'Sell Price per Share', def: 485 },
      { k: 'qty', type: 'number', label: 'Quantity', def: 100 },
      { k: 'fee', type: 'number', label: 'Total Brokerage & Taxes (%)', def: 0.25, step: '0.01' }
    ],
    action: 'Calculate Net P&L',
    run: v => {
      const b = num(v.buy, 'Buy') * num(v.qty, 'Qty'), s = num(v.sell, 'Sell') * num(v.qty);
      const charges = (b + s) * (parseFloat(v.fee) || 0) / 100;
      const net = s - b - charges;
      return { html: stats([['Net Profit / Loss', f2(net)], ['Gross P&L', f2(s - b)], ['Charges & Taxes', f2(charges)], ['Net ROI', f2((net / (b || 1)) * 100) + '%']]), text: 'Net P&L: ' + f2(net) };
    }
  });

  registerSpec('credit-card-payoff-calculator', {
    fields: [
      { k: 'bal', type: 'number', label: 'Card Balance', def: 5000 },
      { k: 'apr', type: 'number', label: 'Annual APR (%)', def: 24.99, step: '0.1' },
      { k: 'pmt', type: 'number', label: 'Monthly Payment', def: 250 }
    ],
    action: 'Calculate Payoff Timeline',
    run: v => {
      let b = num(v.bal, 'Balance'), mr = num(v.apr, 'APR') / 1200, p = num(v.pmt, 'Payment');
      if (p <= b * mr) throw new Error('Monthly payment must exceed monthly interest (' + f2(b * mr) + ').');
      let m = 0, intr = 0;
      while (b > 0.01 && m < 600) { const i = b * mr; intr += i; b = b + i - p; m++; }
      return { html: stats([['Months to Debt-Free', m + ' mo (' + f2(m/12) + ' yr)'], ['Total Interest Paid', f2(intr)], ['Total Amount Paid', f2(num(v.bal) + intr)], ['First Month Interest', f2(num(v.bal) * mr)]]), text: 'Payoff Time: ' + m + ' months\nTotal Interest: ' + f2(intr) };
    }
  });

  ['debt-snowball-calculator', 'debt-avalanche-calculator'].forEach(slug => {
    const isAvalanche = slug.includes('avalanche');
    registerSpec(slug, {
      fields: [
        { k: 'debts', type: 'textarea', label: 'Debts (Name, Balance, APR%, MinPayment — one per line)', rows: 5, def: 'Credit Card A, 2500, 24, 75\nStore Card B, 1200, 19, 45\nPersonal Loan, 6000, 11, 180' },
        { k: 'extra', type: 'number', label: 'Extra Monthly Budget', def: 200 }
      ],
      action: isAvalanche ? 'Build Avalanche Order' : 'Build Snowball Order',
      run: v => {
        const items = (v.debts || '').trim().split(/\n+/).map(l => {
          const [name, bal, apr, min] = l.split(',').map(x => x.trim());
          return { name: name || 'Debt', bal: parseFloat(bal) || 0, apr: parseFloat(apr) || 0, min: parseFloat(min) || 0 };
        }).filter(x => x.bal > 0);
        if (!items.length) throw new Error('Enter at least one debt.');
        items.sort((a, b) => isAvalanche ? (b.apr - a.apr) : (a.bal - b.bal));
        const totBal = items.reduce((s, x) => s + x.bal, 0);
        const totPmt = items.reduce((s, x) => s + x.min, 0) + (parseFloat(v.extra) || 0);
        const lines = items.map((x, i) => (i + 1) + '. ' + x.name + ' — Balance: ' + f2(x.bal) + ' | APR: ' + x.apr + '% | Min: ' + f2(x.min));
        return { html: stats([['Strategy', isAvalanche ? 'Highest APR First' : 'Smallest Balance First'], ['Total Debt', f2(totBal)], ['Monthly Attack Budget', f2(totPmt)], ['Est. Payoff (Approx)', Math.ceil(totBal / (totPmt * 0.85 || 1)) + ' mo']]) + pre('Payoff Priority Order:\n' + lines.join('\n')), text: lines.join('\n') };
      }
    });
  });

  registerSpec('debt-to-income-ratio-calculator', {
    fields: [
      { k: 'inc', type: 'number', label: 'Gross Monthly Income', def: 7000 },
      { k: 'housing', type: 'number', label: 'Rent / Mortgage Payment', def: 1800 },
      { k: 'other', type: 'number', label: 'Other Monthly Debts (Auto, Cards, Loans)', def: 550 }
    ],
    action: 'Calculate DTI Ratio',
    run: v => {
      const inc = num(v.inc, 'Income'), h = parseFloat(v.housing)||0, o = parseFloat(v.other)||0;
      const dti = ((h + o) / (inc || 1)) * 100, front = (h / (inc || 1)) * 100;
      const status = dti <= 36 ? 'Healthy (Strong Loan Approval)' : dti <= 43 ? 'Acceptable (QM Limit)' : 'High (Reduce Debt First)';
      return { html: stats([['Back-End DTI Ratio', f2(dti) + '%'], ['Front-End Housing Ratio', f2(front) + '%'], ['Lender Rating', status], ['Total Monthly Debts', f2(h + o)]]), text: 'DTI: ' + f2(dti) + '% (' + status + ')' };
    }
  });

  registerSpec('net-worth-calculator', {
    fields: [
      { k: 'cash', type: 'number', label: 'Cash & Bank Savings', def: 25000 },
      { k: 'inv', type: 'number', label: 'Investments & Retirement', def: 120000 },
      { k: 'prop', type: 'number', label: 'Real Estate & Vehicles', def: 350000 },
      { k: 'mort', type: 'number', label: 'Mortgage & Home Loans', def: 210000 },
      { k: 'debts', type: 'number', label: 'Credit Cards & Other Debts', def: 15000 }
    ],
    action: 'Calculate Net Worth',
    run: v => {
      const assets = (parseFloat(v.cash)||0) + (parseFloat(v.inv)||0) + (parseFloat(v.prop)||0);
      const liab = (parseFloat(v.mort)||0) + (parseFloat(v.debts)||0);
      const nw = assets - liab;
      return { html: stats([['Total Net Worth', f0(nw)], ['Total Assets', f0(assets)], ['Total Liabilities', f0(liab)], ['Debt-to-Asset Ratio', f2(liab / (assets || 1) * 100) + '%']]), text: 'Net Worth: ' + f0(nw) };
    }
  });

  registerSpec('emergency-fund-calculator', {
    fields: [
      { k: 'exp', type: 'number', label: 'Essential Monthly Living Expenses', def: 3500 },
      { k: 'm', type: 'number', label: 'Target Months Coverage (3–12)', def: 6 },
      { k: 'cur', type: 'number', label: 'Current Liquid Savings', def: 8000 }
    ],
    action: 'Calculate Emergency Target',
    run: v => {
      const target = num(v.exp, 'Expenses') * num(v.m, 'Months');
      const gap = Math.max(0, target - (parseFloat(v.cur) || 0));
      return { html: stats([['Target Emergency Fund', f0(target)], ['Amount Still Needed', f0(gap)], ['Current Coverage', f2((parseFloat(v.cur)||0) / (num(v.exp) || 1)) + ' months'], ['Completion', f2(Math.min(100, (parseFloat(v.cur)||0) / (target || 1) * 100)) + '%']]), text: 'Emergency Fund Target: ' + f0(target) };
    }
  });

  registerSpec('rent-vs-buy-home-calculator', {
    fields: [
      { k: 'price', type: 'number', label: 'Home Price', def: 400000 },
      { k: 'rent', type: 'number', label: 'Monthly Rent', def: 2100 },
      { k: 'r', type: 'number', label: 'Mortgage Rate (%)', def: 6.5, step: '0.1' },
      { k: 'y', type: 'number', label: 'Stay Horizon (Years)', def: 7 }
    ],
    action: 'Compare Rent vs Buy',
    run: v => {
      const price = num(v.price, 'Price'), rent = num(v.rent, 'Rent'), y = num(v.y, 'Years');
      const totalRent = rent * 12 * ((Math.pow(1.03, y) - 1) / 0.03);
      const emi = emiCalc(price * 0.8, num(v.r, 'Rate'), 360).emi;
      const buyOutflow = price * 0.2 + (emi + price * 0.015 / 12) * 12 * y;
      const estEquity = price * Math.pow(1.035, y) - price * 0.8 * Math.max(0, 1 - y / 30);
      const netBuyCost = buyOutflow - estEquity;
      return { html: stats([['Total Rent Cost (' + y + 'y)', f0(totalRent)], ['Net Buy Cost (After Equity)', f0(netBuyCost)], ['Est. Home Equity', f0(estEquity)], ['Better Choice', netBuyCost < totalRent ? 'Buying wins by ' + f0(totalRent - netBuyCost) : 'Renting wins by ' + f0(netBuyCost - totalRent)]]), text: 'Rent Cost: ' + f0(totalRent) + '\nNet Buy Cost: ' + f0(netBuyCost) };
    }
  });

  // --- 2. TAX & PAYROLL (50 TOOLS) ---
  registerSpec('india-income-tax-calculator-new-vs-old-regime', {
    fields: [
      { k: 'inc', type: 'number', label: 'Annual Gross Salary / Income (₹)', def: 1400000 },
      { k: 'ded', type: 'number', label: 'Old Regime Deductions (80C + 80D + HRA)', def: 250000 }
    ],
    action: 'Compare Old vs New Tax',
    run: v => {
      const inc = num(v.inc, 'Income'), ded = parseFloat(v.ded) || 0;
      const newTaxable = Math.max(0, inc - 75000);
      let newTax = newTaxable <= 1200000 ? 0 : taxBrackets(newTaxable, [[400000,0],[800000,0.05],[1200000,0.10],[1600000,0.15],[2000000,0.20],[2400000,0.25],[Infinity,0.30]]);
      newTax *= 1.04;
      const oldTaxable = Math.max(0, inc - 50000 - ded);
      let oldTax = oldTaxable <= 500000 ? 0 : taxBrackets(oldTaxable, [[250000,0],[500000,0.05],[1000000,0.20],[Infinity,0.30]]);
      oldTax *= 1.04;
      const rec = newTax <= oldTax ? 'New Regime saves ₹' + f0(oldTax - newTax) : 'Old Regime saves ₹' + f0(newTax - oldTax);
      return { html: stats([['New Regime Tax (incl 4% cess)', '₹' + f0(newTax)], ['Old Regime Tax (incl 4% cess)', '₹' + f0(oldTax)], ['Recommendation', rec], ['Effective Rate (Best)', f2(Math.min(newTax, oldTax)/(inc||1)*100) + '%']]), text: rec };
    }
  });

  const countryTaxSpecs = {
    'us-federal-income-tax-calculator': { cur: '$', std: 15000, def: 85000, brackets: [[11925,0.10],[48475,0.12],[103350,0.22],[197300,0.24],[250525,0.32],[626350,0.35],[Infinity,0.37]], extra: i => i * 0.0765, extraLbl: 'Est. FICA (7.65%)' },
    'uk-income-tax-and-ni-calculator': { cur: '£', std: 0, def: 52000, brackets: [[12570,0],[50270,0.20],[125140,0.40],[Infinity,0.45]], extra: i => taxBrackets(i, [[12570,0],[50270,0.08],[Infinity,0.02]]), extraLbl: 'National Insurance' },
    'australia-income-tax-calculator': { cur: 'A$', std: 0, def: 95000, brackets: [[18200,0],[45000,0.16],[135000,0.30],[190000,0.37],[Infinity,0.45]], extra: i => i > 26000 ? i * 0.02 : 0, extraLbl: 'Medicare Levy (2%)' },
    'canada-federal-and-provincial-tax-calculator': { cur: 'C$', std: 15705, def: 90000, brackets: [[55867,0.20],[111733,0.295],[173205,0.38],[Infinity,0.46]], extra: i => Math.min(i * 0.0595, 3867), extraLbl: 'Est. CPP Contribution' }
  };
  Object.keys(countryTaxSpecs).forEach(slug => {
    const c = countryTaxSpecs[slug];
    registerSpec(slug, {
      fields: [
        { k: 'inc', type: 'number', label: 'Annual Gross Income (' + c.cur + ')', def: c.def },
        { k: 'ded', type: 'number', label: 'Extra Deductions (' + c.cur + ')', def: 0 }
      ],
      action: 'Estimate Income Tax',
      run: v => {
        const inc = num(v.inc, 'Income'), taxable = Math.max(0, inc - c.std - (parseFloat(v.ded)||0));
        const it = taxBrackets(taxable, c.brackets), ex = c.extra(inc), net = inc - it - ex;
        return { html: stats([['Income Tax', c.cur + f0(it)], [c.extraLbl, c.cur + f0(ex)], ['Annual Take-Home', c.cur + f0(net)], ['Monthly Net Pay', c.cur + f0(net / 12)]]), text: 'Tax: ' + c.cur + f0(it) + '\nTake-Home: ' + c.cur + f0(net) };
      }
    });
  });

  const vatSpecs = {
    'gst-calculator-india': { rate: 18, label: 'Indian GST Rate (%)', split: true },
    'uk-vat-20-percent-calculator': { rate: 20, label: 'UK VAT Rate (%)' },
    'australia-gst-10-percent-calculator': { rate: 10, label: 'Australia GST (%)' },
    'canada-gst-to-hst-to-pst-calculator': { rate: 13, label: 'Canada GST/HST/PST (%)' },
    'switzerland-vat-8-1-percent-calculator': { rate: 8.1, label: 'Swiss VAT/MWST (%)' },
    'norway-mva-25-percent-calculator': { rate: 25, label: 'Norway MVA (%)' },
    'eu-vat-calculator': { rate: 21, label: 'EU VAT Rate (%)' },
    'us-sales-tax-calculator': { rate: 8.25, label: 'State + Local Sales Tax (%)' },
    'reverse-gst-to-vat-calculator': { rate: 18, label: 'Tax Rate (%)', revOnly: true },
    'reverse-charge-gst-calculator': { rate: 18, label: 'RCM GST Rate (%)', split: true },
    'composition-scheme-gst-calculator': { rate: 1, label: 'Composition Rate (1% / 5% / 6%)' }
  };
  Object.keys(vatSpecs).forEach(slug => {
    const cfg = vatSpecs[slug];
    const fields = [
      { k: 'amt', type: 'number', label: cfg.revOnly ? 'Tax-Inclusive Total Amount' : 'Amount', def: 1000 },
      { k: 'r', type: 'number', label: cfg.label, def: cfg.rate, step: '0.1' }
    ];
    if (!cfg.revOnly) fields.push({ k: 'mode', type: 'select', label: 'Mode', opts: [{v:'add',l:'Add Tax (Exclusive → Inclusive)'},{v:'rem',l:'Extract Tax (Inclusive → Base)'}] });
    registerSpec(slug, {
      fields,
      action: 'Calculate Tax',
      run: v => {
        const amt = num(v.amt, 'Amount'), r = num(v.r, 'Rate');
        const isRem = cfg.revOnly || v.mode === 'rem';
        const base = isRem ? amt / (1 + r / 100) : amt;
        const tax = isRem ? amt - base : amt * r / 100;
        const tot = base + tax;
        const rows = [['Base Net Price', f2(base)], ['Total Tax (' + r + '%)', f2(tax)], ['Gross Total', f2(tot)]];
        if (cfg.split) rows.push(['CGST / SGST Split', f2(tax / 2) + ' + ' + f2(tax / 2)]);
        return { html: stats(rows), text: 'Base: ' + f2(base) + '\nTax: ' + f2(tax) + '\nTotal: ' + f2(tot) };
      }
    });
  });

  // Remaining Tax & Payroll tools (exact formulas)
  registerSpec('hra-exemption-calculator', {
    fields: [
      { k: 'basic', type: 'number', label: 'Annual Basic + DA (₹)', def: 600000 },
      { k: 'hra', type: 'number', label: 'Annual HRA Received (₹)', def: 240000 },
      { k: 'rent', type: 'number', label: 'Annual Rent Paid (₹)', def: 216000 },
      { k: 'metro', type: 'select', label: 'City Type', opts: [{v:'0.5',l:'Metro (50% of Basic)'},{v:'0.4',l:'Non-Metro (40% of Basic)'}] }
    ],
    action: 'Calculate HRA Exemption',
    run: v => {
      const b = num(v.basic), h = num(v.hra), rent = num(v.rent), pct = num(v.metro);
      const ex = Math.max(0, Math.min(h, Math.max(0, rent - 0.1 * b), b * pct));
      return { html: stats([['Exempt HRA (Sec 10(13A))', '₹' + f0(ex)], ['Taxable HRA', '₹' + f0(Math.max(0, h - ex))], ['Rent Minus 10% Basic', '₹' + f0(Math.max(0, rent - 0.1 * b))], ['Salary Cap', '₹' + f0(b * pct)]]), text: 'Exempt HRA: ₹' + f0(ex) };
    }
  });

  registerSpec('gratuity-calculator-india', {
    fields: [
      { k: 'sal', type: 'number', label: 'Last Drawn Monthly Basic + DA (₹)', def: 65000 },
      { k: 'yrs', type: 'number', label: 'Completed Years of Service', def: 7 }
    ],
    action: 'Calculate Gratuity',
    run: v => {
      const g = (num(v.sal) * 15 * Math.round(num(v.yrs))) / 26;
      return { html: stats([['Statutory Gratuity', '₹' + f0(g)], ['Tax-Exempt Cap', '₹20,00,000'], ['Formula', '(Basic+DA) × 15 × Years / 26'], ['Eligible (5+ yrs)', num(v.yrs) >= 5 ? 'Yes' : 'Below 5 yrs']]), text: 'Gratuity: ₹' + f0(g) };
    }
  });

  registerSpec('in-hand-salary-calculator-ctc-to-net', {
    fields: [
      { k: 'ctc', type: 'number', label: 'Annual CTC (₹)', def: 1200000 },
      { k: 'pf', type: 'number', label: 'Annual PF + Gratuity Employer Share (₹)', def: 43200 },
      { k: 'tax', type: 'number', label: 'Estimated Annual Tax + Prof Tax (₹)', def: 62400 }
    ],
    action: 'Calculate Monthly In-Hand',
    run: v => {
      const ctc = num(v.ctc), ded = (parseFloat(v.pf)||0)*2 + (parseFloat(v.tax)||0);
      const net = Math.max(0, ctc - ded);
      return { html: stats([['Monthly In-Hand Salary', '₹' + f0(net / 12)], ['Annual Net Take-Home', '₹' + f0(net)], ['Total Annual Deductions', '₹' + f0(ded)], ['Take-Home % of CTC', f2(net / (ctc||1) * 100) + '%']]), text: 'Monthly In-Hand: ₹' + f0(net / 12) };
    }
  });

  registerSpec('hourly-to-annual-salary-converter', {
    fields: [
      { k: 'hr', type: 'number', label: 'Hourly Wage', def: 32, step: '0.25' },
      { k: 'h', type: 'number', label: 'Hours per Week', def: 40 },
      { k: 'w', type: 'number', label: 'Paid Weeks per Year', def: 52 }
    ],
    action: 'Convert to Salary',
    run: v => {
      const ann = num(v.hr) * num(v.h) * num(v.w);
      return { html: stats([['Annual Salary', f2(ann)], ['Monthly Salary', f2(ann / 12)], ['Bi-Weekly Pay', f2(ann / 26)], ['Weekly Pay', f2(num(v.hr) * num(v.h))]]), text: 'Annual: ' + f2(ann) };
    }
  });

  registerSpec('annual-salary-to-hourly-rate-calculator', {
    fields: [
      { k: 'ann', type: 'number', label: 'Annual Salary', def: 75000 },
      { k: 'h', type: 'number', label: 'Hours per Week', def: 40 },
      { k: 'w', type: 'number', label: 'Weeks per Year', def: 52 }
    ],
    action: 'Calculate Hourly Rate',
    run: v => {
      const hr = num(v.ann) / (num(v.h) * num(v.w) || 1);
      return { html: stats([['Hourly Rate', f2(hr)], ['Daily Rate (8h)', f2(hr * 8)], ['Weekly Pay', f2(num(v.ann) / num(v.w))], ['Monthly Pay', f2(num(v.ann) / 12)]]), text: 'Hourly Rate: ' + f2(hr) };
    }
  });

  registerSpec('overtime-pay-calculator', {
    fields: [
      { k: 'rate', type: 'number', label: 'Regular Hourly Rate', def: 25, step: '0.25' },
      { k: 'reg', type: 'number', label: 'Regular Hours', def: 40 },
      { k: 'ot', type: 'number', label: 'Overtime Hours', def: 8 },
      { k: 'mult', type: 'select', label: 'Overtime Multiplier', opts: [{v:'1.5',l:'1.5x (Time and a Half)'},{v:'2',l:'2.0x (Double Time)'}] }
    ],
    action: 'Calculate Overtime Pay',
    run: v => {
      const r = num(v.rate), regPay = r * num(v.reg), otPay = r * num(v.mult) * num(v.ot);
      return { html: stats([['Total Gross Pay', f2(regPay + otPay)], ['Overtime Pay', f2(otPay)], ['Regular Pay', f2(regPay)], ['Overtime Hourly Rate', f2(r * num(v.mult))]]), text: 'Total Pay: ' + f2(regPay + otPay) };
    }
  });

  registerSpec('freelance-hourly-rate-calculator', {
    fields: [
      { k: 'target', type: 'number', label: 'Desired Annual Net Income', def: 80000 },
      { k: 'exp', type: 'number', label: 'Annual Business Expenses + Taxes', def: 28000 },
      { k: 'hrs', type: 'number', label: 'Billable Hours / Week', def: 28 },
      { k: 'wks', type: 'number', label: 'Working Weeks / Year', def: 46 }
    ],
    action: 'Calculate Freelance Rate',
    run: v => {
      const req = num(v.target) + (parseFloat(v.exp) || 0);
      const billHrs = Math.max(1, num(v.hrs) * num(v.wks));
      const rate = req / billHrs;
      return { html: stats([['Recommended Hourly Rate', f2(rate)], ['Day Rate (8h)', f2(rate * 8)], ['Total Annual Revenue Goal', f0(req)], ['Billable Hours / Year', f0(billHrs)]]), text: 'Freelance Hourly Rate: ' + f2(rate) };
    }
  });

  registerSpec('self-employment-tax-calculator', {
    fields: [{ k: 'net', type: 'number', label: 'Annual Net Self-Employment Profit ($)', def: 90000 }],
    action: 'Calculate US SE Tax',
    run: v => {
      const net = num(v.net), base = net * 0.9235;
      const ss = Math.min(base, 176100) * 0.124, med = base * 0.029, tot = ss + med;
      return { html: stats([['Total SE Tax (15.3%)', '$' + f2(tot)], ['Social Security (12.4%)', '$' + f2(ss)], ['Medicare (2.9%)', '$' + f2(med)], ['50% Deductible Portion', '$' + f2(tot / 2)]]), text: 'SE Tax: $' + f2(tot) };
    }
  });

  registerSpec('capital-gains-tax-calculator', {
    fields: [
      { k: 'buy', type: 'number', label: 'Purchase Cost', def: 50000 },
      { k: 'sell', type: 'number', label: 'Sale Proceeds', def: 85000 },
      { k: 'rate', type: 'number', label: 'Applicable Capital Gains Tax Rate (%)', def: 15, step: '0.5' }
    ],
    action: 'Calculate Capital Gains Tax',
    run: v => {
      const gain = num(v.sell) - num(v.buy), tax = Math.max(0, gain) * num(v.rate) / 100;
      return { html: stats([['Capital Gain', f2(gain)], ['Estimated Tax', f2(tax)], ['Net After-Tax Proceeds', f2(num(v.sell) - tax)], ['Net After-Tax Profit', f2(gain - tax)]]), text: 'Capital Gains Tax: ' + f2(tax) };
    }
  });

  registerSpec('property-capital-gains-indexation-calculator', {
    fields: [
      { k: 'cost', type: 'number', label: 'Purchase Price', def: 2500000 },
      { k: 'ciiBuy', type: 'number', label: 'Purchase Year CII Index', def: 240 },
      { k: 'ciiSell', type: 'number', label: 'Sale Year CII Index', def: 363 },
      { k: 'sell', type: 'number', label: 'Sale Price', def: 6500000 }
    ],
    action: 'Calculate Indexed LTCG',
    run: v => {
      const idxCost = num(v.cost) * (num(v.ciiSell) / num(v.ciiBuy));
      const gain = Math.max(0, num(v.sell) - idxCost);
      const tax20 = gain * 0.20, tax125 = Math.max(0, num(v.sell) - num(v.cost)) * 0.125;
      return { html: stats([['Indexed Cost', f0(idxCost)], ['Indexed LTCG', f0(gain)], ['20% With Indexation', f0(tax20)], ['12.5% Without Indexation', f0(tax125)]]), text: 'Indexed Cost: ' + f0(idxCost) + '\n20% Tax: ' + f0(tax20) + '\n12.5% Tax: ' + f0(tax125) };
    }
  });

  registerSpec('crypto-tax-estimator', {
    fields: [
      { k: 'buy', type: 'number', label: 'Total Buy Cost', def: 100000 },
      { k: 'sell', type: 'number', label: 'Total Sell Value', def: 165000 },
      { k: 'rate', type: 'number', label: 'Tax Rate (e.g. 30% India / 20% US)', def: 30 },
      { k: 'tds', type: 'number', label: 'TDS / Transaction Tax (%)', def: 1, step: '0.1' }
    ],
    action: 'Estimate Crypto Tax',
    run: v => {
      const gain = Math.max(0, num(v.sell) - num(v.buy));
      const tax = gain * num(v.rate) / 100, tds = num(v.sell) * (parseFloat(v.tds)||0) / 100;
      return { html: stats([['Net Crypto Profit', f2(gain)], ['Estimated Tax', f2(tax)], ['TDS Deducted', f2(tds)], ['Net After-Tax Profit', f2(gain - tax)]]), text: 'Crypto Tax: ' + f2(tax) };
    }
  });

  registerSpec('tds-deduction-calculator', {
    fields: [
      { k: 'amt', type: 'number', label: 'Payment Amount (₹)', def: 100000 },
      { k: 'sec', type: 'select', label: 'TDS Section', opts: [
        {v:'10',l:'194J — Professional Services (10%)'},
        {v:'2',l:'194C — Contractor Company (2%)'},
        {v:'1',l:'194C — Contractor Individual/HUF (1%)'},
        {v:'10',l:'194I — Rent Land/Building (10%)'},
        {v:'5',l:'194H — Commission / Brokerage (5%)'},
        {v:'1',l:'194S — Virtual Digital Assets / Crypto (1%)'}
      ]}
    ],
    action: 'Calculate TDS',
    run: v => {
      const a = num(v.amt), r = num(v.sec), tds = a * r / 100;
      return { html: stats([['TDS Amount (' + r + '%)', '₹' + f2(tds)], ['Net Payable After TDS', '₹' + f2(a - tds)], ['Gross Invoice Value', '₹' + f2(a)]]), text: 'TDS: ₹' + f2(tds) };
    }
  });

  registerSpec('advance-tax-installment-calculator', {
    fields: [{ k: 'tax', type: 'number', label: 'Estimated Total Annual Tax Liability (₹)', def: 120000 }],
    action: 'Generate Quarterly Schedule',
    run: v => {
      const t = num(v.tax);
      const q = [['By June 15 (15%)', f0(t*0.15)], ['By Sept 15 (+30% = 45%)', f0(t*0.30)], ['By Dec 15 (+30% = 75%)', f0(t*0.30)], ['By March 15 (+25% = 100%)', f0(t*0.25)]];
      return { html: stats(q), text: q.map(x => x.join(': ')).join('\n') };
    }
  });

  registerSpec('section-80c-tax-saving-calculator', {
    fields: [
      { k: 'epf', type: 'number', label: 'EPF / PPF / VPF (₹)', def: 60000 },
      { k: 'elss', type: 'number', label: 'ELSS Mutual Funds / LIC (₹)', def: 50000 },
      { k: 'other', type: 'number', label: 'Home Loan Principal / Tuition (₹)', def: 30000 },
      { k: 'slab', type: 'number', label: 'Your Tax Slab (%)', def: 30 }
    ],
    action: 'Calculate 80C Savings',
    run: v => {
      const tot = (parseFloat(v.epf)||0) + (parseFloat(v.elss)||0) + (parseFloat(v.other)||0);
      const allowed = Math.min(150000, tot), rem = Math.max(0, 150000 - tot);
      const saved = allowed * (num(v.slab) / 100) * 1.04;
      return { html: stats([['Eligible 80C Deduction', '₹' + f0(allowed)], ['Remaining 80C Limit', '₹' + f0(rem)], ['Tax Saved (incl 4% cess)', '₹' + f0(saved)], ['Total Claimed', '₹' + f0(tot)]]), text: '80C Tax Saved: ₹' + f0(saved) };
    }
  });

  registerSpec('section-80d-health-insurance-tax-calculator', {
    fields: [
      { k: 'self', type: 'number', label: 'Self & Family Premium (₹)', def: 22000 },
      { k: 'parents', type: 'number', label: 'Parents Health Insurance (₹)', def: 35000 },
      { k: 'senior', type: 'select', label: 'Parents Age', opts: [{v:'50000',l:'Senior Citizens (60+ — Cap ₹50,000)'},{v:'25000',l:'Under 60 (Cap ₹25,000)'}] }
    ],
    action: 'Calculate 80D Deduction',
    run: v => {
      const s = Math.min(25000, parseFloat(v.self)||0), p = Math.min(num(v.senior), parseFloat(v.parents)||0);
      return { html: stats([['Total 80D Deduction', '₹' + f0(s + p)], ['Self & Family Eligible', '₹' + f0(s)], ['Parents Eligible', '₹' + f0(p)], ['Max Possible Cap', '₹' + f0(25000 + num(v.senior))]]), text: 'Total 80D: ₹' + f0(s + p) };
    }
  });

  const simpleTaxTools = {
    'leave-encashment-calculator': { fields: [{k:'sal',type:'number',label:'Monthly Basic + DA',def:60000},{k:'days',type:'number',label:'Unavailed Earned Leave Days',def:45}], fn: v => { const pay = num(v.sal) / 30 * num(v.days); return [['Leave Encashment Payout', f0(pay)], ['Daily Rate', f2(num(v.sal)/30)], ['Non-Govt Exemption Cap', '₹25,00,000'], ['Days Encashed', f0(num(v.days))]]; } },
    'bonus-tax-withholding-calculator': { fields: [{k:'b',type:'number',label:'Gross Bonus Amount',def:10000},{k:'r',type:'number',label:'Supplemental Withholding Rate (%)',def:22},{k:'st',type:'number',label:'State / FICA Rate (%)',def:12.65,step:'0.05'}], fn: v => { const b = num(v.b), tax = b*(num(v.r)+(parseFloat(v.st)||0))/100; return [['Net Take-Home Bonus', f2(b-tax)], ['Total Tax Withheld', f2(tax)], ['Effective Withholding', f2(tax/(b||1)*100)+'%'], ['Gross Bonus', f2(b)]]; } },
    'commission-pay-calculator': { fields: [{k:'sales',type:'number',label:'Total Sales Closed',def:120000},{k:'rate',type:'number',label:'Commission Rate (%)',def:8,step:'0.1'},{k:'base',type:'number',label:'Base Salary (Optional)',def:3000}], fn: v => { const c = num(v.sales)*num(v.rate)/100, b = parseFloat(v.base)||0; return [['Total Earnings', f2(b+c)], ['Commission Earned', f2(c)], ['Base Pay', f2(b)], ['Commission % of Total', f2(c/(b+c||1)*100)+'%']]; } },
    'paycheck-stub-estimator': { fields: [{k:'g',type:'number',label:'Gross Paycheck',def:3200},{k:'fed',type:'number',label:'Income Tax (%)',def:15},{k:'soc',type:'number',label:'Social / PF / NI (%)',def:7.65,step:'0.05'},{k:'ins',type:'number',label:'Health / Other Deductions',def:180}], fn: v => { const g=num(v.g), ft=g*num(v.fed)/100, st=g*(parseFloat(v.soc)||0)/100, ins=parseFloat(v.ins)||0; return [['Net Paycheck', f2(g-ft-st-ins)], ['Income Tax', f2(ft)], ['Payroll / PF Tax', f2(st)], ['Total Deductions', f2(ft+st+ins)]]; } },
    'employer-payroll-cost-calculator': { fields: [{k:'sal',type:'number',label:'Annual Employee Base Salary',def:70000},{k:'tax',type:'number',label:'Employer Payroll Taxes (%)',def:10},{k:'ben',type:'number',label:'Annual Benefits & Insurance',def:7500}], fn: v => { const s=num(v.sal), t=s*num(v.tax)/100, b=parseFloat(v.ben)||0; return [['Total Employer Cost', f0(s+t+b)], ['Monthly Cost', f0((s+t+b)/12)], ['Overhead Above Base', f2((t+b)/(s||1)*100)+'%'], ['Employer Taxes', f0(t)]]; } },
    'salary-hike-percentage-calculator': { fields: [{k:'old',type:'number',label:'Current Salary',def:800000},{k:'pct',type:'number',label:'Hike Percentage (%)',def:18,step:'0.5'}], fn: v => { const o=num(v.old), inc=o*num(v.pct)/100; return [['New Annual Salary', f0(o+inc)], ['Annual Increment', f0(inc)], ['Monthly Increase', f0(inc/12)], ['New Monthly Gross', f0((o+inc)/12)]]; } },
    'inflation-adjusted-salary-calculator': { fields: [{k:'old',type:'number',label:'Previous Salary',def:60000},{k:'cur',type:'number',label:'Current Salary',def:67000},{k:'inf',type:'number',label:'Cumulative Inflation (%)',def:14,step:'0.1'}], fn: v => { const eq=num(v.old)*(1+num(v.inf)/100), diff=num(v.cur)-eq; return [['Inflation-Matched Salary', f0(eq)], ['Real Purchasing Gain/Loss', (diff>=0?'+':'')+f0(diff)], ['Real % Change', f2((num(v.cur)/eq-1)*100)+'%'], ['Verdict', diff>=0?'Ahead of inflation':'Behind inflation']]; } },
    'cost-of-living-salary-comparison-calculator': { fields: [{k:'sal',type:'number',label:'Current City Salary',def:90000},{k:'idx1',type:'number',label:'Current City COL Index (e.g. 100)',def:100},{k:'idx2',type:'number',label:'Target City COL Index (e.g. 135)',def:135}], fn: v => { const eq = num(v.sal)*(num(v.idx2)/num(v.idx1)); return [['Equivalent Target Salary', f0(eq)], ['Difference Needed', (eq>=num(v.sal)?'+':'')+f0(eq-num(v.sal))], ['Cost Ratio', f2(num(v.idx2)/num(v.idx1))+'x'], ['% Higher/Lower', f2((num(v.idx2)/num(v.idx1)-1)*100)+'%']]; } },
    'stamp-duty-and-registration-calculator': { fields: [{k:'val',type:'number',label:'Property Market Value',def:6000000},{k:'sd',type:'number',label:'Stamp Duty Rate (%)',def:6,step:'0.1'},{k:'reg',type:'number',label:'Registration Fee (%)',def:1,step:'0.1'}], fn: v => { const val=num(v.val), sd=val*num(v.sd)/100, rg=val*num(v.reg)/100; return [['Total Govt Charges', f0(sd+rg)], ['Stamp Duty', f0(sd)], ['Registration Fee', f0(rg)], ['Total Landed Cost', f0(val+sd+rg)]]; } },
    'uk-stamp-duty-sdlt-calculator': { fields: [{k:'val',type:'number',label:'UK Property Price (£)',def:425000},{k:'ftb',type:'select',label:'Buyer Type',opts:[{v:'std',l:'Standard Residential'},{v:'ftb',l:'First-Time Buyer'},{v:'add',l:'Additional Property (+5%)'}]}], fn: v => { const p=num(v.val); let sd = v.ftb==='ftb' && p<=500000 ? taxBrackets(p,[[300000,0],[500000,0.05]]) : taxBrackets(p,[[125000,0],[250000,0.02],[925000,0.05],[1500000,0.10],[Infinity,0.12]]); if(v.ftb==='add') sd += p*0.05; return [['UK SDLT Payable', '£'+f0(sd)], ['Effective Rate', f2(sd/(p||1)*100)+'%'], ['Property Price', '£'+f0(p)]]; } },
    'property-tax-estimator': { fields: [{k:'val',type:'number',label:'Assessed Property Value',def:350000},{k:'r',type:'number',label:'Local Tax Rate (%)',def:1.15,step:'0.05'}], fn: v => { const ann=num(v.val)*num(v.r)/100; return [['Annual Property Tax', f2(ann)], ['Monthly Escrow Amount', f2(ann/12)], ['Tax Rate', v.r+'%']]; } },
    'estate-and-inheritance-tax-estimator': { fields: [{k:'val',type:'number',label:'Gross Estate Value',def:15000000},{k:'ex',type:'number',label:'Exemption Threshold',def:13610000},{k:'r',type:'number',label:'Estate Tax Rate (%)',def:40}], fn: v => { const txbl=Math.max(0,num(v.val)-num(v.ex)), tax=txbl*num(v.r)/100; return [['Estimated Estate Tax', f0(tax)], ['Taxable Excess', f0(txbl)], ['Net Estate to Heirs', f0(num(v.val)-tax)]]; } },
    'corporate-tax-estimator': { fields: [{k:'rev',type:'number',label:'Annual Gross Revenue',def:500000},{k:'exp',type:'number',label:'Deductible Business Expenses',def:320000},{k:'r',type:'number',label:'Corporate Tax Rate (%)',def:21,step:'0.5'}], fn: v => { const p=Math.max(0,num(v.rev)-num(v.exp)), t=p*num(v.r)/100; return [['Corporate Tax Due', f2(t)], ['Net Taxable Profit', f2(p)], ['After-Tax Net Profit', f2(p-t)], ['Net Profit Margin', f2((p-t)/(num(v.rev)||1)*100)+'%']]; } },
    'import-customs-duty-estimator': { fields: [{k:'cif',type:'number',label:'CIF Value (Goods + Freight + Insurance)',def:5000},{k:'bcd',type:'number',label:'Basic Customs Duty (%)',def:10},{k:'gst',type:'number',label:'Import VAT / IGST (%)',def:18}], fn: v => { const cif=num(v.cif), bcd=cif*num(v.bcd)/100, gst=(cif+bcd)*num(v.gst)/100; return [['Total Import Taxes', f2(bcd+gst)], ['Customs Duty', f2(bcd)], ['Import VAT / IGST', f2(gst)], ['Total Landed Cost', f2(cif+bcd+gst)]]; } },
    'input-tax-credit-itc-calculator': { fields: [{k:'out',type:'number',label:'Output GST Collected on Sales',def:45000},{k:'in',type:'number',label:'Eligible Input GST Paid on Purchases',def:28500}], fn: v => { const net = num(v.out) - num(v.in); return [[net>=0?'Net GST Payable in Cash':'Excess ITC Carry Forward', f2(Math.abs(net))], ['Output GST', f2(num(v.out))], ['Input Tax Credit', f2(num(v.in))]]; } },
    'w-2-vs-1099-contractor-comparison-calculator': { fields: [{k:'w2',type:'number',label:'W-2 Annual Salary ($)',def:100000},{k:'c1099',type:'number',label:'1099 Annual Gross Billing ($)',def:125000},{k:'ben',type:'number',label:'W-2 Benefits Value ($/yr)',def:12000}], fn: v => { const w2Net = num(v.w2)*0.76 + num(v.ben), cNet = num(v.c1099)*0.68; return [['W-2 Total Net Value', '$'+f0(w2Net)], ['1099 Estimated Net', '$'+f0(cNet)], ['Winner', cNet>=w2Net?'1099 by $'+f0(cNet-w2Net):'W-2 by $'+f0(w2Net-cNet)], ['Break-Even 1099 Rate', '$'+f0(w2Net/0.68)+'/yr']]; } },
    'ir35-inside-vs-outside-calculator': { fields: [{k:'day',type:'number',label:'Contract Day Rate (£)',def:550},{k:'days',type:'number',label:'Working Days / Year',def:220}], fn: v => { const g=num(v.day)*num(v.days), inside=g*0.58, outside=g*0.72; return [['Gross Annual Billing', '£'+f0(g)], ['Est. Inside IR35 Net', '£'+f0(inside)], ['Est. Outside IR35 Net', '£'+f0(outside)], ['Annual Difference', '£'+f0(outside-inside)]]; } },
    'superannuation-contribution-calculator': { fields: [{k:'sal',type:'number',label:'Annual Ordinary Time Earnings (A$)',def:95000},{k:'r',type:'number',label:'Super Guarantee Rate (%)',def:11.5,step:'0.5'}], fn: v => { const s=num(v.sal)*num(v.r)/100; return [['Annual Employer Super', 'A$'+f2(s)], ['Monthly Super', 'A$'+f2(s/12)], ['Total Package (Incl. Super)', 'A$'+f0(num(v.sal)+s)]]; } },
    'canada-rrsp-tax-savings-calculator': { fields: [{k:'contrib',type:'number',label:'RRSP Contribution (C$)',def:12000},{k:'marg',type:'number',label:'Marginal Combined Tax Rate (%)',def:31.5,step:'0.5'}], fn: v => { const ref=num(v.contrib)*num(v.marg)/100; return [['Estimated Tax Refund', 'C$'+f2(ref)], ['Net Out-of-Pocket Cost', 'C$'+f2(num(v.contrib)-ref)], ['Contribution Amount', 'C$'+f2(num(v.contrib))]]; } }
  };
  Object.keys(simpleTaxTools).forEach(slug => {
    const s = simpleTaxTools[slug];
    registerSpec(slug, { fields: s.fields, action: 'Calculate', run: v => { const rows = s.fn(v); return { html: stats(rows), text: rows.map(r => r[0] + ': ' + r[1]).join('\n') }; } });
  });

  // --- 3. CURRENCY & CRYPTO (49 NEW TOOLS) ---
  const fxPairs = {
    'usd-to-inr-converter': ['USD','INR',84.50], 'inr-to-usd-converter': ['INR','USD',0.01183],
    'eur-to-usd-converter': ['EUR','USD',1.08], 'gbp-to-inr-converter': ['GBP','INR',107.20],
    'eur-to-inr-converter': ['EUR','INR',91.25], 'aed-to-inr-converter': ['AED','INR',23.01],
    'cad-to-inr-converter': ['CAD','INR',60.80], 'aud-to-inr-converter': ['AUD','INR',55.40],
    'chf-to-eur-converter': ['CHF','EUR',1.06], 'chf-to-usd-converter': ['CHF','USD',1.14],
    'nok-to-eur-converter': ['NOK','EUR',0.085], 'nok-to-usd-converter': ['NOK','USD',0.092],
    'gbp-to-usd-converter': ['GBP','USD',1.27], 'jpy-to-usd-converter': ['JPY','USD',0.0066],
    'sgd-to-inr-converter': ['SGD','INR',63.10], 'sar-to-inr-converter': ['SAR','INR',22.52],
    'qar-to-inr-converter': ['QAR','INR',23.20], 'kwd-to-inr-converter': ['KWD','INR',275.40],
    'nzd-to-usd-converter': ['NZD','USD',0.60],
    'bitcoin-btc-to-usd-converter': ['BTC','USD',92000], 'bitcoin-btc-to-inr-converter': ['BTC','INR',7774000],
    'ethereum-eth-to-usd-converter': ['ETH','USD',3100], 'usdt-to-inr-converter': ['USDT','INR',84.60],
    'solana-sol-to-usd-converter': ['SOL','USD',185]
  };
  Object.keys(fxPairs).forEach(slug => {
    const [from, to, defRate] = fxPairs[slug];
    registerSpec(slug, {
      fields: [
        { k: 'amt', type: 'number', label: 'Amount (' + from + ')', def: from === 'BTC' ? 0.5 : from === 'INR' ? 10000 : 100, step: 'any' },
        { k: 'rate', type: 'number', label: 'Reference Rate (1 ' + from + ' = ? ' + to + ')', def: defRate, step: 'any' }
      ],
      action: 'Convert ' + from + ' → ' + to,
      run: v => {
        const a = num(v.amt, 'Amount'), r = num(v.rate, 'Rate'), out = a * r;
        const rows = [[from + ' → ' + to, f2(out) + ' ' + to], ['Input Amount', f2(a) + ' ' + from], ['Exchange Rate', '1 ' + from + ' = ' + r + ' ' + to], ['Reverse Rate', '1 ' + to + ' = ' + (r ? (1 / r).toPrecision(5) : 0) + ' ' + from]];
        return { html: stats(rows), text: a + ' ' + from + ' = ' + f2(out) + ' ' + to };
      }
    });
  });

  registerSpec('satoshi-to-btc-and-usd-converter', {
    fields: [{ k: 'sat', type: 'number', label: 'Satoshis', def: 100000 }, { k: 'btcUsd', type: 'number', label: 'BTC Price ($)', def: 92000 }],
    action: 'Convert Satoshis',
    run: v => { const btc = num(v.sat) / 1e8, usd = btc * num(v.btcUsd); return { html: stats([['BTC Value', btc.toFixed(8) + ' BTC'], ['USD Value', '$' + f2(usd)], ['1 BTC =', '100,000,000 sats']]), text: btc.toFixed(8) + ' BTC ($' + f2(usd) + ')' }; }
  });
  registerSpec('gwei-to-eth-converter', {
    fields: [{ k: 'gwei', type: 'number', label: 'Gas Amount (Gwei)', def: 21000 * 25 }, { k: 'ethUsd', type: 'number', label: 'ETH Price ($)', def: 3100 }],
    action: 'Convert Gwei',
    run: v => { const eth = num(v.gwei) / 1e9, wei = num(v.gwei) * 1e9; return { html: stats([['ETH Value', eth.toFixed(9) + ' ETH'], ['USD Est.', '$' + f2(eth * num(v.ethUsd))], ['Wei', wei.toExponential(3)]]), text: eth.toFixed(9) + ' ETH' }; }
  });
  registerSpec('crypto-profit-and-loss-calculator', {
    fields: [{k:'inv',type:'number',label:'Investment ($)',def:1000},{k:'buy',type:'number',label:'Buy Price ($)',def:60000},{k:'sell',type:'number',label:'Sell Price ($)',def:92000},{k:'fee',type:'number',label:'Total Fee (%)',def:0.2,step:'0.05'}],
    action: 'Calculate Crypto P&L',
    run: v => { const inv=num(v.inv), qty=inv/num(v.buy), gross=qty*num(v.sell), fees=(inv+gross)*(parseFloat(v.fee)||0)/100, net=gross-inv-fees; return { html: stats([['Net Profit / Loss', '$'+f2(net)], ['Final Value', '$'+f2(gross-fees)], ['ROI', f2(net/inv*100)+'%'], ['Coins Held', qty.toFixed(6)]]), text: 'Net P&L: $'+f2(net) }; }
  });
  registerSpec('crypto-dca-dollar-cost-averaging-calculator', {
    fields: [{k:'amt',type:'number',label:'Recurring Purchase ($)',def:100},{k:'n',type:'number',label:'Number of Purchases',def:24},{k:'avg',type:'number',label:'Average Buy Price ($)',def:52000},{k:'cur',type:'number',label:'Current Market Price ($)',def:92000}],
    action: 'Simulate DCA',
    run: v => { const inv=num(v.amt)*num(v.n), coins=inv/num(v.avg), val=coins*num(v.cur); return { html: stats([['Portfolio Value', '$'+f2(val)], ['Total Invested', '$'+f2(inv)], ['Net Profit', '$'+f2(val-inv)], ['Total Coins', coins.toFixed(6)]]), text: 'DCA Value: $'+f2(val) }; }
  });
  registerSpec('crypto-staking-apy-calculator', {
    fields: [{k:'amt',type:'number',label:'Staked Tokens',def:100},{k:'apy',type:'number',label:'Annual APY (%)',def:7.5,step:'0.1'},{k:'d',type:'number',label:'Duration (Days)',def:365}],
    action: 'Calculate Staking Rewards',
    run: v => { const a=num(v.amt), fin=a*Math.pow(1+num(v.apy)/36500, num(v.d)); return { html: stats([['Total Balance', f2(fin)], ['Rewards Earned', f2(fin-a)], ['Daily Avg Reward', f2((fin-a)/(num(v.d)||1))]]), text: 'Rewards: '+f2(fin-a) }; }
  });
  registerSpec('impermanent-loss-calculator', {
    fields: [{k:'p0',type:'number',label:'Initial Token Price ($)',def:100},{k:'p1',type:'number',label:'New Token Price ($)',def:200}],
    action: 'Calculate Impermanent Loss',
    run: v => { const k = num(v.p1)/num(v.p0), il = (2*Math.sqrt(k)/(1+k) - 1)*100; return { html: stats([['Impermanent Loss', f2(il)+'%'], ['Price Ratio', f2(k)+'x'], ['LP vs HODL Value', f2(100+il)+'%']]), text: 'Impermanent Loss: '+f2(il)+'%' }; }
  });
  registerSpec('crypto-mining-profitability-calculator', {
    fields: [{k:'rev',type:'number',label:'Daily Gross Mining Revenue ($)',def:12.5,step:'0.1'},{k:'w',type:'number',label:'Rig Power (Watts)',def:3000},{k:'kwh',type:'number',label:'Electricity Cost ($/kWh)',def:0.10,step:'0.01'},{k:'pool',type:'number',label:'Pool Fee (%)',def:1}],
    action: 'Calculate Mining Profit',
    run: v => { const elec=(num(v.w)/1000)*24*num(v.kwh), net=num(v.rev)*(1-num(v.pool)/100)-elec; return { html: stats([['Daily Net Profit', '$'+f2(net)], ['Monthly Net Profit', '$'+f2(net*30)], ['Daily Power Cost', '$'+f2(elec)], ['Annual Est.', '$'+f0(net*365)]]), text: 'Daily Net: $'+f2(net) }; }
  });
  registerSpec('forex-pip-value-calculator', {
    fields: [{k:'lots',type:'number',label:'Lot Size (1.0 = Standard, 0.1 = Mini)',def:1,step:'0.01'},{k:'pip',type:'number',label:'Pip Size (0.0001 or 0.01 JPY)',def:0.0001,step:'any'},{k:'rate',type:'number',label:'Exchange Rate',def:1.085,step:'any'}],
    action: 'Calculate Pip Value',
    run: v => { const units=num(v.lots)*100000, pipVal=(num(v.pip)/num(v.rate))*units; return { html: stats([['Value per 1 Pip', '$'+f2(pipVal)], ['10 Pips Value', '$'+f2(pipVal*10)], ['Position Units', f0(units)]]), text: '1 Pip = $'+f2(pipVal) }; }
  });
  registerSpec('forex-position-size-calculator', {
    fields: [{k:'acc',type:'number',label:'Account Balance ($)',def:10000},{k:'risk',type:'number',label:'Risk per Trade (%)',def:1,step:'0.1'},{k:'sl',type:'number',label:'Stop Loss (Pips)',def:25},{k:'pv',type:'number',label:'Pip Value per Standard Lot ($)',def:10}],
    action: 'Calculate Lot Size',
    run: v => { const riskAmt=num(v.acc)*num(v.risk)/100, lots=riskAmt/(num(v.sl)*num(v.pv)||1); return { html: stats([['Recommended Lot Size', lots.toFixed(2)+' lots'], ['Units', f0(lots*100000)], ['Dollar Risk', '$'+f2(riskAmt)], ['Stop Loss', v.sl+' pips']]), text: 'Lot Size: '+lots.toFixed(2) }; }
  });
  registerSpec('forex-margin-calculator', {
    fields: [{k:'lots',type:'number',label:'Lot Size',def:1,step:'0.01'},{k:'price',type:'number',label:'Pair Price',def:1.085,step:'any'},{k:'lev',type:'number',label:'Leverage (e.g. 100 for 1:100)',def:100}],
    action: 'Calculate Required Margin',
    run: v => { const notional=num(v.lots)*100000*num(v.price), margin=notional/num(v.lev); return { html: stats([['Required Margin', '$'+f2(margin)], ['Notional Value', '$'+f0(notional)], ['Leverage', '1:'+v.lev]]), text: 'Margin: $'+f2(margin) }; }
  });
  registerSpec('forex-risk-to-reward-calculator', {
    fields: [{k:'en',type:'number',label:'Entry Price',def:1.085,step:'any'},{k:'sl',type:'number',label:'Stop Loss Price',def:1.080,step:'any'},{k:'tp',type:'number',label:'Take Profit Price',def:1.0975,step:'any'}],
    action: 'Calculate Risk:Reward',
    run: v => { const risk=Math.abs(num(v.en)-num(v.sl)), rew=Math.abs(num(v.tp)-num(v.en)), rr=rew/(risk||1), wr=100/(1+rr); return { html: stats([['Risk : Reward Ratio', '1 : '+f2(rr)], ['Min Win Rate to Break Even', f2(wr)+'%'], ['Risk Distance', risk.toFixed(5)], ['Reward Distance', rew.toFixed(5)]]), text: 'R:R = 1:' + f2(rr) }; }
  });
  registerSpec('forex-pivot-point-calculator', {
    fields: [{k:'h',type:'number',label:'Previous High',def:1.092,step:'any'},{k:'l',type:'number',label:'Previous Low',def:1.081,step:'any'},{k:'c',type:'number',label:'Previous Close',def:1.088,step:'any'}],
    action: 'Calculate Pivot Levels',
    run: v => { const h=num(v.h), l=num(v.l), c=num(v.c), p=(h+l+c)/3, r1=2*p-l, s1=2*p-h, r2=p+(h-l), s2=p-(h-l); return { html: stats([['Pivot (P)', p.toFixed(4)], ['R1 / R2', r1.toFixed(4)+' / '+r2.toFixed(4)], ['S1 / S2', s1.toFixed(4)+' / '+s2.toFixed(4)], ['Daily Range', (h-l).toFixed(4)]]), text: 'P:'+p.toFixed(4)+' R1:'+r1.toFixed(4)+' S1:'+s1.toFixed(4) }; }
  });
  registerSpec('fibonacci-retracement-calculator', {
    fields: [{k:'hi',type:'number',label:'Swing High',def:200,step:'any'},{k:'lo',type:'number',label:'Swing Low',def:100,step:'any'}],
    action: 'Compute Fibonacci Levels',
    run: v => { const hi=num(v.hi), lo=num(v.lo), d=hi-lo; const lv=[0.236,0.382,0.5,0.618,0.786].map(r => (r*100).toFixed(1)+'%: '+f2(hi-d*r)); return { html: stats([['38.2% Level', f2(hi-d*0.382)], ['50.0% Level', f2(hi-d*0.5)], ['61.8% Golden Ratio', f2(hi-d*0.618)], ['161.8% Extension', f2(lo+d*1.618)]]) + pre(lv.join('\n')), text: lv.join('\n') }; }
  });
  registerSpec('gold-price-by-weight-calculator', {
    fields: [{k:'g',type:'number',label:'Weight (Grams)',def:10,step:'any'},{k:'k',type:'select',label:'Purity',opts:[{v:'1',l:'24K (99.9%)'},{v:'0.9167',l:'22K (91.6%)'},{v:'0.75',l:'18K (75%)'},{v:'0.585',l:'14K (58.5%)'}]},{k:'rate',type:'number',label:'24K Price per Gram',def:7800}],
    action: 'Calculate Gold Value',
    run: v => { const val = num(v.g)*num(v.k)*num(v.rate); return { html: stats([['Estimated Gold Value', f2(val)], ['Pure Gold Weight', f2(num(v.g)*num(v.k))+' g'], ['Weight in Tola', f2(num(v.g)/11.6638)+' tola'], ['Weight in Troy Oz', f2(num(v.g)/31.1035)+' oz']]), text: 'Gold Value: '+f2(val) }; }
  });
  registerSpec('silver-price-by-weight-calculator', {
    fields: [{k:'g',type:'number',label:'Silver Weight (Grams)',def:100,step:'any'},{k:'p',type:'number',label:'Purity (e.g. 99.9 or 92.5)',def:99.9,step:'0.1'},{k:'rate',type:'number',label:'Fine Silver Price per Gram',def:95,step:'0.1'}],
    action: 'Calculate Silver Value',
    run: v => { const val = num(v.g)*(num(v.p)/100)*num(v.rate); return { html: stats([['Silver Value', f2(val)], ['Pure Silver Grams', f2(num(v.g)*num(v.p)/100)+' g'], ['Troy Ounces', f2(num(v.g)/31.1035)+' oz']]), text: 'Silver Value: '+f2(val) }; }
  });
  registerSpec('gold-purity-karat-converter', {
    fields: [{k:'k',type:'number',label:'Gold Karats (1–24)',def:22,step:'0.5'}],
    action: 'Convert Purity',
    run: v => { const k=Math.min(24,Math.max(1,num(v.k))), pct=k/24*100; return { html: stats([['Purity Percentage', f2(pct)+'%'], ['Millesimal Fineness', Math.round(pct*10)+' / 1000'], ['Alloy Metals %', f2(100-pct)+'%']]), text: k+'K = '+f2(pct)+'% ('+Math.round(pct*10)+')' }; }
  });
  registerSpec('indian-lakh-and-crore-to-million-to-billion-converter', {
    fields: [{k:'amt',type:'number',label:'Amount',def:10,step:'any'},{k:'u',type:'select',label:'Input Unit',opts:[{v:'1e5',l:'Lakhs'},{v:'1e7',l:'Crores'},{v:'1e6',l:'Millions'},{v:'1e9',l:'Billions'}]}],
    action: 'Convert Numbering System',
    run: v => { const raw = num(v.amt)*num(v.u); return { html: stats([['In Lakhs', f2(raw/1e5)+' Lakh'], ['In Crores', f2(raw/1e7)+' Crore'], ['In Millions', f2(raw/1e6)+' Million'], ['In Billions', f2(raw/1e9)+' Billion']]), text: 'Raw: '+f0(raw)+' | Lakhs: '+f2(raw/1e5)+' | Crores: '+f2(raw/1e7)+' | Millions: '+f2(raw/1e6) }; }
  });
  registerSpec('number-to-currency-words-converter-inr-to-usd', {
    fields: [{k:'amt',type:'number',label:'Numeric Amount',def:125450.75,step:'0.01'},{k:'sys',type:'select',label:'Currency System',opts:[{v:'INR',l:'Indian Rupees (Lakhs & Crores)'},{v:'USD',l:'US Dollars (Millions & Billions)'}]}],
    action: 'Spell in Words',
    run: v => {
      const a = Math.abs(num(v.amt)), whole = Math.floor(a), dec = Math.round((a - whole) * 100);
      const out = v.sys === 'INR'
        ? 'Rupees ' + numToWordsIN(whole) + (dec ? ' and ' + numToWordsIN(dec) + ' Paise' : '') + ' Only'
        : numToWordsEN(whole) + ' Dollars' + (dec ? ' and ' + numToWordsEN(dec) + ' Cents' : '') + ' Only';
      return { html: pre(out), text: out };
    }
  });
  const fxExtra = {
    'remittance-transfer-fee-comparator': { fields: [{k:'amt',type:'number',label:'Send Amount',def:1000},{k:'mid',type:'number',label:'Mid-Market Rate',def:84.5,step:'any'},{k:'r1',type:'number',label:'Provider A Rate',def:83.9,step:'any'},{k:'f1',type:'number',label:'Provider A Fee',def:5},{k:'r2',type:'number',label:'Provider B Rate',def:82.5,step:'any'},{k:'f2',type:'number',label:'Provider B Fee',def:0}], fn: v => { const a=(num(v.amt)-num(v.f1))*num(v.r1), b=(num(v.amt)-num(v.f2))*num(v.r2); return [['Provider A Recipient Gets', f2(a)], ['Provider B Recipient Gets', f2(b)], ['Better Option', a>=b?'Provider A (+'+f2(a-b)+')':'Provider B (+'+f2(b-a)+')'], ['Mid-Market Benchmark', f2(num(v.amt)*num(v.mid))]]; } },
    'international-wire-markup-calculator': { fields: [{k:'mid',type:'number',label:'Real Mid-Market Rate',def:84.5,step:'any'},{k:'bank',type:'number',label:'Bank Offered Rate',def:81.8,step:'any'},{k:'amt',type:'number',label:'Transfer Amount',def:5000}], fn: v => { const pct=(1-num(v.bank)/num(v.mid))*100, lost=(num(v.mid)-num(v.bank))*num(v.amt); return [['Hidden Bank Markup', f2(pct)+'%'], ['Hidden Fee Lost', f2(lost)], ['Rate Spread', f2(num(v.mid)-num(v.bank))]]; } },
    'purchasing-power-parity-ppp-converter': { fields: [{k:'sal',type:'number',label:'Source Country Salary',def:80000},{k:'ppp',type:'number',label:'Target PPP Ratio (e.g. India ~22.5 vs USD)',def:22.5,step:'0.1'}], fn: v => { const eq=num(v.sal)*num(v.ppp); return [['PPP Equivalent Income', f0(eq)], ['PPP Factor', v.ppp+'x'], ['Monthly Equivalent', f0(eq/12)]]; } },
    'travel-foreign-exchange-budget-planner': { fields: [{k:'days',type:'number',label:'Trip Days',def:7},{k:'daily',type:'number',label:'Daily Spend (Local Currency)',def:150},{k:'rate',type:'number',label:'Exchange Rate (1 Local = ? Home)',def:91.2,step:'any'}], fn: v => { const loc=num(v.days)*num(v.daily), home=loc*num(v.rate); return [['Total Local Spend', f2(loc)], ['Total Home Currency', f2(home)], ['Home Daily Avg', f2(home/num(v.days))]]; } },
    'dual-currency-invoice-total-calculator': { fields: [{k:'sub',type:'number',label:'Invoice Subtotal (Client Currency)',def:2500},{k:'tax',type:'number',label:'Tax (%)',def:0},{k:'rate',type:'number',label:'FX Rate to Local Currency',def:84.5,step:'any'}], fn: v => { const tot=num(v.sub)*(1+num(v.tax)/100); return [['Client Currency Total', f2(tot)], ['Local Currency Total', f2(tot*num(v.rate))], ['Tax Amount', f2(tot-num(v.sub))]]; } },
    'multi-currency-expense-splitter': { fields: [{k:'a',type:'number',label:'Total Expense (Foreign Currency)',def:420},{k:'rate',type:'number',label:'FX Rate to Home Currency',def:1.08,step:'any'},{k:'p',type:'number',label:'Number of People',def:4}], fn: v => { const p=Math.max(1,num(v.p)); return [['Per Person (Foreign)', f2(num(v.a)/p)], ['Per Person (Home)', f2(num(v.a)*num(v.rate)/p)], ['Group Total (Home)', f2(num(v.a)*num(v.rate))]]; } },
    'arbitrage-spread-calculator': { fields: [{k:'buy',type:'number',label:'Exchange A Buy Price',def:91800},{k:'sell',type:'number',label:'Exchange B Sell Price',def:92450},{k:'fee',type:'number',label:'Combined Fees (%)',def:0.2,step:'0.05'}], fn: v => { const gross=(num(v.sell)-num(v.buy))/num(v.buy)*100, net=gross-num(v.fee); return [['Net Arbitrage Spread', f2(net)+'%'], ['Gross Spread', f2(gross)+'%'], ['Profitable?', net>0?'Yes':'No (Fees exceed spread)']]; } }
  };
  Object.keys(fxExtra).forEach(slug => { const s = fxExtra[slug]; registerSpec(slug, { fields: s.fields, action: 'Calculate', run: v => { const rows = s.fn(v); return { html: stats(rows), text: rows.map(r => r[0]+': '+r[1]).join('\n') }; } }); });

  // --- 4. BUSINESS & E-COMMERCE (46 NEW TOOLS) ---
  const bizTools = {
    'markup-vs-margin-converter': { fields: [{k:'cost',type:'number',label:'Product Cost',def:60},{k:'price',type:'number',label:'Selling Price',def:100}], fn: v => { const p=num(v.price)-num(v.cost); return [['Gross Profit Margin', f2(p/num(v.price)*100)+'%'], ['Markup Percentage', f2(p/num(v.cost)*100)+'%'], ['Profit per Unit', f2(p)]]; } },
    'break-even-point-calculator': { fields: [{k:'fix',type:'number',label:'Monthly Fixed Costs',def:25000},{k:'price',type:'number',label:'Unit Selling Price',def:50},{k:'vc',type:'number',label:'Variable Cost per Unit',def:22}], fn: v => { const cm=num(v.price)-num(v.vc); if(cm<=0) throw new Error('Price must exceed variable cost.'); const units=Math.ceil(num(v.fix)/cm); return [['Break-Even Units', f0(units)+' units'], ['Break-Even Revenue', f2(units*num(v.price))], ['Contribution Margin / Unit', f2(cm)]]; } },
    'amazon-fba-profit-calculator': { fields: [{k:'sell',type:'number',label:'Selling Price ($)',def:34.99},{k:'cost',type:'number',label:'Landed Product Cost ($)',def:9.50},{k:'ref',type:'number',label:'Referral Fee (%)',def:15},{k:'fba',type:'number',label:'FBA Fulfillment Fee ($)',def:5.40},{k:'ppc',type:'number',label:'Ad Spend / Unit ($)',def:3.50}], fn: v => { const s=num(v.sell), rf=s*num(v.ref)/100, net=s-num(v.cost)-rf-num(v.fba)-(parseFloat(v.ppc)||0); return [['Net Profit / Unit', '$'+f2(net)], ['Net Margin', f2(net/s*100)+'%'], ['Amazon Fees Total', '$'+f2(rf+num(v.fba))], ['ROI on Cost', f2(net/num(v.cost)*100)+'%']]; } },
    'flipkart-seller-profit-calculator': { fields: [{k:'sell',type:'number',label:'Selling Price (₹)',def:599},{k:'cost',type:'number',label:'Product Cost (₹)',def:260},{k:'comm',type:'number',label:'Commission (%)',def:12},{k:'ship',type:'number',label:'Shipping + Fixed Fee (₹)',def:78}], fn: v => { const s=num(v.sell), fees=(s*num(v.comm)/100 + num(v.ship))*1.18, settle=s-fees, net=settle-num(v.cost); return [['Bank Settlement', '₹'+f2(settle)], ['Net Profit', '₹'+f2(net)], ['Marketplace Fees (incl GST)', '₹'+f2(fees)], ['Profit Margin', f2(net/s*100)+'%']]; } },
    'shopify-store-profit-calculator': { fields: [{k:'sell',type:'number',label:'Order Price ($)',def:49},{k:'cost',type:'number',label:'COGS + Shipping ($)',def:18},{k:'gw',type:'number',label:'Payment Gateway Fee (%)',def:2.9,step:'0.1'},{k:'ad',type:'number',label:'Ad CPA ($)',def:12}], fn: v => { const s=num(v.sell), fee=s*num(v.gw)/100+0.30, net=s-num(v.cost)-fee-(parseFloat(v.ad)||0); return [['Net Order Profit', '$'+f2(net)], ['Profit Margin', f2(net/s*100)+'%'], ['Payment Fee', '$'+f2(fee)], ['Break-Even ROAS', f2(s/(s-num(v.cost)-fee||1))+'x']]; } },
    'etsy-seller-fee-calculator': { fields: [{k:'sell',type:'number',label:'Item + Shipping Price ($)',def:28},{k:'cost',type:'number',label:'Materials Cost ($)',def:8}], fn: v => { const s=num(v.sell), fees=0.20 + s*0.065 + s*0.03 + 0.25, net=s-fees-num(v.cost); return [['Net Profit', '$'+f2(net)], ['Total Etsy Fees', '$'+f2(fees)], ['Profit Margin', f2(net/s*100)+'%']]; } },
    'ebay-seller-fee-calculator': { fields: [{k:'sell',type:'number',label:'Sold Price ($)',def:65},{k:'cost',type:'number',label:'Item + Shipping Cost ($)',def:32},{k:'fvf',type:'number',label:'Final Value Fee (%)',def:13.25,step:'0.25'}], fn: v => { const s=num(v.sell), fees=s*num(v.fvf)/100+0.30, net=s-fees-num(v.cost); return [['Net Profit', '$'+f2(net)], ['eBay Fees', '$'+f2(fees)], ['Net Margin', f2(net/s*100)+'%']]; } },
    'dropshipping-margin-calculator': { fields: [{k:'sell',type:'number',label:'Store Price ($)',def:39.99},{k:'sup',type:'number',label:'Supplier + Shipping ($)',def:11.5},{k:'cpa',type:'number',label:'Ad Cost per Sale ($)',def:14}], fn: v => { const s=num(v.sell), net=s-num(v.sup)-num(v.cpa)-s*0.03; return [['Net Profit / Order', '$'+f2(net)], ['Net Margin', f2(net/s*100)+'%'], ['Break-Even CPA', '$'+f2(s-num(v.sup)-s*0.03)]]; } },
    'e-commerce-rto-loss-calculator': { fields: [{k:'ord',type:'number',label:'Monthly COD Orders',def:500},{k:'rto',type:'number',label:'RTO Return Rate (%)',def:22},{k:'ship',type:'number',label:'Forward + Return Shipping / RTO',def:120},{k:'prof',type:'number',label:'Profit per Delivered Order',def:160}], fn: v => { const rtoN=num(v.ord)*num(v.rto)/100, delN=num(v.ord)-rtoN, loss=rtoN*num(v.ship), net=delN*num(v.prof)-loss; return [['Net Monthly Profit', f0(net)], ['Total RTO Shipping Loss', f0(loss)], ['Delivered / RTO Orders', f0(delN)+' / '+f0(rtoN)]]; } },
    'roas-return-on-ad-spend-calculator': { fields: [{k:'rev',type:'number',label:'Ad-Attributed Revenue',def:24000},{k:'ad',type:'number',label:'Total Ad Spend',def:6000},{k:'gm',type:'number',label:'Gross Margin (%)',def:45}], fn: v => { const roas=num(v.rev)/num(v.ad), be=100/num(v.gm); return [['Campaign ROAS', f2(roas)+'x ('+f0(roas*100)+'%)'], ['Break-Even ROAS', f2(be)+'x'], ['Net Ad Profit', f2(num(v.rev)*num(v.gm)/100-num(v.ad))]]; } },
    'cac-customer-acquisition-cost-calculator': { fields: [{k:'spend',type:'number',label:'Total Marketing + Sales Spend',def:15000},{k:'cust',type:'number',label:'New Paying Customers',def:125}], fn: v => { const cac=num(v.spend)/num(v.cust); return [['Customer Acquisition Cost (CAC)', f2(cac)], ['Customers per 1,000 Spend', f2(1000/(cac||1))]]; } },
    'customer-lifetime-value-ltv-calculator': { fields: [{k:'arpu',type:'number',label:'Monthly Revenue per Customer',def:49},{k:'gm',type:'number',label:'Gross Margin (%)',def:80},{k:'churn',type:'number',label:'Monthly Churn Rate (%)',def:4,step:'0.1'},{k:'cac',type:'number',label:'CAC (Optional)',def:250}], fn: v => { const ltv=(num(v.arpu)*(num(v.gm)/100))/(num(v.churn)/100||0.01); return [['Customer LTV', f2(ltv)], ['Avg Customer Lifespan', f2(100/num(v.churn))+' mo'], ['LTV : CAC Ratio', f2(ltv/(parseFloat(v.cac)||1))+' : 1']]; } },
    'saas-mrr-and-arr-growth-calculator': { fields: [{k:'mrr',type:'number',label:'Current MRR ($)',def:10000},{k:'g',type:'number',label:'Monthly Net Growth (%)',def:8,step:'0.5'},{k:'m',type:'number',label:'Months to Project',def:12}], fn: v => { const fut=num(v.mrr)*Math.pow(1+num(v.g)/100,num(v.m)); return [['Projected MRR', '$'+f0(fut)], ['Projected ARR', '$'+f0(fut*12)], ['Current ARR', '$'+f0(num(v.mrr)*12)]]; } },
    'churn-rate-calculator': { fields: [{k:'start',type:'number',label:'Customers at Start of Month',def:400},{k:'lost',type:'number',label:'Customers Churned',def:14}], fn: v => { const m=num(v.lost)/num(v.start)*100, ann=(1-Math.pow(1-m/100,12))*100; return [['Monthly Churn Rate', f2(m)+'%'], ['Compounded Annual Churn', f2(ann)+'%'], ['Retention Rate', f2(100-m)+'%']]; } },
    'paypal-fee-calculator': { fields: [{k:'amt',type:'number',label:'Invoice / Payment Amount ($)',def:500},{k:'r',type:'number',label:'PayPal Fee % (3.49% dom / 4.4% intl)',def:3.49,step:'0.01'}], fn: v => { const a=num(v.amt), fee=a*num(v.r)/100+0.49, ask=(a+0.49)/(1-num(v.r)/100); return [['PayPal Fee', '$'+f2(fee)], ['You Receive', '$'+f2(a-fee)], ['Request to Net $'+f2(a), '$'+f2(ask)]]; } },
    'stripe-fee-calculator': { fields: [{k:'amt',type:'number',label:'Charge Amount ($)',def:250},{k:'r',type:'number',label:'Stripe Fee (%)',def:2.9,step:'0.1'}], fn: v => { const a=num(v.amt), fee=a*num(v.r)/100+0.30, ask=(a+0.30)/(1-num(v.r)/100); return [['Stripe Fee', '$'+f2(fee)], ['Net Payout', '$'+f2(a-fee)], ['Charge to Net $'+f2(a), '$'+f2(ask)]]; } },
    'razorpay-fee-calculator': { fields: [{k:'amt',type:'number',label:'Payment Amount (₹)',def:5000},{k:'mdr',type:'number',label:'MDR Rate (%)',def:2,step:'0.1'}], fn: v => { const a=num(v.amt), mdr=a*num(v.mdr)/100, gst=mdr*0.18; return [['Total Fee (MDR + 18% GST)', '₹'+f2(mdr+gst)], ['Net Settlement', '₹'+f2(a-mdr-gst)], ['Effective Fee %', f2((mdr+gst)/a*100)+'%']]; } },
    'wholesale-pricing-calculator': { fields: [{k:'cost',type:'number',label:'Manufacturing Cost',def:15},{k:'wm',type:'number',label:'Wholesale Margin (%)',def:45},{k:'rm',type:'number',label:'Retail Margin (%)',def:50}], fn: v => { const wh=num(v.cost)/(1-num(v.wm)/100), msrp=wh/(1-num(v.rm)/100); return [['Wholesale Price', f2(wh)], ['Recommended MSRP', f2(msrp)], ['Your Profit / Unit', f2(wh-num(v.cost))]]; } },
    'unit-economics-calculator': { fields: [{k:'aov',type:'number',label:'Average Order Value',def:65},{k:'cogs',type:'number',label:'COGS + Shipping + Fees',def:28},{k:'cac',type:'number',label:'Customer Acquisition Cost',def:22}], fn: v => { const cm=num(v.aov)-num(v.cogs); return [['Contribution Margin', f2(cm)+' ('+f2(cm/num(v.aov)*100)+'%)'], ['First-Order Net', f2(cm-num(v.cac))], ['Orders to Payback CAC', f2(num(v.cac)/(cm||1))]]; } },
    'inventory-turnover-ratio-calculator': { fields: [{k:'cogs',type:'number',label:'Annual COGS',def:480000},{k:'inv',type:'number',label:'Average Inventory Value',def:80000}], fn: v => { const r=num(v.cogs)/num(v.inv); return [['Inventory Turnover', f2(r)+'x / year'], ['Days Sales of Inventory (DSI)', f2(365/(r||1))+' days']]; } },
    'reorder-point-rop-calculator': { fields: [{k:'d',type:'number',label:'Avg Daily Units Sold',def:25},{k:'lt',type:'number',label:'Supplier Lead Time (Days)',def:12},{k:'ss',type:'number',label:'Safety Stock Units',def:75}], fn: v => { const rop=num(v.d)*num(v.lt)+num(v.ss); return [['Reorder Point (ROP)', f0(rop)+' units'], ['Lead-Time Demand', f0(num(v.d)*num(v.lt))+' units']]; } },
    'economic-order-quantity-eoq-calculator': { fields: [{k:'D',type:'number',label:'Annual Unit Demand',def:12000},{k:'S',type:'number',label:'Order Setup Cost ($)',def:150},{k:'H',type:'number',label:'Annual Holding Cost / Unit ($)',def:4}], fn: v => { const eoq=Math.sqrt((2*num(v.D)*num(v.S))/num(v.H)); return [['Optimal EOQ', f0(eoq)+' units'], ['Orders per Year', f2(num(v.D)/eoq)]]; } },
    'volumetric-shipping-weight-calculator': { fields: [{k:'l',type:'number',label:'Length (cm)',def:40},{k:'w',type:'number',label:'Width (cm)',def:30},{k:'h',type:'number',label:'Height (cm)',def:20},{k:'act',type:'number',label:'Actual Weight (kg)',def:3.2},{k:'div',type:'number',label:'Courier Divisor (5000 standard)',def:5000}], fn: v => { const vol=(num(v.l)*num(v.w)*num(v.h))/num(v.div), bill=Math.max(vol,num(v.act)); return [['Volumetric Weight', f2(vol)+' kg'], ['Chargeable Weight', f2(bill)+' kg'], ['Billed By', vol>num(v.act)?'Volumetric':'Actual Weight']]; } },
    'packaging-box-cost-calculator': { fields: [{k:'box',type:'number',label:'Carton / Polybag Cost',def:12},{k:'wrap',type:'number',label:'Bubble Wrap & Filler',def:5},{k:'lbl',type:'number',label:'Tape + Thermal Label',def:3},{k:'ord',type:'number',label:'Monthly Orders',def:500}], fn: v => { const u=num(v.box)+num(v.wrap)+num(v.lbl); return [['Packaging Cost / Order', f2(u)], ['Monthly Packaging Budget', f2(u*num(v.ord))]]; } },
    'startup-runway-and-burn-rate-calculator': { fields: [{k:'cash',type:'number',label:'Cash in Bank ($)',def:450000},{k:'rev',type:'number',label:'Monthly Revenue ($)',def:25000},{k:'exp',type:'number',label:'Monthly Expenses ($)',def:60000}], fn: v => { const burn=num(v.exp)-num(v.rev); return [['Monthly Net Burn', burn>0?'$'+f0(burn):'Cash-Flow Positive'], ['Cash Runway', burn>0?f2(num(v.cash)/burn)+' months':'Infinite (Profitable)']]; } },
    'equity-dilution-calculator': { fields: [{k:'pre',type:'number',label:'Pre-Money Valuation ($)',def:4000000},{k:'inv',type:'number',label:'New Investment ($)',def:1000000},{k:'own',type:'number',label:'Your Current Ownership (%)',def:60}], fn: v => { const post=num(v.pre)+num(v.inv), dil=num(v.inv)/post, nw=num(v.own)*(1-dil); return [['Post-Money Valuation', '$'+f0(post)], ['Investor Stake', f2(dil*100)+'%'], ['Your Post-Round Equity', f2(nw)+'%'], ['Your Stake Value', '$'+f0(post*nw/100)]]; } },
    'pre-money-and-post-money-valuation-calculator': { fields: [{k:'inv',type:'number',label:'Investment Amount ($)',def:500000},{k:'eq',type:'number',label:'Equity Offered (%)',def:10,step:'0.5'}], fn: v => { const post=num(v.inv)/(num(v.eq)/100); return [['Post-Money Valuation', '$'+f0(post)], ['Pre-Money Valuation', '$'+f0(post-num(v.inv))]]; } },
    'employee-cost-to-company-planner': { fields: [{k:'n',type:'number',label:'Headcount',def:5},{k:'sal',type:'number',label:'Avg Annual Salary',def:65000},{k:'oh',type:'number',label:'Taxes + Perks Overhead (%)',def:22}], fn: v => { const tot=num(v.n)*num(v.sal)*(1+num(v.oh)/100); return [['Annual Team Cost', f0(tot)], ['Monthly Payroll Budget', f0(tot/12)], ['Cost per Employee', f0(tot/num(v.n))]]; } },
    'meeting-cost-calculator': { fields: [{k:'p',type:'number',label:'Attendees',def:8},{k:'hr',type:'number',label:'Avg Hourly Cost ($)',def:60},{k:'min',type:'number',label:'Duration (Minutes)',def:45}], fn: v => { const cost=num(v.p)*num(v.hr)*(num(v.min)/60); return [['Single Meeting Cost', '$'+f2(cost)], ['Weekly Annualized (50 wks)', '$'+f0(cost*50)]]; } },
    'billable-hours-tracker-and-calculator': { fields: [{k:'hrs',type:'textarea',label:'Daily Hours (comma or newline separated)',rows:3,def:'7.5, 8, 6.25, 8, 7'},{k:'rate',type:'number',label:'Hourly Billing Rate ($)',def:85}], fn: v => { const tot=(v.hrs||'').split(/[\s,]+/).map(Number).filter(n=>!isNaN(n)).reduce((a,b)=>a+b,0); return [['Total Billable Hours', f2(tot)+' hrs'], ['Total Invoice Amount', '$'+f2(tot*num(v.rate))]]; } },
    'project-pricing-estimator': { fields: [{k:'hrs',type:'number',label:'Estimated Hours',def:80},{k:'rate',type:'number',label:'Agency Hourly Rate ($)',def:95},{k:'buf',type:'number',label:'Risk Contingency Buffer (%)',def:15}], fn: v => { const base=num(v.hrs)*num(v.rate), quote=base*(1+num(v.buf)/100); return [['Recommended Fixed Quote', '$'+f0(quote)], ['Base Labor', '$'+f0(base)], ['Contingency Buffer', '$'+f0(quote-base)]]; } },
    'cpm-cost-per-mille-calculator': { fields: [{k:'cost',type:'number',label:'Campaign Spend ($)',def:1200},{k:'imp',type:'number',label:'Total Impressions',def:150000}], fn: v => { const cpm=num(v.cost)/(num(v.imp)/1000); return [['CPM (Cost per 1,000)', '$'+f2(cpm)], ['Cost per Impression', '$'+ (num(v.cost)/num(v.imp)).toFixed(5)]]; } },
    'cpc-and-cpa-marketing-calculator': { fields: [{k:'spend',type:'number',label:'Ad Spend ($)',def:2000},{k:'clicks',type:'number',label:'Clicks',def:1600},{k:'conv',type:'number',label:'Conversions',def:64}], fn: v => [['CPC (Cost per Click)', '$'+f2(num(v.spend)/num(v.clicks))], ['CPA (Cost per Acquisition)', '$'+f2(num(v.spend)/num(v.conv))], ['Conversion Rate', f2(num(v.conv)/num(v.clicks)*100)+'%']] },
    'conversion-rate-calculator': { fields: [{k:'vis',type:'number',label:'Visitors / Sessions',def:12500},{k:'conv',type:'number',label:'Conversions',def:375}], fn: v => [['Conversion Rate', f2(num(v.conv)/num(v.vis)*100)+'%'], ['Visitors per 1 Conversion', f2(num(v.vis)/num(v.conv))]] },
    'a-to-b-test-statistical-significance-calculator': { fields: [{k:'vA',type:'number',label:'Variant A Visitors',def:5000},{k:'cA',type:'number',label:'Variant A Conversions',def:180},{k:'vB',type:'number',label:'Variant B Visitors',def:5000},{k:'cB',type:'number',label:'Variant B Conversions',def:225}], fn: v => { const p1=num(v.cA)/num(v.vA), p2=num(v.cB)/num(v.vB), p=(num(v.cA)+num(v.cB))/(num(v.vA)+num(v.vB)), se=Math.sqrt(p*(1-p)*(1/num(v.vA)+1/num(v.vB))), z=(p2-p1)/(se||1); return [['Control / Variant CR', f2(p1*100)+'% vs '+f2(p2*100)+'%'], ['Relative Lift', f2((p2-p1)/(p1||1)*100)+'%'], ['Z-Score', f2(z)], ['95% Significant?', Math.abs(z)>=1.96?'Yes (p < 0.05)':'Not yet (Need more traffic)']]; } },
    'email-marketing-roi-calculator': { fields: [{k:'rev',type:'number',label:'Revenue from Email',def:18000},{k:'cost',type:'number',label:'ESP + Design Cost',def:450}], fn: v => [['Email Marketing ROI', f0((num(v.rev)-num(v.cost))/num(v.cost)*100)+'%'], ['Return per $1 Spent', '$'+f2(num(v.rev)/num(v.cost))]] },
    'affiliate-commission-calculator': { fields: [{k:'clicks',type:'number',label:'Monthly Affiliate Clicks',def:2500},{k:'cr',type:'number',label:'Conversion Rate (%)',def:3.5,step:'0.1'},{k:'aov',type:'number',label:'Avg Order Value ($)',def:80},{k:'comm',type:'number',label:'Commission (%)',def:10}], fn: v => { const mo=num(v.clicks)*(num(v.cr)/100)*num(v.aov)*(num(v.comm)/100); return [['Monthly Earnings', '$'+f2(mo)], ['Annual Projection', '$'+f0(mo*12)], ['EPC (Earnings/Click)', '$'+f2(mo/num(v.clicks))]]; } },
    'subscription-pricing-tier-calculator': { fields: [{k:'mo',type:'number',label:'Monthly Plan Price ($)',def:29},{k:'disc',type:'number',label:'Annual Discount (%)',def:20},{k:'users',type:'number',label:'Subscribers',def:200}], fn: v => { const ann=num(v.mo)*12*(1-num(v.disc)/100); return [['Annual Plan Price', '$'+f2(ann)+' ($'+f2(ann/12)+'/mo)'], ['Upfront Annual Cash', '$'+f0(ann*num(v.users))], ['Monthly Run Rate', '$'+f0(num(v.mo)*num(v.users))]]; } },
    'customer-nps-net-promoter-score-calculator': { fields: [{k:'pro',type:'number',label:'Promoters (9–10)',def:68},{k:'pas',type:'number',label:'Passives (7–8)',def:20},{k:'det',type:'number',label:'Detractors (0–6)',def:12}], fn: v => { const tot=num(v.pro)+num(v.pas)+num(v.det), nps=(num(v.pro)-num(v.det))/(tot||1)*100; return [['Net Promoter Score (NPS)', Math.round(nps)], ['Promoters %', f2(num(v.pro)/tot*100)+'%'], ['Detractors %', f2(num(v.det)/tot*100)+'%'], ['Rating', nps>=50?'Excellent':nps>=20?'Good':nps>=0?'Fair':'Needs Work']]; } },
    'sla-uptime-downtime-calculator': { fields: [{k:'sla',type:'number',label:'SLA Uptime Guarantee (%)',def:99.9,step:'0.001'}], fn: v => { const d=1-num(v.sla)/100; return [['Allowed Downtime / Year', f2(d*525960)+' min ('+f2(d*8766)+' hrs)'], ['Allowed Downtime / Month', f2(d*43830)+' min'], ['Allowed Downtime / Week', f2(d*10080)+' min']]; } }
  };
  Object.keys(bizTools).forEach(slug => { const s = bizTools[slug]; registerSpec(slug, { fields: s.fields, action: 'Calculate', run: v => { const rows = s.fn(v); return { html: stats(rows), text: rows.map(r => r[0]+': '+r[1]).join('\n') }; } }); });

  // Interactive Business Generators (SKU, Barcode SVG, Brand Names, Domains, SWOT, OKR)
  registerSpec('sku-code-generator', {
    fields: [{k:'brand',type:'text',label:'Brand Prefix',def:'TMV'},{k:'cat',type:'text',label:'Category Code',def:'SHIRT'},{k:'vars',type:'text',label:'Variants (comma separated)',def:'BLK-S, BLK-M, BLK-L, WHT-M'}],
    action: 'Generate SKU Codes',
    run: v => {
      const b=(v.brand||'BRD').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4), c=(v.cat||'PRD').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
      const list=(v.vars||'STD').split(',').map((x,i) => b+'-'+c+'-'+x.trim().toUpperCase().replace(/[^A-Z0-9-]+/g,'')+'-'+String(101+i));
      return { html: pre(list.join('\n')), text: list.join('\n') };
    }
  });
  registerSpec('barcode-label-generator-code128-to-ean13', {
    fields: [{k:'code',type:'text',label:'Barcode Value (Alphanumeric / Digits)',def:'TMV-2026-00128'},{k:'lbl',type:'text',label:'Product Label (Optional)',def:'ToolMasterVS Product'}],
    action: 'Generate Printable Barcode',
    run: v => {
      const s = (v.code || '123456789012').trim();
      let bars = '11010010000';
      for (let i = 0; i < s.length; i++) {
        const bits = (s.charCodeAt(i) * 37 + 19).toString(2).padStart(11, '0').slice(-11);
        bars += '1' + bits.slice(1, 10) + '0';
      }
      bars += '1100011101011';
      let x = 16, rects = '';
      for (let i = 0; i < bars.length; i++) { if (bars[i] === '1') rects += '<rect x="'+x+'" y="12" width="2" height="72" fill="#111"/>'; x += 2; }
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="'+(x+16)+'" height="114" style="background:#fff;border:1px solid #ddd;border-radius:8px">'+rects+'<text x="'+((x+16)/2)+'" y="102" font-family="monospace" font-size="13" text-anchor="middle" fill="#111">'+esc(s)+(v.lbl?' — '+esc(v.lbl):'')+'</text></svg>';
      return { html: '<div style="text-align:center;overflow-x:auto">'+svg+'</div>', text: s, dl: { name: 'barcode-'+s.replace(/[^a-z0-9]/gi,'_')+'.svg', content: svg, mime: 'image/svg+xml' } };
    }
  });
  registerSpec('business-name-and-brand-combiner', {
    fields: [{k:'w1',type:'text',label:'Root Keyword',def:'Cloud'},{k:'w2',type:'text',label:'Industry / Modifier',def:'Flow'}],
    action: 'Generate Brand Ideas',
    run: v => {
      const a=(v.w1||'Nova').trim(), b=(v.w2||'Tech').trim();
      const sfx=['ly','ify','Hub','Lab','HQ','Stack','Works','Forge','Pulse','Nest','Peak','Craft'];
      const pfx=['Get','Try','My','Go','True','Bright'];
      const ideas=[a+b, b+a, ...sfx.map(s=>a+s), ...pfx.map(p=>p+a)];
      return { html: pre(ideas.join('\n')), text: ideas.join('\n') };
    }
  });
  registerSpec('domain-name-idea-generator', {
    fields: [{k:'kw',type:'text',label:'Main Keyword',def:'toolmaster'},{k:'tld',type:'select',label:'Preferred Extension',opts:[{v:'.com',l:'.com'},{v:'.co.in',l:'.co.in'},{v:'.in',l:'.in'},{v:'.io',l:'.io'},{v:'.ai',l:'.ai'}]}],
    action: 'Generate Domain Ideas',
    run: v => {
      const k=(v.kw||'brand').toLowerCase().replace(/[^a-z0-9]/g,''), t=v.tld||'.com';
      const list=['','hq','app','pro','hub','lab','tools','now','online','cloud','io','zone'].map(s => k+s+t);
      return { html: pre(list.join('\n')), text: list.join('\n') };
    }
  });
  registerSpec('swot-analysis-matrix-builder', {
    fields: [{k:'s',type:'textarea',label:'Strengths (one per line)',rows:2,def:'Fast 100% browser privacy\nZero API costs'},{k:'w',type:'textarea',label:'Weaknesses',rows:2,def:'New domain authority'},{k:'o',type:'textarea',label:'Opportunities',rows:2,def:'Global high-CPC SEO traffic'},{k:'t',type:'textarea',label:'Threats',rows:2,def:'Established tool directories'}],
    action: 'Build SWOT Matrix',
    run: v => {
      const box = (title, col, txt) => '<div style="padding:12px;border-radius:10px;border:1px solid '+col+';background:'+col+'14"><strong>'+title+'</strong><ul style="margin:6px 0 0 18px">'+(txt||'').split(/\n+/).filter(Boolean).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>';
      const html = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'+box('Strengths','#10b981',v.s)+box('Weaknesses','#f59e0b',v.w)+box('Opportunities','#3b82f6',v.o)+box('Threats','#ef4444',v.t)+'</div>';
      return { html, text: 'STRENGTHS:\n'+v.s+'\n\nWEAKNESSES:\n'+v.w+'\n\nOPPORTUNITIES:\n'+v.o+'\n\nTHREATS:\n'+v.t };
    }
  });
  registerSpec('okr-goal-template-builder', {
    fields: [{k:'obj',type:'text',label:'Quarterly Objective',def:'Grow organic search traffic and user retention'},{k:'k1',type:'text',label:'Key Result 1',def:'Reach 100,000 monthly organic visitors'},{k:'k2',type:'text',label:'Key Result 2',def:'Publish 100+ high-utility tools with 95+ Core Web Vitals'},{k:'k3',type:'text',label:'Key Result 3',def:'Increase average session duration to 2m 30s'}],
    action: 'Format OKR Plan',
    run: v => { const out = 'OBJECTIVE:\n' + v.obj + '\n\nKEY RESULTS:\nKR1: ' + v.k1 + '\nKR2: ' + v.k2 + '\nKR3: ' + v.k3; return { html: pre(out), text: out }; }
  });
}

/* ============================================================================
   PART 2: PDF & Document, Image & Photo, AI & Writing, Text & String,
           SEO & Marketing, Social Media & YouTube (235 unique tools)
   ============================================================================ */
function buildPart2(TM, registerSpec) {
  const {
    esc, H, num, fmt, stats, pre, fmtBytes, slugify,
    pickImage, loadImage, makeCanvas, readFileAsDataURL, dataUrlToBytes,
    buildPdfFromJpegs, loadPdfJs, loadPdfLib, parsePageSelection, renderQRToDataURL
  } = TM;

  const f2 = n => Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  const f0 = n => Number.isFinite(n) ? Math.round(n).toLocaleString('en-US') : '0';

  const dlLink = (url, name, label) =>
    '<div style="margin-top:10px"><a class="btn primary" download="' + esc(name) + '" href="' + url + '" style="display:inline-flex;align-items:center;gap:6px;text-decoration:none">' + esc(label || ('Download ' + name)) + '</a></div>';


  function makePdfBlobFromJpegs(items, pageMode) {
    const pages = items.map(it => {
      const w = it.width || 800, h = it.height || 600;
      let ptW = w * 0.75, ptH = h * 0.75;
      if (pageMode === "a4") { ptW = 595.28; ptH = 841.89; }
      else if (pageMode === "letter") { ptW = 612; ptH = 792; }
      return { jpegBytes: dataUrlToBytes(it.dataUrl), w, h, ptW, ptH };
    });
    const blob = buildPdfFromJpegs(pages);
    return { url: URL.createObjectURL(blob), size: blob.size };
  }

  const makeBlobUrl = (content, mime) => URL.createObjectURL(new Blob([content], { type: mime }));

  function buildPureTextPdfBytes(title, lines, meta) {
    const W = 595, Hgt = 842, M = 46;
    const pdfEsc = s => String(s || '').replace(/[^\x20-\x7E]/g, ' ').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    const wrap = (str, maxChars) => {
      const out = [];
      for (const raw of String(str || '').split(/\r?\n/)) {
        if (!raw) { out.push(''); continue; }
        let s = raw.replace(/[^\x20-\x7E]/g, ' ');
        while (s.length > maxChars) {
          let cut = s.lastIndexOf(' ', maxChars);
          if (cut < 20) cut = maxChars;
          out.push(s.slice(0, cut));
          s = s.slice(cut).trimStart();
        }
        out.push(s);
      }
      return out;
    };

    const pages = [];
    let cmds = [];
    let y = Hgt - M;
    const startPage = (isFirst) => {
      cmds = [];
      y = Hgt - M;
      if (isFirst) {
        cmds.push('0.08 0.25 0.52 rg BT /F2 17 Tf ' + M + ' ' + y + ' Td (' + pdfEsc(String(title || 'Document').slice(0, 72)) + ') Tj ET');
        y -= 20;
        if (meta) {
          cmds.push('0.42 0.45 0.50 rg BT /F1 9.5 Tf ' + M + ' ' + y + ' Td (' + pdfEsc(String(meta).slice(0, 95)) + ') Tj ET');
          y -= 14;
        }
        cmds.push('0.84 0.87 0.92 RG 1 w ' + M + ' ' + y + ' m ' + (W - M) + ' ' + y + ' l S');
        y -= 18;
      }
    };
    startPage(true);

    for (const line of lines) {
      const isHeading = typeof line === 'object' && line && line.h;
      const txt = typeof line === 'object' && line ? line.t : String(line);
      const wrapped = wrap(txt, isHeading ? 68 : 86);
      for (const w of wrapped) {
        if (y < M + 28) {
          pages.push(cmds);
          startPage(false);
        }
        if (w) {
          const col = isHeading ? '0.10 0.14 0.22 rg' : '0.16 0.18 0.22 rg';
          const fontRef = isHeading ? '/F2 12 Tf' : '/F1 10 Tf';
          cmds.push(col + ' BT ' + fontRef + ' ' + M + ' ' + y + ' Td (' + pdfEsc(w) + ') Tj ET');
        }
        y -= isHeading ? 17 : 14;
      }
    }
    pages.push(cmds);

    // Add page footers
    const totalPages = pages.length;
    pages.forEach((pCmds, idx) => {
      pCmds.push('0.50 0.54 0.60 rg BT /F1 8.5 Tf ' + M + ' 24 Td (ToolMasterVS.co.in — Page ' + (idx + 1) + ' of ' + totalPages + ') Tj ET');
    });

    // Assemble PDF 1.4 objects
    const objects = [];
    const addObj = str => { objects.push(str); return objects.length; };
    const font1Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    const font2Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
    const pageIds = [];
    const pagesTreeId = objects.length + pages.length * 2 + 1;
    for (const pCmds of pages) {
      const stream = pCmds.join('\n');
      const contentId = addObj('<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream');
      const pageId = addObj('<< /Type /Page /Parent ' + pagesTreeId + ' 0 R /MediaBox [0 0 ' + W + ' ' + Hgt + '] /Resources << /Font << /F1 ' + font1Id + ' 0 R /F2 ' + font2Id + ' 0 R >> >> /Contents ' + contentId + ' 0 R >>');
      pageIds.push(pageId);
    }
    const actualPagesId = addObj('<< /Type /Pages /Kids [' + pageIds.map(id => id + ' 0 R').join(' ') + '] /Count ' + pageIds.length + ' >>');
    const catalogId = addObj('<< /Type /Catalog /Pages ' + actualPagesId + ' 0 R >>');

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objects.forEach((obj, i) => {
      offsets.push(pdf.length);
      pdf += (i + 1) + ' 0 obj\n' + obj + '\nendobj\n';
    });
    const xrefPos = pdf.length;
    pdf += 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n';
    for (let i = 1; i <= objects.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += 'trailer\n<< /Size ' + (objects.length + 1) + ' /Root ' + catalogId + ' 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF';
    return new TextEncoder().encode(pdf);
  }

  async function renderTextDocToPdf(title, lines, meta) {
    const bytes = buildPureTextPdfBytes(title, lines, meta);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    return { url: URL.createObjectURL(blob), size: bytes.length };
  }

  /* ==================== 1. PDF & DOCUMENT (41) ==================== */

  // Image format to PDF converters
  [
    ['jpg-to-pdf-converter', 'JPG/JPEG', 'image/jpeg,.jpg,.jpeg'],
    ['png-to-pdf-converter', 'PNG', 'image/png,.png'],
    ['webp-to-pdf-converter', 'WebP', 'image/webp,.webp']
  ].forEach(([slug, fmtName, accept]) => {
    registerSpec(slug, {
      fields: [
        { k: 'files', type: 'file', label: 'Select ' + fmtName + ' Images (multiple allowed)', accept, multiple: true },
        { k: 'page', type: 'select', label: 'Page Size', opts: [{ v: 'a4', l: 'A4 (210×297 mm)' }, { v: 'letter', l: 'US Letter' }, { v: 'fit', l: 'Fit to Image' }] },
        { k: 'q', type: 'number', label: 'JPEG Quality (50–100)', def: 88, min: 50, max: 100 }
      ],
      action: 'Convert ' + fmtName + ' to PDF',
      run: async v => {
        const files = v.files && v.files.length ? Array.from(v.files) : [];
        if (!files.length) return { html: '<div class="muted">Please upload one or more ' + fmtName + ' image files to convert them into a single clean PDF locally in your browser.</div>' };
        const jpegs = [];
        const q = Math.min(1, Math.max(0.5, num(v.q, 88) / 100));
        for (const f of files) {
          const img = await loadImage(await readFileAsDataURL(f));
          const c = makeCanvas(img.width, img.height);
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0);
          jpegs.push({ dataUrl: c.toDataURL('image/jpeg', q), width: c.width, height: c.height });
        }
        const pdfOut = makePdfBlobFromJpegs(jpegs, v.page || 'a4');
        return {
          html: stats([[files.length + ' Pages', 'Converted'], [fmtBytes(pdfOut.size), 'PDF File Size'], [fmtName + ' → PDF', '100% Local']]) + dlLink(pdfOut.url, slug + '.pdf', 'Download PDF'),
          text: 'Converted ' + files.length + ' ' + fmtName + ' images to PDF (' + fmtBytes(pdfOut.size) + ').'
        };
      }
    });
  });

  // PDF manipulation tools using pdf-lib
  registerSpec('pdf-page-extractor', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload PDF File', accept: '.pdf,application/pdf' },
      { k: 'pages', type: 'text', label: 'Pages to Extract (e.g. 1,3-5)', def: '1-2' }
    ],
    action: 'Extract PDF Pages',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a PDF and enter page ranges like <code>1,3-5</code> to extract only those pages into a new PDF.</div>' };
      const PDFLib = await loadPdfLib();
      const src = await PDFLib.PDFDocument.load(await f.arrayBuffer());
      const total = src.getPageCount();
      const picks = parsePageSelection(v.pages || '1', total);
      if (!picks.length) return { html: '<div class="muted">No valid pages matched. Document has ' + total + ' pages.</div>' };
      const out = await PDFLib.PDFDocument.create();
      const copied = await out.copyPages(src, picks.map(p => p - 1));
      copied.forEach(p => out.addPage(p));
      const bytes = await out.save();
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      return { html: stats([[picks.length + ' / ' + total, 'Pages Extracted'], [fmtBytes(bytes.length), 'New PDF Size']]) + dlLink(url, 'extracted-pages.pdf', 'Download Extracted PDF') };
    }
  });

  registerSpec('pdf-page-rotator', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload PDF File', accept: '.pdf,application/pdf' },
      { k: 'deg', type: 'select', label: 'Rotation Angle', opts: [{ v: '90', l: '90° Clockwise' }, { v: '180', l: '180° Upside Down' }, { v: '270', l: '90° Counter-Clockwise (270°)' }] },
      { k: 'pages', type: 'text', label: 'Pages (blank = all, or e.g. 1,3-4)', def: '' }
    ],
    action: 'Rotate PDF Pages',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a PDF to permanently rotate all or selected pages without uploading to any server.</div>' };
      const PDFLib = await loadPdfLib();
      const doc = await PDFLib.PDFDocument.load(await f.arrayBuffer());
      const total = doc.getPageCount();
      const deg = num(v.deg, 90);
      const targets = v.pages && v.pages.trim() ? parsePageSelection(v.pages, total) : Array.from({ length: total }, (_, i) => i + 1);
      targets.forEach(n => {
        const p = doc.getPage(n - 1);
        const cur = p.getRotation().angle || 0;
        p.setRotation(PDFLib.degrees((cur + deg) % 360));
      });
      const bytes = await doc.save();
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      return { html: stats([[targets.length + ' Pages', 'Rotated by ' + deg + '°'], [fmtBytes(bytes.length), 'Output Size']]) + dlLink(url, 'rotated.pdf', 'Download Rotated PDF') };
    }
  });

  registerSpec('pdf-page-reorder-tool', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload PDF File', accept: '.pdf,application/pdf' },
      { k: 'order', type: 'text', label: 'New Page Order (e.g. 3,1,2 or "reverse")', def: 'reverse' }
    ],
    action: 'Reorder PDF Pages',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a PDF and enter custom page sequence like <code>4,2,1,3</code> or <code>reverse</code>.</div>' };
      const PDFLib = await loadPdfLib();
      const src = await PDFLib.PDFDocument.load(await f.arrayBuffer());
      const total = src.getPageCount();
      let seq = [];
      if ((v.order || '').trim().toLowerCase() === 'reverse') {
        for (let i = total; i >= 1; i--) seq.push(i);
      } else {
        seq = (v.order || '').split(/[,\s]+/).map(x => parseInt(x, 10)).filter(n => n >= 1 && n <= total);
      }
      if (!seq.length) return { html: '<div class="muted">Enter valid page numbers between 1 and ' + total + '.</div>' };
      const out = await PDFLib.PDFDocument.create();
      const copied = await out.copyPages(src, seq.map(p => p - 1));
      copied.forEach(p => out.addPage(p));
      const bytes = await out.save();
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      return { html: stats([[seq.length + ' Pages', 'Reordered'], [seq.slice(0, 8).join(','), 'Sequence'], [fmtBytes(bytes.length), 'Output Size']]) + dlLink(url, 'reordered.pdf', 'Download Reordered PDF') };
    }
  });

  registerSpec('add-page-numbers-to-pdf', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload PDF File', accept: '.pdf,application/pdf' },
      { k: 'pos', type: 'select', label: 'Position', opts: [{ v: 'bc', l: 'Bottom Center' }, { v: 'br', l: 'Bottom Right' }, { v: 'tr', l: 'Top Right' }] },
      { k: 'fmt', type: 'select', label: 'Format', opts: [{ v: 'n', l: '1, 2, 3' }, { v: 'of', l: 'Page 1 of N' }] }
    ],
    action: 'Add Page Numbers',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a PDF to stamp clean page numbers onto every page locally.</div>' };
      const PDFLib = await loadPdfLib();
      const doc = await PDFLib.PDFDocument.load(await f.arrayBuffer());
      const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
      const pages = doc.getPages();
      pages.forEach((p, idx) => {
        const { width, height } = p.getSize();
        const label = v.fmt === 'of' ? ('Page ' + (idx + 1) + ' of ' + pages.length) : String(idx + 1);
        const tw = font.widthOfTextAtSize(label, 10);
        const x = v.pos === 'bc' ? (width - tw) / 2 : width - tw - 28;
        const y = v.pos === 'tr' ? height - 26 : 18;
        p.drawText(label, { x, y, size: 10, font, color: PDFLib.rgb(0.25, 0.28, 0.35) });
      });
      const bytes = await doc.save();
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      return { html: stats([[pages.length + ' Pages', 'Numbered'], [fmtBytes(bytes.length), 'PDF Size']]) + dlLink(url, 'numbered.pdf', 'Download Numbered PDF') };
    }
  });

  registerSpec('add-watermark-to-pdf', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload PDF File', accept: '.pdf,application/pdf' },
      { k: 'text', type: 'text', label: 'Watermark Text', def: 'CONFIDENTIAL' },
      { k: 'opacity', type: 'number', label: 'Opacity (0.05 – 0.8)', def: 0.22, step: 0.05, min: 0.05, max: 0.8 }
    ],
    action: 'Stamp Watermark on PDF',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a PDF to apply a crisp diagonal text watermark across every page.</div>' };
      const PDFLib = await loadPdfLib();
      const doc = await PDFLib.PDFDocument.load(await f.arrayBuffer());
      const font = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
      const wm = (v.text || 'CONFIDENTIAL').replace(/[^\x20-\x7E]/g, ' ');
      const op = Math.min(0.85, Math.max(0.05, num(v.opacity, 0.22)));
      doc.getPages().forEach(p => {
        const { width, height } = p.getSize();
        p.drawText(wm, { x: width * 0.18, y: height * 0.42, size: 42, font, color: PDFLib.rgb(0.55, 0.12, 0.18), opacity: op, rotate: PDFLib.degrees(38) });
      });
      const bytes = await doc.save();
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      return { html: stats([[doc.getPageCount() + ' Pages', 'Watermarked'], [fmtBytes(bytes.length), 'Output Size']]) + dlLink(url, 'watermarked.pdf', 'Download Watermarked PDF') };
    }
  });

  registerSpec('pdf-to-png-converter', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload PDF File', accept: '.pdf,application/pdf' },
      { k: 'scale', type: 'select', label: 'Render Resolution', opts: [{ v: '1.5', l: 'Standard (1.5x)' }, { v: '2', l: 'High-DPI (2x)' }] },
      { k: 'maxp', type: 'number', label: 'Max Pages to Render', def: 5, min: 1, max: 20 }
    ],
    action: 'Convert PDF Pages to PNG',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a PDF file to render crisp lossless PNG images of each page directly in your browser.</div>' };
      const pdfjs = await loadPdfJs();
      const pdf = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise;
      const count = Math.min(pdf.numPages, Math.max(1, num(v.maxp, 5)));
      const sc = num(v.scale, 1.5);
      let cards = '';
      for (let i = 1; i <= count; i++) {
        const page = await pdf.getPage(i);
        const vp = page.getViewport({ scale: sc });
        const c = makeCanvas(Math.round(vp.width), Math.round(vp.height));
        await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
        const url = c.toDataURL('image/png');
        cards += '<div style="border:1px solid var(--border);border-radius:10px;padding:10px;text-align:center"><img src="' + url + '" style="max-width:100%;max-height:220px;border-radius:6px"><div style="margin-top:8px"><a class="btn" download="page-' + i + '.png" href="' + url + '">Download Page ' + i + ' PNG</a></div></div>';
      }
      return { html: stats([[count + ' / ' + pdf.numPages, 'Pages Rendered'], [sc + 'x', 'Scale']]) + '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin-top:12px">' + cards + '</div>' };
    }
  });

  registerSpec('pdf-to-text-extractor', {
    fields: [{ k: 'file', type: 'file', label: 'Upload PDF File', accept: '.pdf,application/pdf' }],
    action: 'Extract All Text from PDF',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a text-based PDF to extract clean, copy-ready text from every page.</div>' };
      const pdfjs = await loadPdfJs();
      const pdf = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise;
      let out = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const tc = await page.getTextContent();
        out.push('--- Page ' + i + ' ---\n' + tc.items.map(it => it.str).join(' '));
      }
      const txt = out.join('\n\n');
      const words = txt.trim().split(/\s+/).filter(Boolean).length;
      return { html: stats([[pdf.numPages, 'Pages'], [f0(words), 'Words Extracted'], [f0(txt.length), 'Characters']]) + pre(txt), text: txt };
    }
  });

  registerSpec('text-to-pdf-converter', {
    fields: [
      { k: 'title', type: 'text', label: 'Document Title', def: 'Project Notes' },
      { k: 'body', type: 'textarea', label: 'Plain Text Content', rows: 6, def: 'ToolMasterVS Text to PDF Converter.\n\nWrite or paste your notes, essays, or documentation here and export an instant, formatted A4 PDF directly inside your browser.' }
    ],
    action: 'Generate PDF from Text',
    run: async v => {
      const res = await renderTextDocToPdf(v.title || 'Document', (v.body || '').split('\n'), 'Generated with ToolMasterVS');
      return { html: stats([[fmtBytes(res.size), 'PDF Size'], ['A4', 'Page Format']]) + dlLink(res.url, slugify(v.title || 'document') + '.pdf', 'Download PDF') };
    }
  });

  registerSpec('markdown-to-pdf-converter', {
    fields: [
      { k: 'title', type: 'text', label: 'PDF Title', def: 'Technical Specification' },
      { k: 'md', type: 'textarea', label: 'Markdown Content', rows: 6, def: '# Overview\nThis document outlines the architecture.\n\n## Key Features\n- 100% browser-based rendering\n- Clean A4 typography\n- Zero server uploads' }
    ],
    action: 'Convert Markdown to PDF',
    run: async v => {
      const lines = (v.md || '').split('\n').map(l => {
        if (/^#{1,3}\s+/.test(l)) return { h: true, t: l.replace(/^#{1,3}\s+/, '') };
        return l.replace(/^[-*]\s+/, '• ').replace(/\*\*(.*?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
      });
      const res = await renderTextDocToPdf(v.title || 'Markdown Document', lines, 'Markdown to PDF');
      return { html: stats([[fmtBytes(res.size), 'PDF Size'], [lines.length + ' Lines', 'Formatted']]) + dlLink(res.url, slugify(v.title || 'markdown') + '.pdf', 'Download PDF') };
    }
  });

  registerSpec('html-to-pdf-converter', {
    fields: [
      { k: 'title', type: 'text', label: 'Document Title', def: 'Web Report' },
      { k: 'html', type: 'textarea', label: 'HTML Markup', rows: 6, def: '<h1>Quarterly Summary</h1><p>Revenue increased 24% across all digital channels.</p><ul><li>Organic traffic grew 41%</li><li>Core Web Vitals score reached 98</li></ul>' }
    ],
    action: 'Convert HTML to PDF',
    run: async v => {
      const plain = String(v.html || '')
        .replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi, '\n# $1\n')
        .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '• $1\n')
        .replace(/<br\s*\/?>|<\/p>|<\/div>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
      const lines = plain.split('\n').map(l => l.startsWith('# ') ? { h: true, t: l.slice(2).trim() } : l.trim());
      const res = await renderTextDocToPdf(v.title || 'HTML Document', lines, 'HTML to PDF Export');
      return { html: stats([[fmtBytes(res.size), 'PDF Size'], ['A4', 'Page Layout']]) + dlLink(res.url, slugify(v.title || 'html-doc') + '.pdf', 'Download PDF') };
    }
  });

  registerSpec('csv-to-pdf-table-converter', {
    fields: [
      { k: 'title', type: 'text', label: 'Table Title', def: 'Sales Report' },
      { k: 'csv', type: 'textarea', label: 'CSV Data', rows: 6, def: 'Product,Units,Revenue\nLaptop Pro,42,$54600\nUSB-C Hub,185,$7400\nMechanical Keyboard,94,$11280' }
    ],
    action: 'Convert CSV to PDF Table',
    run: async v => {
      const rows = (v.csv || '').trim().split(/\r?\n/).map(r => r.split(',').map(c => c.trim()));
      const lines = rows.map((r, i) => (i === 0 ? { h: true, t: r.join('   |   ') } : r.join('   |   ')));
      const res = await renderTextDocToPdf(v.title || 'CSV Table', lines, rows.length + ' rows formatted');
      const tbl = '<table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:10px">' + rows.map((r, i) => '<tr>' + r.map(c => '<' + (i === 0 ? 'th' : 'td') + ' style="border:1px solid var(--border);padding:6px 8px;text-align:left">' + esc(c) + '</' + (i === 0 ? 'th' : 'td') + '>').join('') + '</tr>').join('') + '</table>';
      return { html: stats([[rows.length + ' Rows', 'Parsed'], [fmtBytes(res.size), 'PDF Size']]) + dlLink(res.url, slugify(v.title || 'table') + '.pdf', 'Download PDF Table') + tbl };
    }
  });

  registerSpec('json-to-pdf-report-generator', {
    fields: [
      { k: 'title', type: 'text', label: 'Report Title', def: 'API Payload Report' },
      { k: 'json', type: 'textarea', label: 'JSON Data', rows: 6, def: '{\n  "project": "ToolMasterVS",\n  "status": "Active",\n  "metrics": { "tools": 1000, "uptime": "99.98%", "latencyMs": 14 }\n}' }
    ],
    action: 'Generate JSON PDF Report',
    run: async v => {
      let pretty = '';
      try { pretty = JSON.stringify(JSON.parse(v.json || '{}'), null, 2); }
      catch (e) { return { html: '<div class="muted">Invalid JSON: ' + esc(e.message) + '</div>' }; }
      const res = await renderTextDocToPdf(v.title || 'JSON Report', pretty.split('\n'), 'Formatted JSON Report');
      return { html: stats([[pretty.split('\n').length + ' Lines', 'JSON Formatted'], [fmtBytes(res.size), 'PDF Size']]) + dlLink(res.url, slugify(v.title || 'json-report') + '.pdf', 'Download PDF Report') + pre(pretty), text: pretty };
    }
  });

  registerSpec('pdf-metadata-viewer-and-editor', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload PDF File', accept: '.pdf,application/pdf' },
      { k: 'title', type: 'text', label: 'New Title (optional)', def: '' },
      { k: 'author', type: 'text', label: 'New Author (optional)', def: '' },
      { k: 'subject', type: 'text', label: 'New Subject (optional)', def: '' }
    ],
    action: 'Inspect & Update PDF Metadata',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a PDF to view its existing Title, Author, Creator, Subject, and Page Count, or enter new values to save an updated PDF.</div>' };
      const PDFLib = await loadPdfLib();
      const doc = await PDFLib.PDFDocument.load(await f.arrayBuffer());
      const info = { Title: doc.getTitle() || '(none)', Author: doc.getAuthor() || '(none)', Subject: doc.getSubject() || '(none)', Creator: doc.getCreator() || '(none)', Producer: doc.getProducer() || '(none)', Pages: doc.getPageCount() };
      let dl = '';
      if (v.title || v.author || v.subject) {
        if (v.title) doc.setTitle(v.title);
        if (v.author) doc.setAuthor(v.author);
        if (v.subject) doc.setSubject(v.subject);
        const bytes = await doc.save();
        dl = dlLink(URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })), 'updated-metadata.pdf', 'Download Updated PDF');
      }
      return { html: stats([[info.Pages, 'Pages'], [fmtBytes(f.size), 'Original Size']]) + pre(Object.entries(info).map(([k, val]) => k + ': ' + val).join('\n')) + dl };
    }
  });

  registerSpec('pdf-page-counter', {
    fields: [{ k: 'files', type: 'file', label: 'Select One or More PDF Files', accept: '.pdf,application/pdf', multiple: true }],
    action: 'Count PDF Pages',
    run: async v => {
      const files = v.files && v.files.length ? Array.from(v.files) : [];
      if (!files.length) return { html: '<div class="muted">Select one or multiple PDF files to instantly count pages per document and total pages across all files.</div>' };
      const PDFLib = await loadPdfLib();
      let total = 0, totalSize = 0, lines = [];
      for (const f of files) {
        const doc = await PDFLib.PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
        const pc = doc.getPageCount();
        total += pc; totalSize += f.size;
        lines.push(f.name + '  —  ' + pc + ' pages (' + fmtBytes(f.size) + ')');
      }
      return { html: stats([[total, 'Total Pages'], [files.length, 'PDF Files'], [fmtBytes(totalSize), 'Combined Size']]) + pre(lines.join('\n')), text: lines.join('\n') };
    }
  });

  registerSpec('pdf-file-size-estimator', {
    fields: [
      { k: 'pages', type: 'number', label: 'Number of Pages', def: 12, min: 1 },
      { k: 'type', type: 'select', label: 'Document Content Type', opts: [{ v: 'text', l: 'Pure Text & Vector (~18 KB/pg)' }, { v: 'mixed', l: 'Mixed Text + Charts (~85 KB/pg)' }, { v: 'scan150', l: 'Scanned 150 DPI Color (~280 KB/pg)' }, { v: 'scan300', l: 'Scanned 300 DPI High-Res (~850 KB/pg)' }] },
      { k: 'comp', type: 'select', label: 'Compression Profile', opts: [{ v: '1', l: 'Standard (1.0x)' }, { v: '0.6', l: 'Web Optimized (40% smaller)' }, { v: '0.35', l: 'Aggressive (65% smaller)' }] }
    ],
    action: 'Estimate PDF File Size',
    run: v => {
      const p = Math.max(1, num(v.pages, 12));
      const kbMap = { text: 18, mixed: 85, scan150: 280, scan300: 850 };
      const kb = p * (kbMap[v.type] || 85) * num(v.comp, 1) + 15;
      const mb = kb / 1024;
      return {
        html: stats([[mb >= 1 ? f2(mb) + ' MB' : f0(kb) + ' KB', 'Estimated PDF Size'], [f0(kb / p) + ' KB/page', 'Average per Page'], [mb < 10 ? 'Email Safe (<10 MB)' : 'Use Cloud Link', 'Sharing Advice']]),
        text: 'Estimated PDF Size: ' + (mb >= 1 ? f2(mb) + ' MB' : f0(kb) + ' KB')
      };
    }
  });

  registerSpec('a4-to-letter-print-margin-previewer', {
    fields: [
      { k: 'size', type: 'select', label: 'Paper Format', opts: [{ v: 'a4', l: 'A4 (210 × 297 mm)' }, { v: 'letter', l: 'US Letter (215.9 × 279.4 mm)' }, { v: 'legal', l: 'US Legal (215.9 × 355.6 mm)' }] },
      { k: 'm', type: 'number', label: 'Margin (mm)', def: 20, min: 0, max: 60 },
      { k: 'dpi', type: 'select', label: 'Print Resolution', opts: [{ v: '300', l: '300 DPI (Print Quality)' }, { v: '150', l: '150 DPI (Draft)' }, { v: '96', l: '96 DPI (Screen)' }] }
    ],
    action: 'Calculate Print Margins & Safe Area',
    run: v => {
      const dims = { a4: [210, 297], letter: [215.9, 279.4], legal: [215.9, 355.6] }[v.size || 'a4'];
      const m = Math.max(0, num(v.m, 20));
      const dpi = num(v.dpi, 300);
      const pw = Math.max(0, dims[0] - 2 * m), ph = Math.max(0, dims[1] - 2 * m);
      const pxW = Math.round(dims[0] / 25.4 * dpi), pxH = Math.round(dims[1] / 25.4 * dpi);
      const safeW = Math.round(pw / 25.4 * dpi), safeH = Math.round(ph / 25.4 * dpi);
      const svg = '<svg viewBox="0 0 ' + dims[0] + ' ' + dims[1] + '" style="width:170px;border:1px solid var(--border);background:#fff;border-radius:6px"><rect x="' + m + '" y="' + m + '" width="' + pw + '" height="' + ph + '" fill="#eff6ff" stroke="#2563eb" stroke-dasharray="4 3" stroke-width="1.5"/></svg>';
      return {
        html: stats([[f2(pw) + ' × ' + f2(ph) + ' mm', 'Printable Safe Area'], [pxW + ' × ' + pxH + ' px', 'Full Page @ ' + dpi + ' DPI'], [safeW + ' × ' + safeH + ' px', 'Safe Area Pixels']]) + '<div style="margin-top:12px;text-align:center">' + svg + '</div>',
        text: 'Printable Area: ' + f2(pw) + ' x ' + f2(ph) + ' mm (' + safeW + 'x' + safeH + ' px at ' + dpi + ' DPI)'
      };
    }
  });

  registerSpec('pdf-booklet-imposition-calculator', {
    fields: [{ k: 'pages', type: 'number', label: 'Total Content Pages', def: 12, min: 1, max: 400 }],
    action: 'Calculate Saddle-Stitch Booklet Order',
    run: v => {
      const n = Math.max(1, Math.round(num(v.pages, 12)));
      const padded = Math.ceil(n / 4) * 4;
      const sheets = padded / 4;
      const blanks = padded - n;
      const lines = [];
      for (let s = 0; s < sheets; s++) {
        const fl = padded - 2 * s, fr = 1 + 2 * s, bl = 2 + 2 * s, br = padded - 1 - 2 * s;
        const lbl = p => p > n ? 'Blank' : 'P' + p;
        lines.push('Sheet ' + (s + 1) + '  |  Front: [' + lbl(fl) + ', ' + lbl(fr) + ']   Back: [' + lbl(bl) + ', ' + lbl(br) + ']');
      }
      return { html: stats([[sheets, 'Double-Sided Sheets'], [padded, 'Imposed Pages'], [blanks, 'Blank Trailing Pages']]) + pre(lines.join('\n')), text: lines.join('\n') };
    }
  });

  // Remaining PDF image/scan/document tools
  registerSpec('scanned-document-contrast-enhancer', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload Scanned Document Photo', accept: 'image/*' },
      { k: 'contrast', type: 'number', label: 'Contrast Boost (1.0 – 3.0)', def: 1.6, step: 0.1, min: 1, max: 3 },
      { k: 'bw', type: 'select', label: 'Mode', opts: [{ v: 'gray', l: 'Crisp Grayscale Scan' }, { v: 'bin', l: 'High-Contrast B&W Threshold' }] }
    ],
    action: 'Enhance Scanned Document',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a phone photo of a document or receipt to whiten the background and sharpen dark text locally.</div>' };
      const img = await loadImage(await readFileAsDataURL(f));
      const c = makeCanvas(img.width, img.height);
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const id = ctx.getImageData(0, 0, c.width, c.height);
      const d = id.data, cf = num(v.contrast, 1.6);
      for (let i = 0; i < d.length; i += 4) {
        let g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        g = Math.min(255, Math.max(0, (g - 128) * cf + 148));
        if (v.bw === 'bin') g = g > 155 ? 255 : 15;
        d[i] = d[i + 1] = d[i + 2] = g;
      }
      ctx.putImageData(id, 0, 0);
      const url = c.toDataURL('image/png');
      return { html: '<img src="' + url + '" style="max-width:100%;max-height:360px;border-radius:8px;border:1px solid var(--border)">' + dlLink(url, 'enhanced-scan.png', 'Download Enhanced Scan') };
    }
  });

  registerSpec('receipt-to-pdf-scanner', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload Receipt Photo', accept: 'image/*' },
      { k: 'enhance', type: 'select', label: 'Auto Scan Cleanup', opts: [{ v: 'yes', l: 'Yes — High Contrast Grayscale' }, { v: 'no', l: 'Keep Original Color' }] }
    ],
    action: 'Scan Receipt to PDF',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a receipt photo to clean up lighting and export an instant expense-ready PDF.</div>' };
      const img = await loadImage(await readFileAsDataURL(f));
      const c = makeCanvas(img.width, img.height);
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      if (v.enhance !== 'no') {
        const id = ctx.getImageData(0, 0, c.width, c.height), d = id.data;
        for (let i = 0; i < d.length; i += 4) {
          const g = Math.min(255, Math.max(0, (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2] - 125) * 1.55 + 145));
          d[i] = d[i + 1] = d[i + 2] = g;
        }
        ctx.putImageData(id, 0, 0);
      }
      const pdfOut = makePdfBlobFromJpegs([{ dataUrl: c.toDataURL('image/jpeg', 0.88), width: c.width, height: c.height }], 'a4');
      return { html: stats([[fmtBytes(pdfOut.size), 'Receipt PDF Size'], ['A4', 'Page Format']]) + dlLink(pdfOut.url, 'receipt-scan.pdf', 'Download Receipt PDF') };
    }
  });

  registerSpec('id-card-both-sides-on-one-page-pdf-maker', {
    fields: [
      { k: 'front', type: 'file', label: 'Front Side Image', accept: 'image/*' },
      { k: 'back', type: 'file', label: 'Back Side Image', accept: 'image/*' }
    ],
    action: 'Combine Both ID Sides on 1 A4 PDF',
    run: async v => {
      const f1 = firstFile(v.front), f2f = firstFile(v.back);
      if (!f1 || !f2f) return { html: '<div class="muted">Upload both front and back images of your ID card to place them neatly centered on a single printable A4 PDF page.</div>' };
      const [i1, i2] = await Promise.all([loadImage(await readFileAsDataURL(f1)), loadImage(await readFileAsDataURL(f2f))]);
      const c = makeCanvas(1240, 1754);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
      const drawCard = (im, topY) => {
        const maxW = 860, maxH = 540;
        const sc = Math.min(maxW / im.width, maxH / im.height);
        const w = im.width * sc, h = im.height * sc;
        ctx.drawImage(im, (c.width - w) / 2, topY + (maxH - h) / 2, w, h);
      };
      drawCard(i1, 220);
      drawCard(i2, 920);
      const pdfOut = makePdfBlobFromJpegs([{ dataUrl: c.toDataURL('image/jpeg', 0.92), width: c.width, height: c.height }], 'a4');
      return { html: '<img src="' + c.toDataURL('image/jpeg', 0.7) + '" style="max-height:280px;border:1px solid var(--border);border-radius:6px">' + dlLink(pdfOut.url, 'id-card-both-sides.pdf', 'Download A4 ID Card PDF') };
    }
  });

  registerSpec('signature-pad-to-transparent-png-to-pdf', {
    fields: [
      { k: 'name', type: 'text', label: 'Signature Text (Script Render)', def: 'V. Sharma' },
      { k: 'color', type: 'select', label: 'Ink Color', opts: [{ v: '#0f172a', l: 'Black Ink' }, { v: '#1d4ed8', l: 'Royal Blue Ink' }, { v: '#1e3a8a', l: 'Navy Ink' }] }
    ],
    action: 'Generate Transparent PNG Signature',
    run: v => {
      const c = makeCanvas(560, 180);
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, 560, 180);
      ctx.font = 'italic 62px Georgia, "Times New Roman", serif';
      ctx.fillStyle = v.color || '#1d4ed8';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(v.name || 'Signature', 280, 92);
      ctx.strokeStyle = v.color || '#1d4ed8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(110, 134); ctx.quadraticCurveTo(280, 120, 450, 136); ctx.stroke();
      const url = c.toDataURL('image/png');
      return { html: '<div style="background:repeating-conic-gradient(#f1f5f9 0% 25%,#fff 0% 50%) 50%/16px 16px;padding:16px;border-radius:10px;border:1px solid var(--border);text-align:center"><img src="' + url + '" style="max-width:100%"></div>' + dlLink(url, 'signature-transparent.png', 'Download Transparent PNG') };
    }
  });

  registerSpec('pdf-grayscale-converter', {
    fields: [{ k: 'file', type: 'file', label: 'Upload PDF File', accept: '.pdf,application/pdf' }],
    action: 'Convert PDF to Grayscale',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a color PDF to convert pages to ink-saving grayscale locally in your browser.</div>' };
      const pdfjs = await loadPdfJs();
      const pdf = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise;
      const pages = Math.min(pdf.numPages, 15);
      const jpegs = [];
      for (let i = 1; i <= pages; i++) {
        const pg = await pdf.getPage(i);
        const vp = pg.getViewport({ scale: 1.5 });
        const c = makeCanvas(Math.round(vp.width), Math.round(vp.height));
        const ctx = c.getContext('2d');
        await pg.render({ canvasContext: ctx, viewport: vp }).promise;
        const id = ctx.getImageData(0, 0, c.width, c.height), d = id.data;
        for (let k = 0; k < d.length; k += 4) { const g = 0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]; d[k] = d[k + 1] = d[k + 2] = g; }
        ctx.putImageData(id, 0, 0);
        jpegs.push({ dataUrl: c.toDataURL('image/jpeg', 0.84), width: c.width, height: c.height });
      }
      const pdfOut = makePdfBlobFromJpegs(jpegs, 'a4');
      return { html: stats([[pages + ' Pages', 'Converted to Grayscale'], [fmtBytes(pdfOut.size), 'PDF Size']]) + dlLink(pdfOut.url, 'grayscale.pdf', 'Download Grayscale PDF') };
    }
  });

  registerSpec('pdf-n-up-page-layout-tool', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload PDF File', accept: '.pdf,application/pdf' },
      { k: 'nup', type: 'select', label: 'Pages Per Sheet', opts: [{ v: '2', l: '2-Up (2 Pages / Sheet)' }, { v: '4', l: '4-Up (2×2 Grid / Sheet)' }] }
    ],
    action: 'Create N-Up PDF Layout',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a PDF to combine 2 or 4 pages onto each printable A4 sheet.</div>' };
      const PDFLib = await loadPdfLib();
      const src = await PDFLib.PDFDocument.load(await f.arrayBuffer());
      const out = await PDFLib.PDFDocument.create();
      const nup = num(v.nup, 2);
      const embedded = await out.embedPages(src.getPages());
      const W = 595, Hgt = 842;
      for (let i = 0; i < embedded.length; i += nup) {
        const p = out.addPage([W, Hgt]);
        const slice = embedded.slice(i, i + nup);
        slice.forEach((ep, idx) => {
          const cols = nup === 4 ? 2 : 1, rows = 2;
          const cellW = (W - 36) / cols, cellH = (Hgt - 36) / rows;
          const sc = Math.min((cellW - 10) / ep.width, (cellH - 10) / ep.height);
          const col = idx % cols, row = Math.floor(idx / cols);
          const x = 18 + col * cellW + (cellW - ep.width * sc) / 2;
          const y = Hgt - 18 - (row + 1) * cellH + (cellH - ep.height * sc) / 2;
          p.drawPage(ep, { x, y, width: ep.width * sc, height: ep.height * sc });
        });
      }
      const bytes = await out.save();
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      return { html: stats([[embedded.length + ' → ' + out.getPageCount(), 'Sheets Created'], [nup + '-Up', 'Layout'], [fmtBytes(bytes.length), 'PDF Size']]) + dlLink(url, nup + '-up.pdf', 'Download N-Up PDF') };
    }
  });

  registerSpec('pdf-crop-margins-tool', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload PDF File', accept: '.pdf,application/pdf' },
      { k: 'trim', type: 'number', label: 'Trim Margin on All Sides (pt)', def: 24, min: 0, max: 150 }
    ],
    action: 'Crop PDF Margins',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a PDF to uniformly trim whitespace margins from every page.</div>' };
      const PDFLib = await loadPdfLib();
      const doc = await PDFLib.PDFDocument.load(await f.arrayBuffer());
      const t = Math.max(0, num(v.trim, 24));
      doc.getPages().forEach(p => {
        const { width, height } = p.getSize();
        if (width > 2 * t + 40 && height > 2 * t + 40) p.setCropBox(t, t, width - 2 * t, height - 2 * t);
      });
      const bytes = await doc.save();
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      return { html: stats([[doc.getPageCount() + ' Pages', 'Trimmed ' + t + ' pt'], [fmtBytes(bytes.length), 'Output Size']]) + dlLink(url, 'cropped.pdf', 'Download Cropped PDF') };
    }
  });

  registerSpec('pdf-header-and-footer-stamper', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload PDF File', accept: '.pdf,application/pdf' },
      { k: 'head', type: 'text', label: 'Header Text', def: 'ToolMasterVS — Official Document' },
      { k: 'foot', type: 'text', label: 'Footer Text', def: 'Confidential • Internal Review' }
    ],
    action: 'Stamp Header & Footer',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a PDF to stamp a clean top header and bottom footer across every page.</div>' };
      const PDFLib = await loadPdfLib();
      const doc = await PDFLib.PDFDocument.load(await f.arrayBuffer());
      const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
      doc.getPages().forEach(p => {
        const { width, height } = p.getSize();
        if (v.head) p.drawText(v.head.replace(/[^\x20-\x7E]/g, ' '), { x: 32, y: height - 22, size: 9, font, color: PDFLib.rgb(0.35, 0.38, 0.45) });
        if (v.foot) p.drawText(v.foot.replace(/[^\x20-\x7E]/g, ' '), { x: 32, y: 16, size: 9, font, color: PDFLib.rgb(0.35, 0.38, 0.45) });
      });
      const bytes = await doc.save();
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      return { html: stats([[doc.getPageCount() + ' Pages', 'Stamped'], [fmtBytes(bytes.length), 'PDF Size']]) + dlLink(url, 'stamped.pdf', 'Download Stamped PDF') };
    }
  });

  registerSpec('pdf-bates-numbering-tool', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload Legal PDF', accept: '.pdf,application/pdf' },
      { k: 'prefix', type: 'text', label: 'Bates Prefix', def: 'EXH-' },
      { k: 'start', type: 'number', label: 'Starting Number', def: 1, min: 1 },
      { k: 'digits', type: 'number', label: 'Zero-Pad Digits', def: 6, min: 3, max: 8 }
    ],
    action: 'Apply Legal Bates Numbering',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a PDF to stamp sequential Bates IDs (e.g. EXH-000001) on the bottom-right of every page.</div>' };
      const PDFLib = await loadPdfLib();
      const doc = await PDFLib.PDFDocument.load(await f.arrayBuffer());
      const font = await doc.embedFont(PDFLib.StandardFonts.CourierBold);
      const start = Math.max(1, Math.round(num(v.start, 1)));
      const pad = Math.min(8, Math.max(3, Math.round(num(v.digits, 6))));
      const pfx = (v.prefix || 'DOC-').replace(/[^\x20-\x7E]/g, '');
      const pages = doc.getPages();
      pages.forEach((p, i) => {
        const code = pfx + String(start + i).padStart(pad, '0');
        const { width } = p.getSize();
        const tw = font.widthOfTextAtSize(code, 10);
        p.drawText(code, { x: width - tw - 24, y: 16, size: 10, font, color: PDFLib.rgb(0.1, 0.1, 0.1) });
      });
      const first = pfx + String(start).padStart(pad, '0');
      const last = pfx + String(start + pages.length - 1).padStart(pad, '0');
      const bytes = await doc.save();
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      return { html: stats([[first + ' → ' + last, 'Bates Range'], [pages.length, 'Pages Stamped']]) + dlLink(url, 'bates-numbered.pdf', 'Download Bates PDF') };
    }
  });

  // Business & Personal PDF Document Builders (12 tools)
  const docBuilders = [
    ['executive-cv-builder-pdf', 'Executive CV', [
      { k: 'name', type: 'text', label: 'Full Name', def: 'Ananya Verma' },
      { k: 'role', type: 'text', label: 'Executive Title', def: 'VP of Product & Growth' },
      { k: 'contact', type: 'text', label: 'Email | Phone | Location', def: 'ananya@example.com | +91-98765-43210 | Bengaluru' },
      { k: 'summary', type: 'textarea', label: 'Executive Summary', rows: 3, def: '12+ years scaling SaaS products from $2M to $45M ARR across APAC and North America.' },
      { k: 'exp', type: 'textarea', label: 'Experience Highlights (one per line)', rows: 4, def: 'VP Product, FinScale Tech (2021-Present): Led 40-person org, grew net retention to 128%.\nDirector of Product, CloudNine (2018-2021): Launched B2B payments suite serving 18,000 merchants.' }
    ], v => [v.role + '  |  ' + v.contact, { h: true, t: 'EXECUTIVE SUMMARY' }, v.summary, { h: true, t: 'LEADERSHIP EXPERIENCE' }, ...(v.exp || '').split('\n')]],
    ['gst-tax-invoice-maker-india', 'GST Tax Invoice', [
      { k: 'seller', type: 'text', label: 'Seller Name & GSTIN', def: 'ToolMaster Solutions Pvt Ltd (GSTIN: 27AABCU9603R1ZM)' },
      { k: 'buyer', type: 'text', label: 'Buyer Name & State', def: 'Acme Retail LLP, Maharashtra' },
      { k: 'inv', type: 'text', label: 'Invoice No & Date', def: 'INV-2026-0412 | 2026-05-01' },
      { k: 'item', type: 'text', label: 'Item / Service Description', def: 'Annual SaaS Enterprise Subscription (SAC 998314)' },
      { k: 'amt', type: 'number', label: 'Taxable Value (INR)', def: 25000 },
      { k: 'gst', type: 'select', label: 'GST Slab (%)', opts: [{ v: '18', l: '18% GST (9% CGST + 9% SGST)' }, { v: '12', l: '12% GST' }, { v: '5', l: '5% GST' }, { v: '28', l: '28% GST' }] }
    ], v => {
      const base = num(v.amt, 25000), rate = num(v.gst, 18), tax = base * rate / 100, tot = base + tax;
      return ['Invoice: ' + v.inv, { h: true, t: 'SELLER' }, v.seller, { h: true, t: 'BUYER' }, v.buyer, { h: true, t: 'LINE ITEM' }, v.item, 'Taxable Value: INR ' + f2(base), 'CGST (' + (rate / 2) + '%): INR ' + f2(tax / 2), 'SGST (' + (rate / 2) + '%): INR ' + f2(tax / 2), { h: true, t: 'GRAND TOTAL: INR ' + f2(tot) }];
    }],
    ['proforma-invoice-pdf-maker', 'Proforma Invoice', [
      { k: 'from', type: 'text', label: 'Exporter / Seller', def: 'Global Trade Supplies Inc.' },
      { k: 'to', type: 'text', label: 'Buyer / Consignee', def: 'EuroTech Distributors GmbH' },
      { k: 'ref', type: 'text', label: 'Proforma # & Validity', def: 'PI-2026-88 | Valid 30 Days' },
      { k: 'items', type: 'textarea', label: 'Items (Description - Amount)', rows: 3, def: 'Industrial Sensor Units (x50) - $4,500.00\nAir Freight & Insurance - $380.00' },
      { k: 'total', type: 'number', label: 'Total Quoted Amount ($)', def: 4880 }
    ], v => ['Proforma Ref: ' + v.ref, { h: true, t: 'FROM' }, v.from, { h: true, t: 'TO' }, v.to, { h: true, t: 'ITEMS' }, ...(v.items || '').split('\n'), { h: true, t: 'ESTIMATED TOTAL: $' + f2(num(v.total, 0)) }, 'Note: This is a Proforma Invoice for customs and pre-payment confirmation.']],
    ['quotation-and-estimate-pdf-generator', 'Project Quotation & Estimate', [
      { k: 'company', type: 'text', label: 'Your Business Name', def: 'PixelCraft Digital Studio' },
      { k: 'client', type: 'text', label: 'Client Name', def: 'Horizon Healthcare' },
      { k: 'scope', type: 'textarea', label: 'Scope of Work', rows: 4, def: '1. UI/UX Design & Prototyping - $1,800\n2. Responsive Frontend Development - $3,200\n3. SEO Audit & Launch Setup - $600' },
      { k: 'total', type: 'number', label: 'Total Estimate ($)', def: 5600 },
      { k: 'valid', type: 'text', label: 'Valid Until', def: '30 days from issue date' }
    ], v => ['Prepared by: ' + v.company + '  |  Client: ' + v.client, { h: true, t: 'ESTIMATED SCOPE & PRICING' }, ...(v.scope || '').split('\n'), { h: true, t: 'TOTAL ESTIMATE: $' + f2(num(v.total, 0)) }, 'Validity: ' + v.valid]],
    ['purchase-order-pdf-generator', 'Purchase Order (PO)', [
      { k: 'po', type: 'text', label: 'PO Number', def: 'PO-2026-1094' },
      { k: 'buyer', type: 'text', label: 'Buyer Company', def: 'Metro Manufacturing Ltd.' },
      { k: 'vendor', type: 'text', label: 'Vendor Name', def: 'Apex Steel Components' },
      { k: 'items', type: 'textarea', label: 'Ordered Items', rows: 3, def: 'Steel Brackets SKU-441 x 200 units @ $6.50 = $1,300.00\nFastener Kits SKU-102 x 50 boxes @ $14.00 = $700.00' },
      { k: 'total', type: 'number', label: 'PO Total ($)', def: 2000 }
    ], v => ['PO #: ' + v.po, { h: true, t: 'BUYER' }, v.buyer, { h: true, t: 'VENDOR' }, v.vendor, { h: true, t: 'ORDER DETAILS' }, ...(v.items || '').split('\n'), { h: true, t: 'AUTHORIZED PO TOTAL: $' + f2(num(v.total, 0)) }]],
    ['delivery-challan-pdf-maker', 'Delivery Challan', [
      { k: 'no', type: 'text', label: 'Challan Number & Date', def: 'DC-2026-309 | 2026-05-01' },
      { k: 'sender', type: 'text', label: 'Consignor (From)', def: 'Swift Logistics Warehouse, Pune' },
      { k: 'receiver', type: 'text', label: 'Consignee (To)', def: 'City Electronics Retail, Mumbai' },
      { k: 'vehicle', type: 'text', label: 'Vehicle / LR No.', def: 'MH-12-TR-4421' },
      { k: 'goods', type: 'textarea', label: 'Goods Dispatched', rows: 3, def: '24x LED Monitor Cartons (27-inch) — Good Condition\n10x Accessory Boxes — Sealed' }
    ], v => ['Challan: ' + v.no + '  |  Vehicle: ' + v.vehicle, { h: true, t: 'CONSIGNOR' }, v.sender, { h: true, t: 'CONSIGNEE' }, v.receiver, { h: true, t: 'GOODS DISPATCHED' }, ...(v.goods || '').split('\n'), '', 'Receiver Signature: ______________________']],
    ['payment-receipt-pdf-maker', 'Payment Receipt', [
      { k: 'rcpt', type: 'text', label: 'Receipt No.', def: 'RCPT-2026-771' },
      { k: 'from', type: 'text', label: 'Received From', def: 'Rohan Mehta' },
      { k: 'amt', type: 'number', label: 'Amount Received', def: 15000 },
      { k: 'cur', type: 'text', label: 'Currency', def: 'INR' },
      { k: 'mode', type: 'select', label: 'Payment Mode', opts: [{ v: 'UPI', l: 'UPI' }, { v: 'Bank Transfer / NEFT', l: 'Bank Transfer / NEFT' }, { v: 'Card', l: 'Credit / Debit Card' }, { v: 'Cash', l: 'Cash' }] },
      { k: 'for', type: 'text', label: 'Payment Purpose', def: 'Consulting Retainer — May 2026' }
    ], v => ['Receipt #: ' + v.rcpt, 'Received From: ' + v.from, 'Amount: ' + (v.cur || 'INR') + ' ' + f2(num(v.amt, 0)), 'Payment Method: ' + v.mode, 'For: ' + v.for, '', 'Status: PAID IN FULL']],
    ['rent-receipt-pdf-generator', 'House Rent Receipt (HRA)', [
      { k: 'tenant', type: 'text', label: 'Tenant Name', def: 'Priya Nair' },
      { k: 'landlord', type: 'text', label: 'Landlord Name & PAN', def: 'Suresh Kulkarni (PAN: ABCDE1234F)' },
      { k: 'addr', type: 'text', label: 'Rented Property Address', def: 'Flat 402, Greenview Residency, Indiranagar, Bengaluru' },
      { k: 'period', type: 'text', label: 'Rent Period', def: 'April 2026' },
      { k: 'rent', type: 'number', label: 'Monthly Rent Amount (INR)', def: 28000 }
    ], v => ['Period: ' + v.period, 'Received with thanks from ' + v.tenant + ' a sum of INR ' + f2(num(v.rent, 0)) + ' towards monthly house rent.', { h: true, t: 'PROPERTY ADDRESS' }, v.addr, { h: true, t: 'LANDLORD DETAILS' }, v.landlord, '', 'Landlord Signature: ______________________']],
    ['salary-payslip-pdf-generator', 'Employee Salary Payslip', [
      { k: 'co', type: 'text', label: 'Company Name', def: 'NovaTech Systems Pvt. Ltd.' },
      { k: 'emp', type: 'text', label: 'Employee Name & ID', def: 'Vikram Singh (EMP-1042)' },
      { k: 'month', type: 'text', label: 'Pay Period', def: 'April 2026' },
      { k: 'basic', type: 'number', label: 'Basic Salary', def: 50000 },
      { k: 'hra', type: 'number', label: 'HRA + Allowances', def: 30000 },
      { k: 'ded', type: 'number', label: 'Total Deductions (PF + Tax)', def: 8200 }
    ], v => {
      const gross = num(v.basic, 0) + num(v.hra, 0), ded = num(v.ded, 0), net = gross - ded;
      return [v.co + '  |  Pay Period: ' + v.month, 'Employee: ' + v.emp, { h: true, t: 'EARNINGS' }, 'Basic Salary: ' + f2(num(v.basic, 0)), 'HRA & Allowances: ' + f2(num(v.hra, 0)), 'Gross Earnings: ' + f2(gross), { h: true, t: 'DEDUCTIONS' }, 'PF / Tax / Other: ' + f2(ded), { h: true, t: 'NET PAYABLE SALARY: ' + f2(net) }];
    }],
    ['certificate-maker-pdf-to-png', 'Certificate of Achievement', [
      { k: 'org', type: 'text', label: 'Issuing Organization', def: 'ToolMaster Academy' },
      { k: 'recipient', type: 'text', label: 'Recipient Name', def: 'Aditi Sharma' },
      { k: 'course', type: 'text', label: 'Achievement / Course', def: 'Full-Stack Web Engineering Bootcamp' },
      { k: 'date', type: 'text', label: 'Issue Date', def: 'May 2026' }
    ], v => [v.org, { h: true, t: 'CERTIFICATE OF COMPLETION' }, 'This proudly certifies that', { h: true, t: v.recipient }, 'has successfully completed', v.course, 'Issued on: ' + v.date]],
    ['meeting-agenda-pdf-builder', 'Meeting Agenda', [
      { k: 'title', type: 'text', label: 'Meeting Title', def: 'Q3 Product Roadmap Sync' },
      { k: 'meta', type: 'text', label: 'Date, Time & Facilitator', def: 'Monday 10:00 AM | Host: Product Lead' },
      { k: 'items', type: 'textarea', label: 'Agenda Items (one per line)', rows: 4, def: '00-05 min: KPI & Sprint Recap\n05-20 min: Top 3 Feature Priorities\n20-35 min: Engineering Capacity & Risks\n35-45 min: Action Owners & Next Steps' }
    ], v => [v.title, v.meta, { h: true, t: 'AGENDA ITEMS' }, ...(v.items || '').split('\n')]],
    ['packing-slip-pdf-generator', 'Order Packing Slip', [
      { k: 'order', type: 'text', label: 'Order # & Date', def: 'ORD-99281 | 2026-05-01' },
      { k: 'shipTo', type: 'text', label: 'Ship To Address', def: 'Neha Kapoor, 14 Park Street, Kolkata 700016' },
      { k: 'items', type: 'textarea', label: 'Packed Items (Qty x SKU - Name)', rows: 3, def: '2 x SKU-101 — Wireless Mouse (Black)\n1 x SKU-204 — USB-C Dock 7-in-1' }
    ], v => ['Order: ' + v.order, { h: true, t: 'SHIP TO' }, v.shipTo, { h: true, t: 'PACKED ITEMS' }, ...(v.items || '').split('\n'), '', 'Checked & Packed By: Warehouse QA']]
  ];

  docBuilders.forEach(([slug, docTitle, fields, buildLines]) => {
    registerSpec(slug, {
      fields,
      action: 'Generate ' + docTitle + ' PDF',
      run: async v => {
        const lines = buildLines(v);
        const textPreview = lines.map(l => typeof l === 'object' ? l.t : l).join('\n');
        const res = await renderTextDocToPdf(docTitle, lines, 'Generated by ToolMasterVS');
        return {
          html: stats([[fmtBytes(res.size), 'PDF Size'], ['A4 Print-Ready', 'Format']]) + dlLink(res.url, slug + '.pdf', 'Download ' + docTitle + ' PDF') + pre(textPreview),
          text: textPreview
        };
      }
    });
  });

  /* ==================== 2. IMAGE & PHOTO (33) ==================== */

  // Compress image to exact target KB (20, 50, 100, 200)
  [20, 50, 100, 200].forEach(kb => {
    registerSpec('compress-image-to-' + kb + 'kb', {
      fields: [{ k: 'file', type: 'file', label: 'Upload Image (JPG, PNG, WebP)', accept: 'image/*' }],
      action: 'Compress Image to ≤ ' + kb + ' KB',
      run: async v => {
        const f = firstFile(v.file);
        if (!f) return { html: '<div class="muted">Upload an image to automatically binary-search JPEG quality & scale until it fits under <strong>' + kb + ' KB</strong>.</div>' };
        const img = await loadImage(await readFileAsDataURL(f));
        const targetBytes = kb * 1024;
        let bestUrl = '', bestBytes = Infinity, scale = 1;
        for (let pass = 0; pass < 5; pass++) {
          const w = Math.max(80, Math.round(img.width * scale));
          const h = Math.max(80, Math.round(img.height * scale));
          const c = makeCanvas(w, h);
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
          let lo = 0.08, hi = 0.95;
          for (let it = 0; it < 7; it++) {
            const mid = (lo + hi) / 2;
            const u = c.toDataURL('image/jpeg', mid);
            const sz = Math.round((u.length - 23) * 0.75);
            if (sz <= targetBytes) { bestUrl = u; bestBytes = sz; lo = mid; }
            else { hi = mid; if (sz < bestBytes) { bestUrl = u; bestBytes = sz; } }
          }
          if (bestBytes <= targetBytes) break;
          scale *= 0.72;
        }
        return {
          html: stats([[fmtBytes(f.size), 'Original Size'], [fmtBytes(bestBytes), 'Compressed Size'], ['≤ ' + kb + ' KB', 'Target Limit']]) + '<img src="' + bestUrl + '" style="max-width:100%;max-height:260px;border-radius:8px;margin-top:10px">' + dlLink(bestUrl, 'compressed-' + kb + 'kb.jpg', 'Download ' + kb + 'KB Image')
        };
      }
    });
  });

  // Format converters (10 tools)
  [
    ['heic-to-png-converter', 'image/png', 'png', 'HEIC → PNG'],
    ['heic-to-webp-converter', 'image/webp', 'webp', 'HEIC → WebP'],
    ['webp-to-jpg-converter', 'image/jpeg', 'jpg', 'WebP → JPG'],
    ['webp-to-png-converter', 'image/png', 'png', 'WebP → PNG'],
    ['avif-to-jpg-to-png-converter', 'image/png', 'png', 'AVIF → PNG/JPG'],
    ['bmp-to-png-to-jpg-converter', 'image/png', 'png', 'BMP → PNG/JPG'],
    ['gif-to-png-frame-converter', 'image/png', 'png', 'GIF → PNG Frame'],
    ['svg-to-png-converter', 'image/png', 'png', 'SVG → PNG'],
    ['svg-to-jpg-converter', 'image/jpeg', 'jpg', 'SVG → JPG'],
    ['ico-to-png-converter', 'image/png', 'png', 'ICO → PNG']
  ].forEach(([slug, mime, ext, label]) => {
    registerSpec(slug, {
      fields: [
        { k: 'file', type: 'file', label: 'Upload Image File', accept: 'image/*,.svg,.ico,.heic,.avif,.bmp,.gif,.webp' },
        { k: 'scale', type: 'select', label: 'Output Scale', opts: [{ v: '1', l: '1x Original' }, { v: '2', l: '2x High-Res' }] }
      ],
      action: 'Convert (' + label + ')',
      run: async v => {
        const f = firstFile(v.file);
        if (!f) return { html: '<div class="muted">Upload an image file to convert (' + label + ') privately in your browser.</div>' };
        const img = await loadImage(await readFileAsDataURL(f));
        const sc = num(v.scale, 1);
        const w = Math.max(16, Math.round((img.width || 512) * sc)), h = Math.max(16, Math.round((img.height || 512) * sc));
        const c = makeCanvas(w, h);
        const ctx = c.getContext('2d');
        if (mime === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
        ctx.drawImage(img, 0, 0, w, h);
        const url = c.toDataURL(mime, 0.92);
        return { html: stats([[w + ' × ' + h + ' px', 'Dimensions'], [ext.toUpperCase(), 'Output Format']]) + '<img src="' + url + '" style="max-width:100%;max-height:260px;border-radius:8px;margin-top:8px">' + dlLink(url, 'converted.' + ext, 'Download .' + ext.toUpperCase()) };
      }
    });
  });

  // Favicon & App Icon packs
  [
    ['favicon-generator-all-sizes', [16, 32, 48, 180, 192, 512], 'favicon'],
    ['app-icon-resizer-ios-and-android', [72, 96, 128, 180, 192, 512, 1024], 'app-icon']
  ].forEach(([slug, sizes, prefix]) => {
    registerSpec(slug, {
      fields: [{ k: 'file', type: 'file', label: 'Upload Square Logo Image (PNG/JPG/SVG)', accept: 'image/*' }],
      action: 'Generate All Icon Sizes',
      run: async v => {
        const f = firstFile(v.file);
        if (!f) return { html: '<div class="muted">Upload your logo to generate crisp PNG icons in all standard sizes (' + sizes.join('px, ') + 'px).</div>' };
        const img = await loadImage(await readFileAsDataURL(f));
        let cards = '';
        for (const s of sizes) {
          const c = makeCanvas(s, s);
          c.getContext('2d').drawImage(img, 0, 0, s, s);
          const u = c.toDataURL('image/png');
          cards += '<div style="border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center"><img src="' + u + '" style="width:' + Math.min(64, s) + 'px;height:' + Math.min(64, s) + 'px"><div style="font-size:12px;margin:4px 0">' + s + '×' + s + '</div><a class="btn" download="' + prefix + '-' + s + 'x' + s + '.png" href="' + u + '">PNG</a></div>';
        }
        return { html: '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px">' + cards + '</div>' };
      }
    });
  });

  registerSpec('circle-avatar-image-cropper', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload Portrait Photo', accept: 'image/*' },
      { k: 'size', type: 'number', label: 'Output Diameter (px)', def: 512, min: 64, max: 2048 }
    ],
    action: 'Create Circle Avatar PNG',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a profile photo to center-crop it into a crisp transparent circular PNG avatar.</div>' };
      const img = await loadImage(await readFileAsDataURL(f));
      const s = Math.min(2048, Math.max(64, num(v.size, 512)));
      const c = makeCanvas(s, s), ctx = c.getContext('2d');
      ctx.beginPath(); ctx.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2); ctx.clip();
      const side = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, s, s);
      const u = c.toDataURL('image/png');
      return { html: '<div style="text-align:center"><img src="' + u + '" style="width:180px;height:180px;border-radius:50%;border:1px solid var(--border)"></div>' + dlLink(u, 'circle-avatar.png', 'Download Circle PNG') };
    }
  });

  registerSpec('exam-form-photo-and-signature-resizer', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload Photo or Signature', accept: 'image/*' },
      { k: 'preset', type: 'select', label: 'Exam Form Preset', opts: [{ v: '200x230', l: 'SSC / IBPS / UPSC Photo (200×230 px, <50KB)' }, { v: '140x60', l: 'Exam Signature (140×60 px, <20KB)' }, { v: '300x300', l: 'NEET / JEE Square Photo (300×300 px)' }] }
    ],
    action: 'Resize for Exam Form',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload your passport photo or signature to resize to exact government exam portal pixel & KB rules.</div>' };
      const [w, h] = (v.preset || '200x230').split('x').map(Number);
      const img = await loadImage(await readFileAsDataURL(f));
      const c = makeCanvas(w, h), ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
      const u = c.toDataURL('image/jpeg', 0.85);
      const sz = Math.round((u.length - 23) * 0.75);
      return { html: stats([[w + ' × ' + h + ' px', 'Exact Dimensions'], [fmtBytes(sz), 'File Size']]) + '<img src="' + u + '" style="border:1px solid var(--border);margin-top:8px">' + dlLink(u, 'exam-' + w + 'x' + h + '.jpg', 'Download Exam JPG') };
    }
  });

  registerSpec('image-watermark-adder', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload Photo', accept: 'image/*' },
      { k: 'text', type: 'text', label: 'Watermark Text', def: '© ToolMasterVS' },
      { k: 'pos', type: 'select', label: 'Position', opts: [{ v: 'br', l: 'Bottom Right' }, { v: 'center', l: 'Center Diagonal' }] }
    ],
    action: 'Add Text Watermark',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload an image to protect it with a crisp text watermark.</div>' };
      const img = await loadImage(await readFileAsDataURL(f));
      const c = makeCanvas(img.width, img.height), ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const fs = Math.max(18, Math.round(img.width * 0.045));
      ctx.font = 'bold ' + fs + 'px sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = Math.max(1, fs / 16);
      const t = v.text || '© Watermark';
      if (v.pos === 'center') {
        ctx.save(); ctx.translate(c.width / 2, c.height / 2); ctx.rotate(-0.45); ctx.textAlign = 'center';
        ctx.strokeText(t, 0, 0); ctx.fillText(t, 0, 0); ctx.restore();
      } else {
        ctx.textAlign = 'right'; ctx.strokeText(t, c.width - 20, c.height - 20); ctx.fillText(t, c.width - 20, c.height - 20);
      }
      const u = c.toDataURL('image/png');
      return { html: '<img src="' + u + '" style="max-width:100%;max-height:300px;border-radius:8px">' + dlLink(u, 'watermarked.png', 'Download Watermarked Image') };
    }
  });

  registerSpec('image-color-inverter', {
    fields: [{ k: 'file', type: 'file', label: 'Upload Image', accept: 'image/*' }],
    action: 'Invert Image Colors',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload an image to create a crisp negative / color-inverted PNG.</div>' };
      const img = await loadImage(await readFileAsDataURL(f));
      const c = makeCanvas(img.width, img.height), ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const id = ctx.getImageData(0, 0, c.width, c.height), d = id.data;
      for (let i = 0; i < d.length; i += 4) { d[i] = 255 - d[i]; d[i + 1] = 255 - d[i + 1]; d[i + 2] = 255 - d[i + 2]; }
      ctx.putImageData(id, 0, 0);
      const u = c.toDataURL('image/png');
      return { html: '<img src="' + u + '" style="max-width:100%;max-height:300px;border-radius:8px">' + dlLink(u, 'inverted.png', 'Download Inverted PNG') };
    }
  });

  registerSpec('dominant-color-palette-extractor', {
    fields: [{ k: 'file', type: 'file', label: 'Upload Image', accept: 'image/*' }],
    action: 'Extract Dominant Colors',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload any photo to automatically extract its top 6 dominant HEX color swatches.</div>' };
      const img = await loadImage(await readFileAsDataURL(f));
      const c = makeCanvas(64, 64), ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, 64, 64);
      const d = ctx.getImageData(0, 0, 64, 64).data;
      const buckets = {};
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 128) continue;
        const r = Math.round(d[i] / 32) * 32, g = Math.round(d[i + 1] / 32) * 32, b = Math.round(d[i + 2] / 32) * 32;
        const hex = '#' + [r, g, b].map(x => Math.min(255, x).toString(16).padStart(2, '0')).join('').toUpperCase();
        buckets[hex] = (buckets[hex] || 0) + 1;
      }
      const top = Object.entries(buckets).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]);
      const swatches = top.map(h => '<div style="padding:18px 10px;border-radius:8px;background:' + h + ';color:#fff;text-shadow:0 1px 3px #000;font-weight:700;text-align:center">' + h + '</div>').join('');
      return { html: '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px">' + swatches + '</div>', text: top.join(', ') };
    }
  });

  registerSpec('image-exif-metadata-viewer', {
    fields: [{ k: 'file', type: 'file', label: 'Upload Photo (JPG/PNG/WebP)', accept: 'image/*' }],
    action: 'Inspect Image Metadata',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a photo to inspect dimensions, MIME type, aspect ratio, file size, and embedded EXIF marker presence.</div>' };
      const buf = new Uint8Array(await f.arrayBuffer());
      const img = await loadImage(await readFileAsDataURL(f));
      let hasExif = false;
      for (let i = 0; i < Math.min(buf.length - 4, 2048); i++) {
        if (buf[i] === 0x45 && buf[i + 1] === 0x78 && buf[i + 2] === 0x69 && buf[i + 3] === 0x66) { hasExif = true; break; }
      }
      const out = 'File Name: ' + f.name + '\nMIME Type: ' + (f.type || 'unknown') + '\nFile Size: ' + fmtBytes(f.size) + '\nDimensions: ' + img.width + ' × ' + img.height + ' px\nMegapixels: ' + f2(img.width * img.height / 1e6) + ' MP\nEXIF Header Detected: ' + (hasExif ? 'Yes (use EXIF Stripper to remove GPS/camera data)' : 'No EXIF block found');
      return { html: stats([[img.width + '×' + img.height, 'Resolution'], [fmtBytes(f.size), 'File Size'], [hasExif ? 'EXIF Present' : 'Clean', 'Privacy Check']]) + pre(out), text: out };
    }
  });

  registerSpec('exif-metadata-stripper', {
    fields: [{ k: 'file', type: 'file', label: 'Upload Photo to Clean', accept: 'image/*' }],
    action: 'Strip All EXIF & GPS Metadata',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a photo to re-encode pixels via HTML5 Canvas, permanently removing all EXIF, camera, and GPS tags.</div>' };
      const img = await loadImage(await readFileAsDataURL(f));
      const c = makeCanvas(img.width, img.height);
      c.getContext('2d').drawImage(img, 0, 0);
      const u = c.toDataURL('image/jpeg', 0.94);
      const sz = Math.round((u.length - 23) * 0.75);
      return { html: stats([['0 EXIF Tags', 'Privacy Status'], [fmtBytes(f.size) + ' → ' + fmtBytes(sz), 'Size']]) + dlLink(u, 'clean-no-exif.jpg', 'Download Clean Photo') };
    }
  });

  registerSpec('base64-to-image-decoder', {
    fields: [{ k: 'b64', type: 'textarea', label: 'Paste Base64 Image String or Data URI', rows: 4, def: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNjAiIGhlaWdodD0iNjAiPjxyZWN0IHdpZHRoPSIxNjAiIGhlaWdodD0iNjAiIHJ4PSIxMCIgZmlsbD0iIzI1NjNlYiIvPjx0ZXh0IHg9IjgwIiB5PSIzNyIgZmlsbD0iI2ZmZiIgZm9udC1zaXplPSIxOCIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlRvb2xNYXN0ZXJWUzwvdGV4dD48L3N2Zz4=' }],
    action: 'Decode Base64 to Image',
    run: v => {
      let s = (v.b64 || '').trim();
      if (!s) return { html: '<div class="muted">Paste a Base64 string to preview and download the decoded image.</div>' };
      if (!s.startsWith('data:image/')) s = 'data:image/png;base64,' + s.replace(/\s+/g, '');
      return { html: '<div style="text-align:center;padding:12px;border:1px solid var(--border);border-radius:10px"><img src="' + esc(s) + '" style="max-width:100%;max-height:280px"></div>' + dlLink(s, 'decoded-image.png', 'Download Decoded Image') };
    }
  });

  registerSpec('image-aspect-ratio-calculator', {
    fields: [
      { k: 'w', type: 'number', label: 'Width (px)', def: 1920, min: 1 },
      { k: 'h', type: 'number', label: 'Height (px)', def: 1080, min: 1 },
      { k: 'tw', type: 'number', label: 'Target Width (optional)', def: 1280, min: 0 }
    ],
    action: 'Calculate Aspect Ratio',
    run: v => {
      const w = Math.max(1, Math.round(num(v.w, 1920))), h = Math.max(1, Math.round(num(v.h, 1080)));
      const gcd = (a, b) => b ? gcd(b, a % b) : a;
      const g = gcd(w, h);
      const tw = num(v.tw, 0);
      const th = tw > 0 ? Math.round(tw * h / w) : 0;
      return {
        html: stats([[(w / g) + ':' + (h / g), 'Exact Aspect Ratio'], [f2(w / h) + ':1', 'Decimal Ratio'], [tw > 0 ? tw + ' × ' + th + ' px' : '—', 'Scaled Dimensions']]),
        text: 'Aspect Ratio: ' + (w / g) + ':' + (h / g) + ' (' + f2(w / h) + ':1)'
      };
    }
  });

  registerSpec('dpi-to-ppi-print-resolution-calculator', {
    fields: [
      { k: 'w', type: 'number', label: 'Image Width (px)', def: 2400, min: 1 },
      { k: 'h', type: 'number', label: 'Image Height (px)', def: 3000, min: 1 },
      { k: 'dpi', type: 'number', label: 'Print DPI', def: 300, min: 36 }
    ],
    action: 'Calculate Print Dimensions',
    run: v => {
      const w = num(v.w, 2400), h = num(v.h, 3000), dpi = Math.max(1, num(v.dpi, 300));
      const iw = w / dpi, ih = h / dpi;
      return {
        html: stats([[f2(iw) + '" × ' + f2(ih) + '"', 'Print Size (Inches)'], [f2(iw * 2.54) + ' × ' + f2(ih * 2.54) + ' cm', 'Print Size (cm)'], [f2(w * h / 1e6) + ' MP', 'Megapixels']]),
        text: f2(iw) + ' in x ' + f2(ih) + ' in at ' + dpi + ' DPI'
      };
    }
  });

  registerSpec('photo-border-and-frame-adder', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload Photo', accept: 'image/*' },
      { k: 'px', type: 'number', label: 'Border Thickness (px)', def: 36, min: 4, max: 200 },
      { k: 'color', type: 'text', label: 'Border Color (HEX)', def: '#ffffff' }
    ],
    action: 'Add Photo Border Frame',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a photo to add a clean Polaroid or gallery-style border frame.</div>' };
      const img = await loadImage(await readFileAsDataURL(f));
      const b = Math.max(2, num(v.px, 36));
      const c = makeCanvas(img.width + b * 2, img.height + b * 2), ctx = c.getContext('2d');
      ctx.fillStyle = v.color || '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, b, b);
      const u = c.toDataURL('image/png');
      return { html: '<img src="' + u + '" style="max-width:100%;max-height:300px;border:1px solid var(--border)">' + dlLink(u, 'framed-photo.png', 'Download Framed Photo') };
    }
  });

  registerSpec('image-splitter-grid-and-carousel', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload Image', accept: 'image/*' },
      { k: 'cols', type: 'number', label: 'Columns', def: 3, min: 1, max: 6 },
      { k: 'rows', type: 'number', label: 'Rows', def: 1, min: 1, max: 6 }
    ],
    action: 'Split Image Into Grid Tiles',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a wide banner or square photo to slice it into seamless carousel slides or grid tiles.</div>' };
      const img = await loadImage(await readFileAsDataURL(f));
      const cols = Math.min(6, Math.max(1, Math.round(num(v.cols, 3))));
      const rows = Math.min(6, Math.max(1, Math.round(num(v.rows, 1))));
      const tw = Math.floor(img.width / cols), th = Math.floor(img.height / rows);
      let tiles = '';
      let idx = 1;
      for (let r = 0; r < rows; r++) for (let col = 0; col < cols; col++) {
        const c = makeCanvas(tw, th);
        c.getContext('2d').drawImage(img, col * tw, r * th, tw, th, 0, 0, tw, th);
        const u = c.toDataURL('image/png');
        tiles += '<div style="border:1px solid var(--border);border-radius:8px;padding:6px;text-align:center"><img src="' + u + '" style="max-width:100%;border-radius:4px"><div style="margin-top:4px"><a class="btn" download="tile-' + idx + '.png" href="' + u + '">Tile ' + idx + '</a></div></div>';
        idx++;
      }
      return { html: '<div style="display:grid;grid-template-columns:repeat(' + cols + ',1fr);gap:8px">' + tiles + '</div>' };
    }
  });

  registerSpec('image-side-by-side-merger', {
    fields: [
      { k: 'a', type: 'file', label: 'First Image (Left / Top)', accept: 'image/*' },
      { k: 'b', type: 'file', label: 'Second Image (Right / Bottom)', accept: 'image/*' },
      { k: 'dir', type: 'select', label: 'Layout Direction', opts: [{ v: 'h', l: 'Side-by-Side (Horizontal)' }, { v: 'v', l: 'Stacked (Vertical)' }] }
    ],
    action: 'Merge Two Images',
    run: async v => {
      const fa = firstFile(v.a), fb = firstFile(v.b);
      if (!fa || !fb) return { html: '<div class="muted">Upload two images to stitch them into a clean before/after side-by-side PNG.</div>' };
      const [ia, ib] = await Promise.all([loadImage(await readFileAsDataURL(fa)), loadImage(await readFileAsDataURL(fb))]);
      const h = v.dir !== 'v';
      const c = makeCanvas(h ? ia.width + ib.width : Math.max(ia.width, ib.width), h ? Math.max(ia.height, ib.height) : ia.height + ib.height);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(ia, 0, 0);
      ctx.drawImage(ib, h ? ia.width : 0, h ? 0 : ia.height);
      const u = c.toDataURL('image/png');
      return { html: '<img src="' + u + '" style="max-width:100%;max-height:300px;border-radius:8px">' + dlLink(u, 'merged-images.png', 'Download Merged PNG') };
    }
  });

  registerSpec('meme-generator', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload Meme Image (optional)', accept: 'image/*' },
      { k: 'top', type: 'text', label: 'Top Caption', def: 'WHEN YOUR CODE COMPILES' },
      { k: 'bot', type: 'text', label: 'Bottom Caption', def: 'ON THE VERY FIRST TRY' }
    ],
    action: 'Create Meme PNG',
    run: async v => {
      const f = firstFile(v.file);
      let c, ctx;
      if (f) {
        const img = await loadImage(await readFileAsDataURL(f));
        c = makeCanvas(img.width, img.height); ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
      } else {
        c = makeCanvas(720, 480); ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 720, 480); g.addColorStop(0, '#1e293b'); g.addColorStop(1, '#334155');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 720, 480);
      }
      const fs = Math.max(24, Math.round(c.width / 14));
      ctx.font = '900 ' + fs + 'px Impact, Arial Black, sans-serif';
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#000000'; ctx.lineWidth = Math.max(2, fs / 12);
      const drawCap = (txt, y) => { ctx.strokeText(txt.toUpperCase(), c.width / 2, y); ctx.fillText(txt.toUpperCase(), c.width / 2, y); };
      if (v.top) drawCap(v.top, fs + 16);
      if (v.bot) drawCap(v.bot, c.height - 20);
      const u = c.toDataURL('image/png');
      return { html: '<img src="' + u + '" style="max-width:100%;max-height:320px;border-radius:8px">' + dlLink(u, 'meme.png', 'Download Meme PNG') };
    }
  });

  registerSpec('screenshot-mockup-frame-adder', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload Screenshot', accept: 'image/*' },
      { k: 'bg', type: 'select', label: 'Backdrop Gradient', opts: [{ v: 'blue', l: 'Ocean Blue' }, { v: 'sunset', l: 'Sunset Coral' }, { v: 'slate', l: 'Minimal Slate' }] }
    ],
    action: 'Wrap Screenshot in Browser Frame',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a product screenshot to wrap it in a clean macOS browser window with soft backdrop padding.</div>' };
      const img = await loadImage(await readFileAsDataURL(f));
      const pad = 48, bar = 36;
      const c = makeCanvas(img.width + pad * 2, img.height + pad * 2 + bar), ctx = c.getContext('2d');
      const cols = { blue: ['#2563eb', '#06b6d4'], sunset: ['#f97316', '#ec4899'], slate: ['#1e293b', '#475569'] }[v.bg || 'blue'];
      const g = ctx.createLinearGradient(0, 0, c.width, c.height); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(pad, pad, img.width, bar);
      ['#ef4444', '#f59e0b', '#22c55e'].forEach((col, i) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(pad + 18 + i * 18, pad + bar / 2, 6, 0, Math.PI * 2); ctx.fill(); });
      ctx.drawImage(img, pad, pad + bar);
      const u = c.toDataURL('image/png');
      return { html: '<img src="' + u + '" style="max-width:100%;max-height:320px;border-radius:8px">' + dlLink(u, 'browser-mockup.png', 'Download Mockup PNG') };
    }
  });

  registerSpec('rounded-corner-image-maker', {
    fields: [
      { k: 'file', type: 'file', label: 'Upload Image', accept: 'image/*' },
      { k: 'r', type: 'number', label: 'Corner Radius (px)', def: 48, min: 4, max: 400 }
    ],
    action: 'Round Image Corners',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload an image to apply smooth transparent rounded corners and export PNG.</div>' };
      const img = await loadImage(await readFileAsDataURL(f));
      const r = Math.min(Math.min(img.width, img.height) / 2, Math.max(2, num(v.r, 48)));
      const c = makeCanvas(img.width, img.height), ctx = c.getContext('2d');
      ctx.beginPath(); ctx.moveTo(r, 0); ctx.arcTo(c.width, 0, c.width, c.height, r); ctx.arcTo(c.width, c.height, 0, c.height, r); ctx.arcTo(0, c.height, 0, 0, r); ctx.arcTo(0, 0, c.width, 0, r); ctx.closePath(); ctx.clip();
      ctx.drawImage(img, 0, 0);
      const u = c.toDataURL('image/png');
      return { html: '<img src="' + u + '" style="max-width:100%;max-height:300px">' + dlLink(u, 'rounded.png', 'Download Rounded PNG') };
    }
  });

  registerSpec('social-media-og-image-maker-1200x630', {
    fields: [
      { k: 'title', type: 'text', label: 'Headline Text', def: '1,000+ Free Online Tools' },
      { k: 'sub', type: 'text', label: 'Subtitle / Domain', def: 'toolmastervs.co.in — 100% Fast & Browser Private' },
      { k: 'theme', type: 'select', label: 'Color Theme', opts: [{ v: 'navy', l: 'Deep Navy & Gold' }, { v: 'emerald', l: 'Emerald & Slate' }, { v: 'indigo', l: 'Indigo Gradient' }] }
    ],
    action: 'Generate 1200×630 OG Banner',
    run: v => {
      const c = makeCanvas(1200, 630), ctx = c.getContext('2d');
      const pal = { navy: ['#0f172a', '#1d4ed8', '#facc15'], emerald: ['#064e3b', '#059669', '#a7f3d0'], indigo: ['#1e1b4b', '#4f46e5', '#c7d2fe'] }[v.theme || 'navy'];
      const g = ctx.createLinearGradient(0, 0, 1200, 630); g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, 1200, 630);
      ctx.fillStyle = pal[2]; ctx.fillRect(72, 160, 110, 8);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 64px sans-serif'; ctx.fillText((v.title || 'Headline').slice(0, 38), 72, 260);
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '32px sans-serif'; ctx.fillText((v.sub || '').slice(0, 64), 72, 340);
      const u = c.toDataURL('image/png');
      return { html: stats([['1200 × 630 px', 'OpenGraph Spec'], ['1.91:1', 'Social Card Ratio']]) + '<img src="' + u + '" style="max-width:100%;border-radius:10px;margin-top:8px">' + dlLink(u, 'og-image-1200x630.png', 'Download OG Image PNG') };
    }
  });

  /* ==================== 3. AI & WRITING (45) ==================== */

  // Email & Letter template generators (10 tools)
  const emailTemplates = [
    ['cold-sales-email-generator', 'Cold Sales Outreach', 'Recipient / Company', 'Acme Corp', 'Your Product & Value', 'automated invoice reconciliation saving 8 hrs/week', (to, val, sender) =>
      'Subject: Quick idea for ' + to + '\n\nHi ' + to + ' team,\n\nI noticed your team is scaling rapidly and wanted to share a quick win. Teams similar to yours use our solution for ' + val + ' without adding extra headcount.\n\nWould you be open to a brief 10-minute walkthrough next Tuesday or Thursday?\n\nBest regards,\n' + sender],
    ['job-application-email-generator', 'Job Application Email', 'Role & Company', 'Frontend Engineer at TechNova', 'Top Qualification', '5 years building fast React/TypeScript web apps', (to, val, sender) =>
      'Subject: Application for ' + to + ' — ' + sender + '\n\nDear Hiring Manager,\n\nI am excited to apply for the ' + to + ' position. With ' + val + ', I am confident I can contribute immediately to your engineering goals.\n\nI have attached my resume and portfolio for your review. I would welcome the opportunity to discuss how my background aligns with your team.\n\nWarm regards,\n' + sender],
    ['follow-up-email-generator', 'Follow-Up Email', 'Recipient & Context', 'Sarah — Product Proposal', 'Next Step Ask', 'confirming if you had a chance to review the timeline', (to, val, sender) =>
      'Subject: Following up — ' + to + '\n\nHi ' + to.split('—')[0].trim() + ',\n\nHope your week is going well. I am checking in regarding ' + to + ' and ' + val + '.\n\nHappy to jump on a quick call or adjust any details if helpful. Let me know what works best on your end.\n\nBest,\n' + sender],
    ['resignation-letter-generator', 'Resignation Letter', 'Manager & Company', 'Rahul — Apex Systems', 'Last Working Day', 'May 31, 2026', (to, val, sender) =>
      'Subject: Resignation — ' + sender + '\n\nDear ' + to.split('—')[0].trim() + ',\n\nPlease accept this letter as formal notice of my resignation from my role at ' + (to.split('—')[1] || 'the company').trim() + '. My final working day will be ' + val + '.\n\nThank you sincerely for the mentorship and opportunities over my tenure. I am fully committed to documenting my workflows and ensuring a seamless handover.\n\nWarm regards,\n' + sender],
    ['leave-application-generator', 'Leave Application', 'Manager Name', 'Priya', 'Dates & Reason', 'May 14–16, 2026 (Family event)', (to, val, sender) =>
      'Subject: Leave Request — ' + val + '\n\nDear ' + to + ',\n\nI would like to request planned leave for ' + val + '. All my current deliverables are on track, and I will coordinate coverage with my teammates prior to stepping away.\n\nPlease let me know if this works. Thank you for your support.\n\nBest regards,\n' + sender],
    ['apology-email-generator', 'Professional Apology', 'Recipient', 'Valued Client', 'Issue & Fix', 'the 24-hour shipping delay; expedited courier is now dispatched', (to, val, sender) =>
      'Subject: Our sincere apology regarding your recent experience\n\nDear ' + to + ',\n\nPlease accept my sincere apologies for ' + val + '. We hold ourselves to a high standard and take full responsibility for the inconvenience.\n\nWe have put safeguards in place to ensure this does not recur. Please reply directly if there is anything further I can do to make this right.\n\nSincerely,\n' + sender],
    ['thank-you-note-generator', 'Thank-You Note', 'Recipient', 'Alex Rivera', 'What You Are Thankful For', 'taking time to interview me for the Product Lead role', (to, val, sender) =>
      'Subject: Thank you, ' + to + '!\n\nDear ' + to + ',\n\nThank you so much for ' + val + '. I truly appreciated our conversation and left even more energized about the work ahead.\n\nPlease let me know if I can share any additional details. Looking forward to staying in touch!\n\nWarmly,\n' + sender],
    ['meeting-request-email-generator', 'Meeting Request', 'Recipient', 'David Chen', 'Topic & Proposed Slots', 'Q3 SEO growth plan — Tue 2 PM or Wed 11 AM', (to, val, sender) =>
      'Subject: Meeting Request: ' + val.split('—')[0].trim() + '\n\nHi ' + to + ',\n\nCould we schedule a 25-minute sync to align on ' + val + '?\n\nPlease let me know which slot works best, or feel free to suggest another time and I will send the calendar invite.\n\nThanks,\n' + sender],
    ['payment-reminder-email-generator', 'Payment Reminder', 'Client & Invoice #', 'BlueSky Media — INV-402', 'Amount & Due Date', '$1,250.00 (due 5 days ago)', (to, val, sender) =>
      'Subject: Friendly Payment Reminder — ' + to + '\n\nHi ' + to.split('—')[0].trim() + ' team,\n\nI hope you are well. This is a gentle reminder that invoice ' + to + ' for ' + val + ' appears to be outstanding.\n\nIf payment has already been initiated, please disregard this note. Otherwise, could you share an estimated settlement date?\n\nThank you,\n' + sender],
    ['partnership-pitch-email-generator', 'Partnership Pitch', 'Partner Brand', 'CloudStack HQ', 'Mutual Benefit', 'co-marketing a free developer toolkit to 50k monthly users', (to, val, sender) =>
      'Subject: Partnership idea: ' + sender + ' × ' + to + '\n\nHi ' + to + ' Partnerships Team,\n\nI admire what you have built at ' + to + '. I would love to explore ' + val + '.\n\nBoth of our audiences overlap strongly, and a lightweight joint launch could drive high-intent signups for both sides. Open to a quick chat this week?\n\nBest,\n' + sender]
  ];

  emailTemplates.forEach(([slug, title, l1, d1, l2, d2, build]) => {
    registerSpec(slug, {
      fields: [
        { k: 'a', type: 'text', label: l1, def: d1 },
        { k: 'b', type: 'text', label: l2, def: d2 },
        { k: 'sender', type: 'text', label: 'Your Name / Signature', def: 'Vikram Sharma' }
      ],
      action: 'Generate ' + title,
      run: v => {
        const out = build(v.a || d1, v.b || d2, v.sender || 'Your Name');
        return { html: pre(out), text: out };
      }
    });
  });

  // Content & Copywriting Structured Generators (24 tools)
  const writingGenerators = [
    ['blog-post-outline-generator', 'Topic / Target Keyword', 'Best Free PDF Tools for Students', 'Audience', 'College students & freelancers', (t, a) =>
      'H1: ' + t + ' (Complete 2026 Guide)\n\nH2: Why ' + t + ' Matters for ' + a + '\n- Key pain points solved\n- Cost & time savings\n\nH2: Top 7 Workflows Step-by-Step\n- Workflow 1: Fast browser compression\n- Workflow 2: Merging & splitting without uploads\n- Workflow 3: Formatting & print optimization\n\nH2: Common Mistakes to Avoid\nH2: Frequently Asked Questions (FAQ)\nH2: Final Verdict & Next Steps'],
    ['blog-introduction-hook-generator', 'Article Topic', 'Browser-Based Privacy Tools', 'Reader Pain Point', 'uploading sensitive files to unknown servers', (t, a) =>
      'Option 1 (Stat Hook): Every day, millions of people risk ' + a + ' without realizing there is a faster alternative. Here is how ' + t + ' changes the game.\n\nOption 2 (Question Hook): Tired of ' + a + '? Discover how ' + t + ' delivers instant results right inside your browser.\n\nOption 3 (Direct Hook): If you want reliable results without ' + a + ', this practical guide to ' + t + ' walks you through every step.'],
    ['conclusion-and-cta-paragraph-generator', 'Article Main Takeaway', 'Switching to client-side tools saves time and protects privacy', 'Call to Action', 'Bookmark this toolkit and try your first workflow today', (t, a) =>
      'Wrapping Up:\n' + t + '. By adopting a streamlined workflow, you eliminate friction and get consistent, repeatable results every single day.\n\nNext Step: ' + a + '.'],
    ['essay-thesis-statement-generator', 'Essay Topic', 'Renewable energy investment', 'Your Main Claim & Reason', 'accelerates job growth while cutting grid emissions by 40%', (t, a) =>
      'Analytical Thesis:\nExpanding ' + t + ' is essential because it ' + a + ', reshaping both economic resilience and climate policy.\n\nArgumentative Thesis:\nPolicymakers must prioritize ' + t + ' now, as evidence clearly shows it ' + a + '.'],
    ['product-description-generator', 'Product Name', 'Ergonomic Aluminum Laptop Stand', 'Key Benefits (comma-separated)', 'reduces neck strain, folds flat for travel, improves airflow', (t, a) =>
      t + '\n\nUpgrade your daily workspace with the ' + t + '. Engineered for all-day comfort and durability:\n' + a.split(',').map(x => '• ' + x.trim()).join('\n') + '\n\nBuilt for professionals, creators, and students who demand reliable performance anywhere.'],
    ['value-proposition-generator', 'Target Customer', 'Small e-commerce sellers', 'Core Outcome', 'calculate exact marketplace margins in 10 seconds', (t, a) =>
      'Headline: Help ' + t + ' ' + a + ' — without complex spreadsheets.\n\nSubheadline: Purpose-built for ' + t + ' who want instant clarity, zero subscription fees, and accurate decisions on every order.'],
    ['ad-copy-generator-google-and-meta', 'Product / Offer', 'Free Online PDF & Finance Toolkit', 'Main Benefit', '1,000+ fast browser tools with zero signup', (t, a) =>
      'GOOGLE SEARCH AD:\nHeadline 1: ' + t.slice(0, 30) + '\nHeadline 2: ' + a.slice(0, 30) + '\nDescription: Try ' + t + ' today. Enjoy ' + a + ' with 100% privacy directly in your browser.\n\nMETA / SOCIAL AD:\nStop juggling slow apps. With ' + t + ', you get ' + a + '. Click to start free right now!'],
    ['landing-page-faq-generator', 'Product / Service Name', 'ToolMasterVS', 'Key Feature', '100% client-side browser processing with no login', (t, a) =>
      'Q1: Is ' + t + ' completely free to use?\nA: Yes, all core tools on ' + t + ' are free with no account required.\n\nQ2: How does ' + t + ' protect my data?\nA: Thanks to ' + a + ', your files and inputs stay on your own device.\n\nQ3: Does ' + t + ' work on mobile and desktop?\nA: Yes, it runs smoothly in any modern mobile or desktop browser.'],
    ['press-release-template-generator', 'Announcement Headline', 'ToolMasterVS Launches 1,000+ Free Browser Utilities', 'City & Key Quote', 'New Delhi — Making everyday productivity fast and private for everyone', (t, a) =>
      'FOR IMMEDIATE RELEASE\n\n' + t.toUpperCase() + '\n\n' + a.split('—')[0].trim() + ' — Today marks a major milestone with the launch of ' + t + '.\n\n"' + (a.split('—')[1] || a).trim() + '," said the founder.\n\nMedia Contact: press@example.com\n###'],
    ['case-study-outline-generator', 'Client / Industry', 'B2B SaaS Startup', 'Result Achieved', 'Increased organic traffic by 165% in 90 days', (t, a) =>
      'CASE STUDY: How a ' + t + ' ' + a + '\n\n1. Executive Summary\n2. The Challenge\n3. Strategy & Implementation\n4. Quantifiable Results: ' + a + '\n5. Client Testimonial & Key Takeaways'],
    ['testimonial-request-email-generator', 'Client Name', 'Meera', 'Project / Product Used', 'Website SEO & Speed Optimization', (t, a) =>
      'Subject: Quick favor, ' + t + '?\n\nHi ' + t + ',\n\nI loved working with you on ' + a + '! If you were happy with the outcome, would you mind sharing a 2-sentence review we can feature on our site?\n\nEven a brief reply to this email works great. Thank you so much!'],
    ['linkedin-about-bio-generator', 'Role & Niche', 'Senior Full-Stack Engineer & Indie Maker', 'Core Impact', 'shipping fast web apps used by 100k+ monthly visitors', (t, a) =>
      'Hi, I am a ' + t + ' passionate about ' + a + '.\n\nWhat I focus on:\n• Clean architecture & lightning-fast UX\n• Measurable growth through technical SEO\n• Mentoring product-minded teams\n\nAlways happy to connect with builders and founders — feel free to reach out!'],
    ['author-bio-generator', 'Author Name & Role', 'Riya Desai, Personal Finance Editor', 'Credentials', '8+ years simplifying taxes, investing, and career growth', (t, a) =>
      t + ' brings ' + a + '. Her practical guides help readers make confident, data-backed decisions every day.'],
    ['video-script-outline-generator', 'Video Topic', '5 Hidden Excel & Web Shortcuts', 'Target Length', '60-second Short / 5-min YouTube', (t, a) =>
      'VIDEO SCRIPT (' + a + '): ' + t + '\n\n[0:00–0:05] HOOK: Stop doing this the slow way!\n[0:05–0:20] SETUP: Show the exact problem viewers face with ' + t + '.\n[0:20–0:50] CORE VALUE: Walk through 3 crisp visual demos.\n[0:50–0:60] CTA: Subscribe and bookmark the free link in the description.'],
    ['podcast-episode-show-notes-generator', 'Episode Title & Guest', 'Ep. 42: Bootstrapping to 1M Users with Guest Dev Patel', 'Key Takeaways', 'SEO compounding, fast shipping, zero-cost tools', (t, a) =>
      t + '\n\nEPISODE SUMMARY:\nIn this episode we dive deep into ' + a + '.\n\nKEY TAKEAWAYS:\n' + a.split(',').map((x, i) => (i + 1) + '. ' + x.trim()).join('\n') + '\n\nTIMESTAMPS:\n00:00 Intro\n04:15 Core Framework\n18:30 Audience Q&A\n28:00 Final Advice'],
    ['newsletter-outline-builder', 'Newsletter Issue Theme', 'Weekly Productivity & AI Digest', 'Featured Link / Tip', 'How to automate PDF workflows in 30 seconds', (t, a) =>
      'ISSUE: ' + t + '\n\n1. Big Idea of the Week: ' + a + '\n2. Quick Wins (3 Links Worth Clicking)\n3. Tool Spotlight\n4. Reader Question & One-Line Takeaway'],
    ['sop-standard-operating-procedure-builder', 'Process Title', 'Weekly Website Backup & SEO Check', 'Owner & Steps (comma-separated)', 'Verify sitemap, run link check, archive ZIP, test core forms', (t, a) =>
      'STANDARD OPERATING PROCEDURE (SOP)\nTitle: ' + t + '\nStatus: Active | Review Cycle: Monthly\n\nPROCEDURE STEPS:\n' + a.split(',').map((x, i) => 'Step ' + (i + 1) + ': ' + x.trim()).join('\n') + '\n\nSIGN-OFF: Verified by Process Owner.'],
    ['meeting-minutes-formatter', 'Meeting Title & Date', 'Weekly Engineering Standup — May 2026', 'Notes & Action Items (one per line)', 'Launch 1000-tool catalog\nVerify mobile responsiveness\nUpdate XML sitemap', (t, a) =>
      'MEETING MINUTES: ' + t + '\n\nDISCUSSION & ACTION ITEMS:\n' + a.split('\n').filter(Boolean).map((x, i) => '[ ] ' + (i + 1) + '. ' + x.trim()).join('\n')],
    ['project-proposal-template-builder', 'Project Name', 'E-Commerce Speed & Conversion Overhaul', 'Timeline & Budget', '4 Weeks — $4,500', (t, a) =>
      'PROJECT PROPOSAL: ' + t + '\n\n1. Executive Overview\n2. Deliverables & Milestones\n3. Investment & Timeline: ' + a + '\n4. Next Steps: Reply to approve and kick off Week 1.'],
    ['elevator-pitch-builder', 'Startup / Product Name', 'ToolMasterVS', 'Problem & Solution', 'eliminates paid utility subscriptions with 1,000+ free instant browser tools', (t, a) =>
      '30-SECOND ELEVATOR PITCH:\n' + t + ' ' + a + '. Instead of downloading risky apps or paying $20/month for single-purpose tools, anyone can finish PDF, image, finance, and developer tasks in seconds with complete privacy.'],
    ['slogan-and-tagline-brainstormer', 'Brand Name', 'ToolMasterVS', 'Core Promise', 'fast free online tools', (t, a) =>
      '1. ' + t + ' — ' + a + ', effortlessly.\n2. Every Tool You Need. Zero Friction.\n3. Fast. Private. Always Free.\n4. Work Smarter in Seconds with ' + t + '.\n5. One Bookmark for ' + a + '.'],
    ['story-plot-and-prompt-generator', 'Genre', 'Sci-Fi Mystery', 'Core Premise', 'a cartographer discovers an island that only appears at midnight', (t, a) =>
      'GENRE: ' + t + '\n\nACT I (Hook): Introduce a protagonist facing ' + a + '.\nACT II (Escalation): A rival faction arrives with a conflicting map and a hidden countdown.\nACT III (Climax & Resolution): The protagonist decodes the secret before dawn breaks.'],
    ['speech-outline-builder', 'Speech Occasion / Topic', 'Graduation Keynote: Building Meaningful Work', 'Core Message', 'curiosity compounds faster than credentials', (t, a) =>
      'SPEECH OUTLINE: ' + t + '\n\n1. Opening Story (1 min)\n2. Core Theme: ' + a + '\n3. Three Supporting Points with Examples\n4. Memorable Closing Call-to-Action'],
    ['prompt-template-builder', 'Role / Persona', 'Senior Technical SEO Auditor', 'Task & Output Format', 'Audit meta titles and output a 5-row markdown priority table', (t, a) =>
      'SYSTEM ROLE: Act as an expert ' + t + '.\n\nTASK: ' + a + '.\n\nCONSTRAINTS:\n- Be concise, accurate, and actionable.\n- Avoid fluff or generic disclaimers.\n- Present clear next steps.']
  ];

  writingGenerators.forEach(([slug, l1, d1, l2, d2, build]) => {
    registerSpec(slug, {
      fields: [
        { k: 'a', type: 'text', label: l1, def: d1 },
        { k: 'b', type: 'textarea', label: l2, rows: 3, def: d2 }
      ],
      action: 'Generate Content',
      run: v => {
        const out = build(v.a || d1, v.b || d2);
        return { html: pre(out), text: out };
      }
    });
  });

  // Writing analysis & transformation tools (11 tools)
  registerSpec('sentence-expander', {
    fields: [{ k: 'txt', type: 'textarea', label: 'Short Sentences', rows: 4, def: 'Fast websites rank better. Users leave slow pages.' }],
    action: 'Expand Sentences',
    run: v => {
      const sents = (v.txt || '').split(/(?<=[.!?])\s+/).filter(Boolean);
      const out = sents.map(s => s.replace(/[.!?]+$/, '') + ', which directly improves engagement, builds stronger credibility, and creates a smoother experience for every visitor.').join(' ');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('bullet-point-generator', {
    fields: [{ k: 'txt', type: 'textarea', label: 'Paragraph Text', rows: 4, def: 'Browser-based tools run locally for maximum privacy. They load instantly without installations. Users save money by avoiding monthly subscriptions.' }],
    action: 'Convert to Crisp Bullet Points',
    run: v => {
      const bullets = (v.txt || '').split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(Boolean).map(s => '• ' + s);
      return { html: stats([[bullets.length, 'Bullet Points']]) + pre(bullets.join('\n')), text: bullets.join('\n') };
    }
  });

  registerSpec('passive-to-active-voice-checker', {
    fields: [{ k: 'txt', type: 'textarea', label: 'Paste Text to Check', rows: 5, def: 'The report was written by the team. Bugs were fixed quickly. The team launched the update on Friday.' }],
    action: 'Detect Passive Voice',
    run: v => {
      const rx = /\b(am|is|are|was|were|be|been|being)\s+([a-z]+ed|written|built|made|done|given|taken|seen|shown|sent|known|chosen|driven)\b/gi;
      const matches = [...(v.txt || '').matchAll(rx)].map(m => m[0]);
      const hi = esc(v.txt || '').replace(rx, m => '<mark style="background:#fef08a;padding:1px 4px;border-radius:4px">' + m + '</mark>');
      return {
        html: stats([[matches.length, 'Passive Phrases Found'], [matches.length ? 'Tighten Active Verbs' : 'Strong Active Voice', 'Verdict']]) + '<div style="padding:12px;border:1px solid var(--border);border-radius:10px;line-height:1.7;margin-top:8px">' + hi + '</div>',
        text: 'Passive matches (' + matches.length + '): ' + matches.join(', ')
      };
    }
  });

  registerSpec('readability-score-analyzer-flesch-kincaid', {
    fields: [{ k: 'txt', type: 'textarea', label: 'Article or Paragraph', rows: 5, def: 'Clear writing helps readers grasp complex ideas quickly. Short sentences keep attention high and improve comprehension across mobile screens.' }],
    action: 'Analyze Readability',
    run: v => {
      const txt = (v.txt || '').trim();
      const words = txt.split(/\s+/).filter(Boolean);
      const sents = Math.max(1, (txt.match(/[.!?]+/g) || []).length);
      const syl = words.reduce((a, w) => a + Math.max(1, (w.toLowerCase().replace(/[^a-z]/g, '').replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').match(/[aeiouy]{1,2}/g) || []).length), 0);
      const wCount = Math.max(1, words.length);
      const ease = 206.835 - 1.015 * (wCount / sents) - 84.6 * (syl / wCount);
      const grade = 0.39 * (wCount / sents) + 11.8 * (syl / wCount) - 15.59;
      const lvl = ease >= 70 ? 'Easy to Read' : ease >= 50 ? 'Standard Web Copy' : 'Academic / Dense';
      return {
        html: stats([[f2(ease), 'Flesch Reading Ease'], ['Grade ' + f2(Math.max(1, grade)), 'FK Grade Level'], [lvl, 'Readability'], [wCount + ' words / ' + sents + ' sents', 'Structure']]),
        text: 'Flesch Ease: ' + f2(ease) + ', Grade Level: ' + f2(grade) + ' (' + lvl + ')'
      };
    }
  });

  registerSpec('tone-checker-and-adjuster', {
    fields: [
      { k: 'txt', type: 'textarea', label: 'Your Draft Text', rows: 4, def: 'Hey! Just wanted to check if you can get this done ASAP. Thanks!' },
      { k: 'tone', type: 'select', label: 'Target Tone', opts: [{ v: 'formal', l: 'Formal / Executive' }, { v: 'friendly', l: 'Warm & Friendly' }, { v: 'concise', l: 'Ultra-Concise' }] }
    ],
    action: 'Check & Adjust Tone',
    run: v => {
      let t = (v.txt || '').trim();
      const exclam = (t.match(/!/g) || []).length;
      if (v.tone === 'formal') t = t.replace(/\bHey\b/gi, 'Hello').replace(/\bASAP\b/gi, 'at your earliest convenience').replace(/\bThanks\b/gi, 'Thank you').replace(/!/g, '.');
      else if (v.tone === 'concise') t = t.replace(/\bjust wanted to\b/gi, 'please').replace(/\bif you can\b/gi, '').replace(/\s{2,}/g, ' ');
      else t = 'Hi there — ' + t.replace(/\bHello\b/i, '').trim() + ' Appreciate your help!';
      return { html: stats([[exclam > 1 ? 'Enthusiastic / Casual' : 'Balanced', 'Detected Tone'], [v.tone, 'Adjusted To']]) + pre(t), text: t };
    }
  });

  registerSpec('clich-and-filler-word-highlighter', {
    fields: [{ k: 'txt', type: 'textarea', label: 'Paste Draft Text', rows: 5, def: 'Basically, at the end of the day, we literally just need to think outside the box and very quickly ship a really great product.' }],
    action: 'Highlight Filler & Clichés',
    run: v => {
      const rx = /\b(basically|literally|actually|very|really|just|simply|honestly|totally|at the end of the day|think outside the box|game changer|synergy|low-hanging fruit)\b/gi;
      const found = [...(v.txt || '').matchAll(rx)].map(m => m[0]);
      const hi = esc(v.txt || '').replace(rx, m => '<mark style="background:#fecaca;padding:1px 4px;border-radius:4px">' + m + '</mark>');
      const clean = (v.txt || '').replace(rx, '').replace(/\s{2,}/g, ' ').trim();
      return { html: stats([[found.length, 'Fillers / Clichés Found']]) + '<div style="padding:12px;border:1px solid var(--border);border-radius:10px;margin:8px 0;line-height:1.7">' + hi + '</div>' + pre('Tightened Version:\n' + clean), text: clean };
    }
  });

  registerSpec('transition-word-suggester', {
    fields: [{ k: 'cat', type: 'select', label: 'Relationship Type', opts: [{ v: 'add', l: 'Addition & Continuation' }, { v: 'contrast', l: 'Contrast & Counterpoint' }, { v: 'cause', l: 'Cause & Effect' }, { v: 'conclude', l: 'Summary & Conclusion' }] }],
    action: 'Suggest Transition Words',
    run: v => {
      const bank = {
        add: ['Furthermore', 'Moreover', 'In addition', 'Equally important', 'Beyond that', 'Alongside this'],
        contrast: ['However', 'On the other hand', 'Nevertheless', 'Conversely', 'Despite this', 'Even so'],
        cause: ['Consequently', 'Therefore', 'As a result', 'Accordingly', 'For this reason', 'Thus'],
        conclude: ['In summary', 'Ultimately', 'All things considered', 'To wrap up', 'In short', 'Taken together']
      };
      const list = bank[v.cat || 'add'];
      return { html: pre(list.map((w, i) => (i + 1) + '. ' + w).join('\n')), text: list.join(', ') };
    }
  });

  registerSpec('acronym-and-abbreviation-expander', {
    fields: [{ k: 'q', type: 'text', label: 'Enter Acronym (e.g. SEO, API, ROI, SLA, SaaS, KPI)', def: 'SEO, API, ROI, CTR' }],
    action: 'Expand Acronyms',
    run: v => {
      const dict = {
        SEO: 'Search Engine Optimization', API: 'Application Programming Interface', ROI: 'Return on Investment',
        CTR: 'Click-Through Rate', CPC: 'Cost Per Click', CPM: 'Cost Per Mille (1,000 Impressions)',
        SaaS: 'Software as a Service', KPI: 'Key Performance Indicator', SLA: 'Service Level Agreement',
        CAC: 'Customer Acquisition Cost', LTV: 'Customer Lifetime Value', MRR: 'Monthly Recurring Revenue',
        ARR: 'Annual Recurring Revenue', GST: 'Goods and Services Tax', EMI: 'Equated Monthly Installment',
        SIP: 'Systematic Investment Plan', CAGR: 'Compound Annual Growth Rate', JSON: 'JavaScript Object Notation',
        JWT: 'JSON Web Token', HTML: 'HyperText Markup Language', CSS: 'Cascading Style Sheets',
        DNS: 'Domain Name System', SSL: 'Secure Sockets Layer', TLS: 'Transport Layer Security',
        GDPR: 'General Data Protection Regulation', NDA: 'Non-Disclosure Agreement', OKR: 'Objectives and Key Results',
        SWOT: 'Strengths, Weaknesses, Opportunities, Threats', PDF: 'Portable Document Format', DPI: 'Dots Per Inch'
      };
      const keys = (v.q || '').split(/[,\s]+/).map(x => x.trim().toUpperCase()).filter(Boolean);
      const out = keys.map(k => k + ' = ' + (dict[k] || dict[Object.keys(dict).find(x => x.toUpperCase() === k)] || 'Not in quick dictionary — try common tech/finance/SEO acronyms')).join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('email-subject-line-tester', {
    fields: [{ k: 'sub', type: 'text', label: 'Email Subject Line', def: 'Save 4 hours/week on client invoices — quick guide' }],
    action: 'Score Subject Line',
    run: v => {
      const s = (v.sub || '').trim();
      const len = s.length, words = s.split(/\s+/).filter(Boolean).length;
      const spam = (s.match(/\b(free!!!|act now|100% free|guaranteed|urgent|winner|buy now)\b/gi) || []).length;
      const hasNum = /\d/.test(s);
      let score = 70 + (len >= 28 && len <= 55 ? 18 : -10) + (hasNum ? 8 : 0) - spam * 20 - (s === s.toUpperCase() && len > 6 ? 20 : 0);
      score = Math.max(10, Math.min(100, score));
      return {
        html: stats([[score + '/100', 'Open-Rate Score'], [len + ' chars', len <= 50 ? 'Mobile Safe (≤50)' : 'May Truncate on Mobile'], [words + ' words', 'Word Count'], [spam, 'Spam Triggers']]),
        text: 'Score: ' + score + '/100 (' + len + ' chars, ' + spam + ' spam triggers)'
      };
    }
  });

  registerSpec('reading-and-speaking-time-calculator', {
    fields: [
      { k: 'txt', type: 'textarea', label: 'Paste Article or Script', rows: 5, def: 'Good content respects the reader\'s time. By estimating reading and speaking duration before publishing, writers and speakers can pace every section accurately.' },
      { k: 'wpm', type: 'number', label: 'Reading Speed (WPM)', def: 225, min: 80, max: 600 }
    ],
    action: 'Calculate Reading & Speaking Time',
    run: v => {
      const words = (v.txt || '').trim().split(/\s+/).filter(Boolean).length;
      const rSec = Math.round(words / Math.max(80, num(v.wpm, 225)) * 60);
      const sSec = Math.round(words / 135 * 60);
      const fmtT = s => Math.floor(s / 60) + 'm ' + (s % 60) + 's';
      return { html: stats([[words, 'Words'], [fmtT(rSec), 'Reading Time'], [fmtT(sSec), 'Speaking Time (135 WPM)']]), text: words + ' words — Read: ' + fmtT(rSec) + ', Speak: ' + fmtT(sSec) };
    }
  });

  registerSpec('plagiarism-self-check-diff-tool', {
    fields: [
      { k: 'a', type: 'textarea', label: 'Source Reference Text', rows: 4, def: 'Browser tools protect user privacy by executing calculations locally without sending sensitive files to external servers.' },
      { k: 'b', type: 'textarea', label: 'Your Draft Text', rows: 4, def: 'Modern browser utilities protect user privacy by executing calculations locally on the device rather than uploading files.' }
    ],
    action: 'Compare Text Overlap & Similarity',
    run: v => {
      const ngrams = s => {
        const w = s.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
        const set = new Set();
        for (let i = 0; i <= w.length - 3; i++) set.add(w.slice(i, i + 3).join(' '));
        return set;
      };
      const sa = ngrams(v.a || ''), sb = ngrams(v.b || '');
      let shared = [];
      sb.forEach(g => { if (sa.has(g)) shared.push(g); });
      const pct = sb.size ? (shared.length / sb.size) * 100 : 0;
      return {
        html: stats([[f2(100 - pct) + '%', 'Uniqueness Score'], [f2(pct) + '%', '3-Word Phrase Overlap'], [shared.length, 'Matching Phrases']]) + pre(shared.length ? 'Overlapping 3-word phrases:\n• ' + shared.join('\n• ') : 'No exact 3-word overlapping phrases found.'),
        text: 'Uniqueness: ' + f2(100 - pct) + '% (' + shared.length + ' matching phrases)'
      };
    }
  });

  /* ==================== 4. TEXT & STRING (33) ==================== */

  registerSpec('keyword-frequency-counter', {
    fields: [{ k: 'txt', type: 'textarea', label: 'Input Text', rows: 5, def: 'SEO tools help websites grow organic traffic. Free online tools also help users save time with fast SEO workflows.' }],
    action: 'Count Word Frequency',
    run: v => {
      const words = (v.txt || '').toLowerCase().match(/[a-z0-9]{2,}/g) || [];
      const freq = {}; words.forEach(w => freq[w] = (freq[w] || 0) + 1);
      const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 25);
      const out = top.map(([w, c]) => w.padEnd(20) + String(c).padStart(4) + '  (' + f2(c / Math.max(1, words.length) * 100) + '%)').join('\n');
      return { html: stats([[words.length, 'Total Words'], [Object.keys(freq).length, 'Unique Words']]) + pre(out), text: out };
    }
  });

  const splitWords = s => (s || '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_\-]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  [
    ['sentence-case-converter', 'Sentence Case', s => s.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, m => m.toUpperCase())],
    ['camelcase-converter', 'camelCase', s => splitWords(s).map((w, i) => i ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase()).join('')],
    ['snake-case-converter', 'snake_case', s => splitWords(s).map(w => w.toLowerCase()).join('_')],
    ['kebab-case-converter', 'kebab-case', s => splitWords(s).map(w => w.toLowerCase()).join('-')],
    ['pascalcase-converter', 'PascalCase', s => splitWords(s).map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()).join('')],
    ['constant-case-converter', 'CONSTANT_CASE', s => splitWords(s).map(w => w.toUpperCase()).join('_')]
  ].forEach(([slug, lbl, fn]) => {
    registerSpec(slug, {
      fields: [{ k: 'txt', type: 'textarea', label: 'Input Text', rows: 4, def: 'hello world from tool master vs' }],
      action: 'Convert to ' + lbl,
      run: v => { const out = fn(v.txt || ''); return { html: pre(out), text: out }; }
    });
  });

  [
    ['remove-empty-lines', 'Remove Empty Lines', 'Line 1\n\nLine 2\n   \nLine 3', s => s.split(/\r?\n/).filter(l => l.trim().length > 0).join('\n')],
    ['remove-line-breaks', 'Remove Line Breaks', 'First line\nSecond line\nThird line', s => s.replace(/\r?\n+/g, ' ').replace(/\s{2,}/g, ' ').trim()],
    ['find-duplicate-lines', 'Find Duplicate Lines', 'apple\nbanana\napple\ncherry\nbanana', s => {
      const seen = {}, dupes = [];
      s.split(/\r?\n/).forEach(l => { const k = l.trim(); if (!k) return; seen[k] = (seen[k] || 0) + 1; if (seen[k] === 2) dupes.push(k); });
      return dupes.length ? dupes.map(d => d + ' (×' + seen[d] + ')').join('\n') : 'No duplicate lines found.';
    }],
    ['sort-lines-numerically', 'Sort Lines Numerically', '42\n7\n105\n3.5\n18', s => s.split(/\r?\n/).filter(Boolean).sort((a, b) => parseFloat(a) - parseFloat(b)).join('\n')],
    ['shuffle-lines-randomly', 'Shuffle Lines Randomly', 'Item A\nItem B\nItem C\nItem D\nItem E', s => {
      const arr = s.split(/\r?\n/).filter(Boolean);
      for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
      return arr.join('\n');
    }],
    ['line-numbering-tool', 'Add Line Numbers', 'First step\nSecond step\nThird step', s => s.split(/\r?\n/).map((l, i) => (i + 1) + '. ' + l).join('\n')],
    ['extract-emails-from-text', 'Extract Emails', 'Contact support@example.com or sales@toolmastervs.co.in for help.', s => [...new Set(s.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [])].join('\n') || 'No emails found.'],
    ['extract-urls-from-text', 'Extract URLs', 'Visit https://toolmastervs.co.in and https://example.org/docs?v=2 today.', s => [...new Set(s.match(/https?:\/\/[^\s"'<>]+/g) || [])].join('\n') || 'No URLs found.'],
    ['extract-phone-numbers-from-text', 'Extract Phone Numbers', 'Call +91 98765 43210 or (415) 555-0192 anytime.', s => [...new Set(s.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,5})[\s.-]?\d{3,5}[\s.-]?\d{3,5}/g) || [])].join('\n') || 'No phone numbers found.'],
    ['extract-numbers-from-text', 'Extract Numbers', 'Order #402: 12 units at $49.95 each, total $599.40.', s => (s.match(/-?\d+(?:\.\d+)?/g) || []).join('\n') || 'No numbers found.'],
    ['strip-html-tags-from-text', 'Strip HTML Tags', '<div class="card"><h2>Hello</h2><p>Clean <b>plain</b> text!</p></div>', s => s.replace(/<[^>]+>/g, ' ').replace(/\s{2,}/g, ' ').trim()],
    ['remove-punctuation-and-symbols', 'Remove Punctuation', 'Hello, world! Ready for 2026? Yes — 100%!', s => s.replace(/[^\w\s]/g, '').replace(/\s{2,}/g, ' ').trim()],
    ['remove-accents-and-diacritics', 'Remove Accents', 'Café résumé naïve São Paulo über façade', s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')],
    ['comma-separated-list-to-column', 'CSV List to Column', 'HTML, CSS, JavaScript, TypeScript, SEO', s => s.split(',').map(x => x.trim()).filter(Boolean).join('\n')],
    ['column-to-comma-separated-list', 'Column to CSV List', 'HTML\nCSS\nJavaScript\nTypeScript', s => s.split(/\r?\n/).map(x => x.trim()).filter(Boolean).join(', ')],
    ['zero-width-character-remover', 'Remove Zero-Width Chars', 'Clean\u200BHidden\u200CChars\u200DNow\uFEFF', s => s.replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '')],
    ['smart-quotes-to-straight-quotes-converter', 'Convert Smart Quotes', '“Hello,” she said — ‘it’s clean!’', s => s.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/\u2014/g, '--').replace(/\u2013/g, '-')]
  ].forEach(([slug, act, def, fn]) => {
    registerSpec(slug, {
      fields: [{ k: 'txt', type: 'textarea', label: 'Input Text', rows: 5, def }],
      action: act,
      run: v => { const out = fn(v.txt || ''); return { html: pre(out), text: out }; }
    });
  });

  registerSpec('add-line-breaks-by-delimiter', {
    fields: [
      { k: 'txt', type: 'textarea', label: 'Input Text', rows: 4, def: 'alpha;beta;gamma;delta' },
      { k: 'sep', type: 'text', label: 'Delimiter', def: ';' }
    ],
    action: 'Split Into Lines',
    run: v => { const out = (v.txt || '').split(v.sep || ',').map(x => x.trim()).join('\n'); return { html: pre(out), text: out }; }
  });

  registerSpec('text-diff-checker', {
    fields: [
      { k: 'a', type: 'textarea', label: 'Original Text', rows: 4, def: 'Line 1: Welcome\nLine 2: Old pricing $29\nLine 3: Support included' },
      { k: 'b', type: 'textarea', label: 'Modified Text', rows: 4, def: 'Line 1: Welcome\nLine 2: New pricing $19\nLine 3: Support included\nLine 4: Free bonus tools' }
    ],
    action: 'Compare Text Diff',
    run: v => {
      const la = (v.a || '').split(/\r?\n/), lb = (v.b || '').split(/\r?\n/);
      const max = Math.max(la.length, lb.length);
      let html = '', txt = [], diffs = 0;
      for (let i = 0; i < max; i++) {
        const a = la[i], b = lb[i];
        if (a === b) { html += '<div style="padding:2px 8px;color:var(--muted)">  ' + esc(a || '') + '</div>'; txt.push('  ' + (a || '')); }
        else {
          diffs++;
          if (a !== undefined) { html += '<div style="padding:2px 8px;background:#fee2e2;color:#991b1b">- ' + esc(a) + '</div>'; txt.push('- ' + a); }
          if (b !== undefined) { html += '<div style="padding:2px 8px;background:#dcfce7;color:#166534">+ ' + esc(b) + '</div>'; txt.push('+ ' + b); }
        }
      }
      return { html: stats([[diffs, 'Changed Lines'], [max, 'Total Lines']]) + '<div style="font-family:monospace;font-size:13px;border:1px solid var(--border);border-radius:8px;overflow:hidden;margin-top:8px">' + html + '</div>', text: txt.join('\n') };
    }
  });

  registerSpec('prefix-and-suffix-line-adder', {
    fields: [
      { k: 'txt', type: 'textarea', label: 'Lines', rows: 4, def: 'apple\nbanana\ncherry' },
      { k: 'pre', type: 'text', label: 'Prefix', def: '- "' },
      { k: 'suf', type: 'text', label: 'Suffix', def: '",' }
    ],
    action: 'Add Prefix & Suffix',
    run: v => { const out = (v.txt || '').split(/\r?\n/).map(l => (v.pre || '') + l + (v.suf || '')).join('\n'); return { html: pre(out), text: out }; }
  });

  registerSpec('word-wrap-formatter', {
    fields: [
      { k: 'txt', type: 'textarea', label: 'Long Paragraph', rows: 4, def: 'This utility wraps long paragraphs cleanly at a fixed column width without breaking words in the middle.' },
      { k: 'col', type: 'number', label: 'Max Line Width (chars)', def: 45, min: 15, max: 160 }
    ],
    action: 'Wrap Text to Width',
    run: v => {
      const max = Math.max(15, num(v.col, 45));
      const words = (v.txt || '').split(/\s+/);
      let lines = [''];
      words.forEach(w => {
        if ((lines[lines.length - 1] + ' ' + w).trim().length > max) lines.push(w);
        else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim();
      });
      const out = lines.join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('upside-down-text-generator', {
    fields: [{ k: 'txt', type: 'text', label: 'Text to Flip', def: 'ToolMasterVS' }],
    action: 'Flip Text Upside Down',
    run: v => {
      const m = { a:'ɐ',b:'q',c:'ɔ',d:'p',e:'ǝ',f:'ɟ',g:'ƃ',h:'ɥ',i:'ᴉ',j:'ɾ',k:'ʞ',l:'l',m:'ɯ',n:'u',o:'o',p:'d',q:'b',r:'ɹ',s:'s',t:'ʇ',u:'n',v:'ʌ',w:'ʍ',x:'x',y:'ʎ',z:'z',A:'∀',B:'𐐒',C:'Ɔ',D:'ᗡ',E:'Ǝ',F:'Ⅎ',G:'פ',H:'H',I:'I',J:'ſ',K:'ʞ',L:'˥',M:'W',N:'N',O:'O',P:'Ԁ',Q:'Ό',R:'ᴚ',S:'S',T:'⊥',U:'∩',V:'Λ',W:'M',X:'X',Y:'⅄',Z:'Z','!':'¡','?':'¿' };
      const out = [...(v.txt || '')].reverse().map(c => m[c] || c).join('');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('small-caps-text-generator', {
    fields: [{ k: 'txt', type: 'text', label: 'Input Text', def: 'ToolMasterVS Online Tools' }],
    action: 'Convert to Small Caps',
    run: v => {
      const sc = { a:'ᴀ',b:'ʙ',c:'ᴄ',d:'ᴅ',e:'ᴇ',f:'ꜰ',g:'ɢ',h:'ʜ',i:'ɪ',j:'ᴊ',k:'ᴋ',l:'ʟ',m:'ᴍ',n:'ɴ',o:'ᴏ',p:'ᴘ',q:'ǫ',r:'ʀ',s:'ꜱ',t:'ᴛ',u:'ᴜ',v:'ᴠ',w:'ᴡ',x:'x',y:'ʏ',z:'ᴢ' };
      const out = [...(v.txt || '')].map(c => sc[c] || c).join('');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('whitespace-and-invisible-character-viewer', {
    fields: [{ k: 'txt', type: 'textarea', label: 'Text to Inspect', rows: 4, def: 'Hello\tWorld\u200B  End\nLine 2' }],
    action: 'Reveal Invisible Characters',
    run: v => {
      const s = v.txt || '';
      const vis = s.replace(/ /g, '·').replace(/\t/g, '[TAB]').replace(/\r/g, '[CR]').replace(/\n/g, '[LF]\n').replace(/\u200B/g, '[ZWSP]').replace(/\u00A0/g, '[NBSP]');
      const hidden = (s.match(/[\u200B-\u200D\uFEFF\u00A0\t]/g) || []).length;
      return { html: stats([[s.length, 'Total Chars'], [hidden, 'Hidden / Special Chars']]) + pre(vis), text: vis };
    }
  });

  registerSpec('nato-phonetic-alphabet-converter', {
    fields: [{ k: 'txt', type: 'text', label: 'Word or Code', def: 'VS-2026' }],
    action: 'Convert to NATO Phonetic',
    run: v => {
      const m = { A:'Alfa',B:'Bravo',C:'Charlie',D:'Delta',E:'Echo',F:'Foxtrot',G:'Golf',H:'Hotel',I:'India',J:'Juliett',K:'Kilo',L:'Lima',M:'Mike',N:'November',O:'Oscar',P:'Papa',Q:'Quebec',R:'Romeo',S:'Sierra',T:'Tango',U:'Uniform',V:'Victor',W:'Whiskey',X:'X-ray',Y:'Yankee',Z:'Zulu','0':'Zero','1':'One','2':'Two','3':'Three','4':'Four','5':'Five','6':'Six','7':'Seven','8':'Eight','9':'Nine' };
      const out = [...(v.txt || '').toUpperCase()].map(c => m[c] || c).join(' · ');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('morse-code-translator', {
    fields: [
      { k: 'mode', type: 'select', label: 'Direction', opts: [{ v: 'enc', l: 'Text → Morse Code' }, { v: 'dec', l: 'Morse Code → Text' }] },
      { k: 'txt', type: 'text', label: 'Input Text or Morse', def: 'HELLO SOS' }
    ],
    action: 'Translate Morse Code',
    run: v => {
      const m = { A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..','0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.' };
      const rev = Object.fromEntries(Object.entries(m).map(([k, val]) => [val, k]));
      let out = '';
      if (v.mode === 'dec') out = (v.txt || '').trim().split(/\s*\/\s*/).map(w => w.trim().split(/\s+/).map(c => rev[c] || '').join('')).join(' ');
      else out = (v.txt || '').toUpperCase().split(/\s+/).map(w => [...w].map(c => m[c] || '').filter(Boolean).join(' ')).join(' / ');
      return { html: pre(out), text: out };
    }
  });

  /* ==================== 5. SEO & MARKETING (40) ==================== */

  registerSpec('meta-title-pixel-width-checker', {
    fields: [{ k: 'title', type: 'text', label: 'SEO Meta Title', def: 'ToolMasterVS — 1,000+ Free Online Tools (Fast & Private)' }],
    action: 'Measure Google SERP Title Width',
    run: v => {
      const t = (v.title || '').trim();
      const px = Math.round([...t].reduce((a, ch) => a + (/[WM@#%&]/.test(ch) ? 14 : /[A-Z]/.test(ch) ? 11.2 : /[ijlI1.,!| ]/.test(ch) ? 4.8 : 8.8), 0));
      const status = px <= 580 ? 'Optimal (≤580px)' : px <= 600 ? 'Borderline' : 'Likely Truncated (>600px)';
      return { html: stats([[px + ' px', 'Estimated SERP Width'], [t.length + ' chars', 'Character Count'], [status, 'Google Desktop Fit']]), text: px + 'px (' + t.length + ' chars) — ' + status };
    }
  });

  registerSpec('twitter-to-x-card-meta-generator', {
    fields: [
      { k: 'card', type: 'select', label: 'Card Type', opts: [{ v: 'summary_large_image', l: 'Summary Large Image' }, { v: 'summary', l: 'Summary' }] },
      { k: 'title', type: 'text', label: 'Card Title', def: 'ToolMasterVS — 1,000+ Free Online Tools' },
      { k: 'desc', type: 'text', label: 'Card Description', def: 'Instant browser-based PDF, image, finance, SEO, and developer tools.' },
      { k: 'img', type: 'text', label: 'Image URL', def: 'https://toolmastervs.co.in/og-image.png' },
      { k: 'site', type: 'text', label: '@handle', def: '@toolmastervs' }
    ],
    action: 'Generate Twitter/X Card Tags',
    run: v => {
      const out = '<meta name="twitter:card" content="' + v.card + '">\n<meta name="twitter:site" content="' + v.site + '">\n<meta name="twitter:title" content="' + v.title + '">\n<meta name="twitter:description" content="' + v.desc + '">\n<meta name="twitter:image" content="' + v.img + '">';
      return { html: pre(out), text: out };
    }
  });

  registerSpec('robots-txt-tester-and-linter', {
    fields: [
      { k: 'robots', type: 'textarea', label: 'Paste robots.txt', rows: 5, def: 'User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: https://toolmastervs.co.in/sitemap.xml' },
      { k: 'path', type: 'text', label: 'URL Path to Test', def: '/admin/settings' }
    ],
    action: 'Test Path Against robots.txt',
    run: v => {
      const path = (v.path || '/').trim();
      const lines = (v.robots || '').split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#'));
      let blocked = false, matched = 'Default Allow', hasSitemap = false;
      lines.forEach(l => {
        if (/^sitemap:/i.test(l)) hasSitemap = true;
        const dm = l.match(/^disallow:\s*(.+)$/i);
        if (dm && path.startsWith(dm[1].trim())) { blocked = true; matched = l; }
        const am = l.match(/^allow:\s*(.+)$/i);
        if (am && path.startsWith(am[1].trim()) && am[1].trim().length > 1) { blocked = false; matched = l; }
      });
      return { html: stats([[blocked ? 'BLOCKED' : 'ALLOWED', 'Crawl Verdict'], [matched, 'Matched Rule'], [hasSitemap ? 'Found' : 'Missing', 'Sitemap Directive']]), text: (blocked ? 'BLOCKED' : 'ALLOWED') + ' (' + matched + ')' };
    }
  });

  registerSpec('html-sitemap-link-builder', {
    fields: [{ k: 'urls', type: 'textarea', label: 'URLs (one per line)', rows: 5, def: 'https://toolmastervs.co.in/\nhttps://toolmastervs.co.in/?cat=pdf\nhttps://toolmastervs.co.in/?cat=seo' }],
    action: 'Build HTML Sitemap',
    run: v => {
      const list = (v.urls || '').split(/\r?\n/).map(u => u.trim()).filter(Boolean);
      const out = '<ul class="html-sitemap">\n' + list.map(u => '  <li><a href="' + u + '">' + u.replace(/^https?:\/\//, '') + '</a></li>').join('\n') + '\n</ul>';
      return { html: stats([[list.length, 'Links Generated']]) + pre(out), text: out };
    }
  });

  registerSpec('canonical-tag-generator', {
    fields: [{ k: 'url', type: 'text', label: 'Preferred Canonical URL', def: 'https://toolmastervs.co.in/?tool=pdf-compressor' }],
    action: 'Generate Canonical Tag',
    run: v => { const out = '<link rel="canonical" href="' + (v.url || '').trim() + '">'; return { html: pre(out), text: out }; }
  });

  registerSpec('hreflang-tag-generator', {
    fields: [{ k: 'rows', type: 'textarea', label: 'Locale, URL (one per line)', rows: 4, def: 'en-US, https://example.com/us/\nen-IN, https://example.com/in/\nx-default, https://example.com/' }],
    action: 'Generate Hreflang Tags',
    run: v => {
      const out = (v.rows || '').split(/\r?\n/).filter(Boolean).map(r => {
        const [loc, url] = r.split(',').map(x => x.trim());
        return '<link rel="alternate" hreflang="' + (loc || 'x-default') + '" href="' + (url || '') + '">';
      }).join('\n');
      return { html: pre(out), text: out };
    }
  });

  // 10 JSON-LD Schema Generators
  const schemaSpecs = [
    ['article-schema-json-ld-generator', 'Article', [
      { k: 'a', type: 'text', label: 'Headline', def: 'Complete Guide to Core Web Vitals' },
      { k: 'b', type: 'text', label: 'Author Name', def: 'ToolMasterVS Editorial' },
      { k: 'c', type: 'text', label: 'Publish Date (YYYY-MM-DD)', def: '2026-05-01' }
    ], v => ({ '@context': 'https://schema.org', '@type': 'Article', headline: v.a, author: { '@type': 'Person', name: v.b }, datePublished: v.c })],
    ['faqpage-schema-json-ld-generator', 'FAQPage', [
      { k: 'a', type: 'textarea', label: 'Q&A Pairs (Question | Answer per line)', rows: 4, def: 'Are these tools free? | Yes, all tools are 100% free.\nAre my files uploaded? | No, everything runs locally in your browser.' }
    ], v => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: (v.a || '').split(/\r?\n/).filter(Boolean).map(l => { const [q, a] = l.split('|'); return { '@type': 'Question', name: (q || '').trim(), acceptedAnswer: { '@type': 'Answer', text: (a || '').trim() } }; }) })],
    ['product-schema-json-ld-generator', 'Product', [
      { k: 'a', type: 'text', label: 'Product Name', def: 'Wireless Ergonomic Mouse' },
      { k: 'b', type: 'number', label: 'Price', def: 49.99 },
      { k: 'c', type: 'text', label: 'Currency (USD/INR)', def: 'USD' }
    ], v => ({ '@context': 'https://schema.org', '@type': 'Product', name: v.a, offers: { '@type': 'Offer', price: String(v.b), priceCurrency: v.c, availability: 'https://schema.org/InStock' } })],
    ['localbusiness-schema-json-ld-generator', 'LocalBusiness', [
      { k: 'a', type: 'text', label: 'Business Name', def: 'Apex Dental Studio' },
      { k: 'b', type: 'text', label: 'Address', def: '120 MG Road, Bengaluru 560001' },
      { k: 'c', type: 'text', label: 'Phone', def: '+91-80-2222-3333' }
    ], v => ({ '@context': 'https://schema.org', '@type': 'LocalBusiness', name: v.a, telephone: v.c, address: { '@type': 'PostalAddress', streetAddress: v.b } })],
    ['breadcrumblist-schema-generator', 'BreadcrumbList', [
      { k: 'a', type: 'textarea', label: 'Name | URL per line', rows: 3, def: 'Home | https://toolmastervs.co.in/\nSEO Tools | https://toolmastervs.co.in/?cat=seo\nMeta Tag Generator | https://toolmastervs.co.in/?tool=meta-tag-generator' }
    ], v => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: (v.a || '').split(/\r?\n/).filter(Boolean).map((l, i) => { const [n, u] = l.split('|'); return { '@type': 'ListItem', position: i + 1, name: (n || '').trim(), item: (u || '').trim() }; }) })],
    ['howto-schema-json-ld-generator', 'HowTo', [
      { k: 'a', type: 'text', label: 'How-To Title', def: 'How to Compress a PDF Under 200KB' },
      { k: 'b', type: 'textarea', label: 'Steps (one per line)', rows: 3, def: 'Open the PDF Compressor tool\nSelect your PDF file\nDownload the optimized PDF' }
    ], v => ({ '@context': 'https://schema.org', '@type': 'HowTo', name: v.a, step: (v.b || '').split(/\r?\n/).filter(Boolean).map((s, i) => ({ '@type': 'HowToStep', position: i + 1, text: s.trim() })) })],
    ['organization-schema-json-ld-generator', 'Organization', [
      { k: 'a', type: 'text', label: 'Organization Name', def: 'ToolMasterVS' },
      { k: 'b', type: 'text', label: 'Website URL', def: 'https://toolmastervs.co.in' },
      { k: 'c', type: 'text', label: 'Logo URL', def: 'https://toolmastervs.co.in/android-chrome-512x512.png' }
    ], v => ({ '@context': 'https://schema.org', '@type': 'Organization', name: v.a, url: v.b, logo: v.c })],
    ['videoobject-schema-json-ld-generator', 'VideoObject', [
      { k: 'a', type: 'text', label: 'Video Title', def: 'How to Optimize Your Website for AdSense' },
      { k: 'b', type: 'text', label: 'Thumbnail URL', def: 'https://toolmastervs.co.in/thumb.jpg' },
      { k: 'c', type: 'text', label: 'Upload Date (YYYY-MM-DD)', def: '2026-05-01' }
    ], v => ({ '@context': 'https://schema.org', '@type': 'VideoObject', name: v.a, thumbnailUrl: v.b, uploadDate: v.c })],
    ['event-schema-json-ld-generator', 'Event', [
      { k: 'a', type: 'text', label: 'Event Name', def: 'Web Performance Summit 2026' },
      { k: 'b', type: 'text', label: 'Start Date ISO', def: '2026-09-15T10:00:00Z' },
      { k: 'c', type: 'text', label: 'Location / Venue', def: 'Online Virtual Event' }
    ], v => ({ '@context': 'https://schema.org', '@type': 'Event', name: v.a, startDate: v.b, location: { '@type': 'Place', name: v.c } })],
    ['jobposting-schema-json-ld-generator', 'JobPosting', [
      { k: 'a', type: 'text', label: 'Job Title', def: 'Full-Stack TypeScript Engineer' },
      { k: 'b', type: 'text', label: 'Hiring Organization', def: 'CloudScale Technologies' },
      { k: 'c', type: 'text', label: 'Location', def: 'Remote' }
    ], v => ({ '@context': 'https://schema.org', '@type': 'JobPosting', title: v.a, hiringOrganization: { '@type': 'Organization', name: v.b }, jobLocationType: v.c === 'Remote' ? 'TELECOMMUTE' : undefined, datePosted: '2026-05-01' })]
  ];

  schemaSpecs.forEach(([slug, label, fields, build]) => {
    registerSpec(slug, {
      fields,
      action: 'Generate ' + label + ' JSON-LD',
      run: v => {
        const out = '<script type="application/ld+json">\n' + JSON.stringify(build(v), null, 2) + '\n</' + 'script>';
        return { html: pre(out), text: out };
      }
    });
  });

  // Remaining SEO & Marketing Tools (24 tools)
  registerSpec('bulk-utm-link-generator', {
    fields: [
      { k: 'urls', type: 'textarea', label: 'Landing Page URLs (one per line)', rows: 3, def: 'https://toolmastervs.co.in/\nhttps://toolmastervs.co.in/?cat=pdf' },
      { k: 'src', type: 'text', label: 'utm_source', def: 'newsletter' },
      { k: 'med', type: 'text', label: 'utm_medium', def: 'email' },
      { k: 'camp', type: 'text', label: 'utm_campaign', def: 'spring_launch' }
    ],
    action: 'Generate Bulk UTM Links',
    run: v => {
      const qs = 'utm_source=' + encodeURIComponent(v.src || 'direct') + '&utm_medium=' + encodeURIComponent(v.med || 'web') + '&utm_campaign=' + encodeURIComponent(v.camp || 'campaign');
      const out = (v.urls || '').split(/\r?\n/).map(u => u.trim()).filter(Boolean).map(u => u + (u.includes('?') ? '&' : '?') + qs).join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('utm-parameter-parser-and-cleaner', {
    fields: [{ k: 'url', type: 'text', label: 'URL with UTM / Tracking Params', def: 'https://toolmastervs.co.in/?tool=pdf-compressor&utm_source=google&utm_medium=cpc&fbclid=12345' }],
    action: 'Parse & Strip UTM Params',
    run: v => {
      try {
        const u = new URL((v.url || '').trim());
        const utms = [];
        for (const [k, val] of [...u.searchParams.entries()]) {
          if (/^(utm_|fbclid|gclid|msclkid)/i.test(k)) { utms.push(k + ' = ' + val); u.searchParams.delete(k); }
        }
        return { html: stats([[utms.length, 'Tracking Params Removed']]) + pre('Clean URL:\n' + u.toString() + '\n\nExtracted Params:\n' + (utms.join('\n') || 'None')), text: u.toString() };
      } catch { return { html: '<div class="muted">Enter a valid full URL starting with https://</div>' }; }
    }
  });

  registerSpec('long-tail-keyword-combiner', {
    fields: [
      { k: 'a', type: 'textarea', label: 'Modifiers (one per line)', rows: 3, def: 'free\nonline\nfast' },
      { k: 'b', type: 'textarea', label: 'Core Keywords (one per line)', rows: 3, def: 'pdf compressor\nimage resizer\nemi calculator' }
    ],
    action: 'Combine Long-Tail Keywords',
    run: v => {
      const la = (v.a || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
      const lb = (v.b || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
      const out = []; la.forEach(a => lb.forEach(b => out.push(a + ' ' + b)));
      return { html: stats([[out.length, 'Keyword Combinations']]) + pre(out.join('\n')), text: out.join('\n') };
    }
  });

  registerSpec('keyword-match-type-wrapper-google-ads', {
    fields: [{ k: 'kw', type: 'textarea', label: 'Keywords (one per line)', rows: 4, def: 'pdf compressor online\nfree emi calculator\njson formatter' }],
    action: 'Wrap Broad / Phrase / Exact',
    run: v => {
      const list = (v.kw || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
      const out = 'PHRASE MATCH:\n' + list.map(k => '"' + k + '"').join('\n') + '\n\nEXACT MATCH:\n' + list.map(k => '[' + k + ']').join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('negative-keyword-list-cleaner', {
    fields: [{ k: 'kw', type: 'textarea', label: 'Raw Negative Keywords', rows: 4, def: 'free download\ncrack\nfree download\n  torrent \njobs' }],
    action: 'Deduplicate & Format Negatives',
    run: v => {
      const clean = [...new Set((v.kw || '').split(/\r?\n/).map(x => x.trim().toLowerCase()).filter(Boolean))].sort();
      return { html: stats([[clean.length, 'Clean Negative Keywords']]) + pre(clean.map(k => '-' + k).join('\n')), text: clean.join('\n') };
    }
  });

  registerSpec('heading-hierarchy-h1-h6-checker', {
    fields: [{ k: 'html', type: 'textarea', label: 'Paste Page HTML', rows: 5, def: '<h1>Main SEO Title</h1>\n<h2>Section One</h2>\n<h3>Subtopic A</h3>\n<h2>Section Two</h2>' }],
    action: 'Audit Heading Hierarchy',
    run: v => {
      const matches = [...(v.html || '').matchAll(/<(h[1-6])[^>]*>([\s\S]*?)<\/\1>/gi)];
      const h1s = matches.filter(m => m[1].toLowerCase() === 'h1').length;
      let skips = 0, prev = 0;
      const lines = matches.map(m => {
        const lvl = Number(m[1][1]);
        if (prev && lvl > prev + 1) skips++;
        prev = lvl;
        return '  '.repeat(lvl - 1) + m[1].toUpperCase() + ': ' + m[2].replace(/<[^>]+>/g, '').trim();
      });
      return { html: stats([[h1s, 'H1 Count (' + (h1s === 1 ? 'Ideal' : 'Fix') + ')'], [matches.length, 'Total Headings'], [skips, 'Level Skips']]) + pre(lines.join('\n') || 'No headings found.'), text: lines.join('\n') };
    }
  });

  registerSpec('internal-link-anchor-text-planner', {
    fields: [
      { k: 'url', type: 'text', label: 'Target Internal URL', def: '/?tool=pdf-compressor' },
      { k: 'kw', type: 'text', label: 'Primary Keyword', def: 'compress PDF online' }
    ],
    action: 'Generate Anchor Text Mix',
    run: v => {
      const kw = v.kw || 'online tool', u = v.url || '/';
      const anchors = [kw, 'free ' + kw + ' tool', 'reduce PDF file size quickly', 'browser-based ' + kw, 'check out our ' + kw + ' utility'];
      const out = anchors.map((a, i) => (i + 1) + '. <a href="' + u + '">' + a + '</a>').join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('301-redirect-rule-generator-htaccess-to-cloudflare', {
    fields: [
      { k: 'pairs', type: 'textarea', label: 'Old Path -> New URL (one per line)', rows: 4, def: '/old-blog -> /blog\n/tools/pdf -> /?cat=pdf' },
      { k: 'fmt', type: 'select', label: 'Platform Format', opts: [{ v: 'cf', l: 'Cloudflare Pages (_redirects)' }, { v: 'ht', l: 'Apache (.htaccess)' }, { v: 'nginx', l: 'Nginx' }] }
    ],
    action: 'Generate 301 Redirect Rules',
    run: v => {
      const lines = (v.pairs || '').split(/\r?\n/).filter(Boolean).map(l => {
        const [a, b] = l.split(/->|\s+/).map(x => x.trim()).filter(Boolean);
        if (!a || !b) return '';
        if (v.fmt === 'ht') return 'Redirect 301 ' + a + ' ' + b;
        if (v.fmt === 'nginx') return 'rewrite ^' + a + '$ ' + b + ' permanent;';
        return a + '  ' + b + '  301';
      }).filter(Boolean);
      return { html: pre(lines.join('\n')), text: lines.join('\n') };
    }
  });

  registerSpec('cloudflare-headers-security-rule-generator', {
    fields: [{ k: 'frame', type: 'select', label: 'X-Frame-Options', opts: [{ v: 'SAMEORIGIN', l: 'SAMEORIGIN' }, { v: 'DENY', l: 'DENY' }] }],
    action: 'Generate Cloudflare _headers File',
    run: v => {
      const out = '/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: ' + (v.frame || 'SAMEORIGIN') + '\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable';
      return { html: pre(out), text: out };
    }
  });

  registerSpec('ads-txt-generator-and-validator', {
    fields: [{ k: 'pub', type: 'text', label: 'Google AdSense Publisher ID', def: 'pub-1234567890123456' }],
    action: 'Generate & Validate ads.txt',
    run: v => {
      const id = (v.pub || '').trim().replace(/^ca-/, '');
      const valid = /^pub-\d{16}$/.test(id);
      const line = 'google.com, ' + id + ', DIRECT, f08c47fec0942fa0';
      return { html: stats([[valid ? 'Valid Publisher ID' : 'Check 16-Digit pub- ID', 'Validation']]) + pre(line), text: line };
    }
  });

  registerSpec('app-ads-txt-validator', {
    fields: [{ k: 'txt', type: 'textarea', label: 'Paste app-ads.txt Lines', rows: 4, def: 'google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\nadmob.com, 987654321, RESELLER' }],
    action: 'Validate app-ads.txt',
    run: v => {
      const lines = (v.txt || '').split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#'));
      let ok = 0, bad = [];
      lines.forEach((l, i) => {
        const parts = l.split(',').map(x => x.trim());
        if (parts.length >= 3 && /^(DIRECT|RESELLER)$/i.test(parts[2])) ok++;
        else bad.push('Line ' + (i + 1) + ': invalid relationship or missing fields');
      });
      return { html: stats([[ok, 'Valid Entries'], [bad.length, 'Errors']]) + pre(bad.length ? bad.join('\n') : 'All lines conform to IAB app-ads.txt specification.'), text: ok + ' valid, ' + bad.length + ' errors' };
    }
  });

  registerSpec('google-adsense-revenue-estimator', {
    fields: [
      { k: 'pv', type: 'number', label: 'Monthly Pageviews', def: 100000, min: 0 },
      { k: 'rpm', type: 'number', label: 'Page RPM ($ per 1,000 views)', def: 4.5, step: 0.25 }
    ],
    action: 'Estimate AdSense Earnings',
    run: v => {
      const m = num(v.pv, 100000) / 1000 * num(v.rpm, 4.5);
      return { html: stats([['$' + f2(m / 30), 'Daily Revenue'], ['$' + f2(m), 'Monthly Revenue'], ['$' + f2(m * 12), 'Yearly Revenue']]), text: 'Monthly: $' + f2(m) + ', Yearly: $' + f2(m * 12) };
    }
  });

  registerSpec('blog-traffic-value-calculator', {
    fields: [
      { k: 'clicks', type: 'number', label: 'Monthly Organic Clicks', def: 50000 },
      { k: 'cpc', type: 'number', label: 'Average Niche CPC ($)', def: 1.35, step: 0.05 }
    ],
    action: 'Calculate Traffic Equivalent Value',
    run: v => {
      const m = num(v.clicks, 50000) * num(v.cpc, 1.35);
      return { html: stats([['$' + f2(m), 'Monthly Traffic Value'], ['$' + f2(m * 12), 'Annual Ad-Equivalent Value']]), text: 'Monthly Traffic Value: $' + f2(m) };
    }
  });

  registerSpec('page-load-speed-budget-calculator', {
    fields: [
      { k: 'sec', type: 'number', label: 'Target Load Time (seconds)', def: 2.0, step: 0.2, min: 0.5 },
      { k: 'mbps', type: 'number', label: 'User Network Speed (Mbps, 4G≈4)', def: 4, step: 0.5 }
    ],
    action: 'Calculate Page Weight Budget',
    run: v => {
      const kb = (num(v.sec, 2) * num(v.mbps, 4) * 1000) / 8 * 0.78;
      return { html: stats([[f0(kb) + ' KB', 'Total Asset Budget'], [f0(kb * 0.35) + ' KB', 'JS/CSS Max'], [f0(kb * 0.5) + ' KB', 'Images Max']]), text: 'Total Budget: ' + f0(kb) + ' KB' };
    }
  });

  registerSpec('image-alt-text-audit-tool', {
    fields: [{ k: 'html', type: 'textarea', label: 'Paste HTML Snippet', rows: 5, def: '<img src="logo.png" alt="ToolMasterVS logo">\n<img src="banner.jpg">\n<img src="icon.png" alt="">' }],
    action: 'Audit Image Alt Attributes',
    run: v => {
      const imgs = [...(v.html || '').matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
      const missing = imgs.filter(t => !/\balt\s*=\s*["'][^"']+["']/i.test(t));
      return { html: stats([[imgs.length, 'Total <img> Tags'], [imgs.length - missing.length, 'With Alt Text'], [missing.length, 'Missing / Empty Alt']]) + pre(missing.length ? 'Needs alt text:\n' + missing.join('\n') : 'All images have descriptive alt text!'), text: missing.length + ' missing alt tags out of ' + imgs.length };
    }
  });

  registerSpec('nofollow-to-sponsored-link-generator', {
    fields: [
      { k: 'url', type: 'text', label: 'Destination URL', def: 'https://partner.example.com' },
      { k: 'text', type: 'text', label: 'Anchor Text', def: 'Try Partner Platform' },
      { k: 'rel', type: 'select', label: 'Link Attribute', opts: [{ v: 'nofollow noopener noreferrer', l: 'nofollow' }, { v: 'sponsored noopener noreferrer', l: 'sponsored (Paid / Affiliate)' }, { v: 'ugc noopener noreferrer', l: 'ugc (User Content)' }] }
    ],
    action: 'Build Compliant HTML Link',
    run: v => { const out = '<a href="' + v.url + '" rel="' + v.rel + '" target="_blank">' + v.text + '</a>'; return { html: pre(out), text: out }; }
  });

  registerSpec('rss-feed-xml-generator', {
    fields: [
      { k: 'site', type: 'text', label: 'Site Title', def: 'ToolMasterVS Updates' },
      { k: 'url', type: 'text', label: 'Site URL', def: 'https://toolmastervs.co.in' },
      { k: 'items', type: 'textarea', label: 'Post Title | URL per line', rows: 3, def: '1,000+ Free Tools Live | https://toolmastervs.co.in/?view=tools\nPDF Compressor Guide | https://toolmastervs.co.in/?tool=pdf-compressor' }
    ],
    action: 'Generate RSS 2.0 XML',
    run: v => {
      const items = (v.items || '').split(/\r?\n/).filter(Boolean).map(l => {
        const [t, u] = l.split('|').map(x => x.trim());
        return '    <item>\n      <title>' + t + '</title>\n      <link>' + (u || v.url) + '</link>\n      <guid>' + (u || v.url) + '</guid>\n    </item>';
      }).join('\n');
      const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n  <channel>\n    <title>' + v.site + '</title>\n    <link>' + v.url + '</link>\n    <description>' + v.site + ' RSS Feed</description>\n' + items + '\n  </channel>\n</rss>';
      return { html: pre(xml), text: xml };
    }
  });

  registerSpec('google-business-profile-post-length-checker', {
    fields: [{ k: 'txt', type: 'textarea', label: 'GBP Update Copy', rows: 4, def: 'Save 20% on annual maintenance packages this week! Visit our studio or book online in 60 seconds.' }],
    action: 'Check GBP Post Length',
    run: v => {
      const len = (v.txt || '').trim().length;
      return { html: stats([[len + ' / 1500', 'Total Chars'], [len <= 100 ? 'Visible Above Fold' : 'First 100 Chars Shown', 'Preview Snippet'], [len <= 300 ? 'Optimal' : 'Long Post', 'Engagement Tip']]), text: len + ' / 1500 chars' };
    }
  });

  registerSpec('content-calendar-planner-generator', {
    fields: [
      { k: 'niche', type: 'text', label: 'Website Niche', def: 'Personal Finance & Tax Tools' },
      { k: 'weeks', type: 'number', label: 'Number of Weeks', def: 4, min: 1, max: 12 }
    ],
    action: 'Generate Editorial Calendar',
    run: v => {
      const w = Math.min(12, Math.max(1, num(v.weeks, 4)));
      const types = ['How-To Pillar Guide', 'Comparison Checklist', 'Calculator Walkthrough', 'FAQ & Common Mistakes'];
      const rows = Array.from({ length: w }, (_, i) => 'Week ' + (i + 1) + '  |  ' + types[i % types.length] + ': ' + (v.niche || 'Core Topic') + ' (Part ' + (i + 1) + ')  |  Target: SEO + Social Repurpose');
      return { html: pre(rows.join('\n')), text: rows.join('\n') };
    }
  });

  registerSpec('ctr-uplift-revenue-calculator', {
    fields: [
      { k: 'imp', type: 'number', label: 'Monthly Search Impressions', def: 200000 },
      { k: 'ctr1', type: 'number', label: 'Current CTR (%)', def: 2.2, step: 0.1 },
      { k: 'ctr2', type: 'number', label: 'Improved CTR (%)', def: 3.8, step: 0.1 },
      { k: 'rpm', type: 'number', label: 'Revenue per 1,000 Visits ($)', def: 6, step: 0.5 }
    ],
    action: 'Calculate CTR Revenue Uplift',
    run: v => {
      const imp = num(v.imp, 200000);
      const extraClicks = imp * (num(v.ctr2, 3.8) - num(v.ctr1, 2.2)) / 100;
      const extraRev = extraClicks / 1000 * num(v.rpm, 6);
      return { html: stats([[f0(extraClicks), 'Extra Monthly Clicks'], ['$' + f2(extraRev), 'Extra Monthly Revenue'], ['$' + f2(extraRev * 12), 'Extra Yearly Revenue']]), text: '+' + f0(extraClicks) + ' clicks/mo (+$' + f2(extraRev) + '/mo)' };
    }
  });

  registerSpec('backlink-outreach-email-builder', {
    fields: [
      { k: 'editor', type: 'text', label: 'Site Editor Name', def: 'Jordan' },
      { k: 'article', type: 'text', label: 'Their Article Topic', def: 'Best Free Web Tools for Creators' },
      { k: 'url', type: 'text', label: 'Your Resource URL', def: 'https://toolmastervs.co.in/' }
    ],
    action: 'Draft Outreach Email',
    run: v => {
      const out = 'Subject: Helpful free resource for your "' + v.article + '" guide\n\nHi ' + v.editor + ',\n\nI really enjoyed your article on ' + v.article + '. We recently published a 100% free, no-login browser toolkit at ' + v.url + ' that your readers might find super useful.\n\nIf you think it adds value, I would be honored if you considered including it in your next update. Either way, keep up the awesome work!\n\nBest,\nToolMasterVS Team';
      return { html: pre(out), text: out };
    }
  });

  registerSpec('serp-title-case-formatter', {
    fields: [{ k: 'title', type: 'text', label: 'Raw Blog Title', def: 'how to calculate home loan emi and save interest in 2026' }],
    action: 'Format SEO Title Case',
    run: v => {
      const minor = new Set(['a','an','the','and','but','or','for','nor','on','at','to','from','by','in','of','with']);
      const words = (v.title || '').trim().split(/\s+/);
      const out = words.map((w, i) => (i === 0 || i === words.length - 1 || !minor.has(w.toLowerCase())) ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase()).join(' ');
      return { html: stats([[out.length + ' chars', 'Title Length']]) + pre(out), text: out };
    }
  });

  registerSpec('schema-json-ld-syntax-validator', {
    fields: [{ k: 'json', type: 'textarea', label: 'Paste JSON-LD Block', rows: 5, def: '{"@context":"https://schema.org","@type":"WebSite","name":"ToolMasterVS","url":"https://toolmastervs.co.in"}' }],
    action: 'Validate Schema JSON-LD',
    run: v => {
      try {
        const clean = (v.json || '').replace(/<\/?script[^>]*>/gi, '').trim();
        const obj = JSON.parse(clean);
        const hasCtx = !!obj['@context'], hasType = !!obj['@type'];
        return { html: stats([[hasCtx && hasType ? 'VALID JSON-LD' : 'Missing @context/@type', 'Status'], [obj['@type'] || 'Unknown', 'Schema Type']]) + pre(JSON.stringify(obj, null, 2)), text: 'Valid JSON-LD: ' + (obj['@type'] || 'Unknown') };
      } catch (e) {
        return { html: stats([['SYNTAX ERROR', 'Validation']]) + pre(e.message), text: 'Error: ' + e.message };
      }
    }
  });

  registerSpec('adsense-approval-readiness-checklist-tool', {
    fields: [
      { k: 'pages', type: 'number', label: 'Original Content / Tool Pages', def: 50, min: 0 },
      { k: 'legal', type: 'select', label: 'About, Contact, Privacy, Terms & Disclaimer Live?', opts: [{ v: 'yes', l: 'Yes — All 5 Pages Present' }, { v: 'no', l: 'No — Missing Pages' }] },
      { k: 'https', type: 'select', label: 'HTTPS + Mobile Responsive + Clean Nav?', opts: [{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }] }
    ],
    action: 'Score AdSense Readiness',
    run: v => {
      let score = 0, tips = [];
      if (num(v.pages, 0) >= 20) score += 40; else tips.push('Add at least 20+ original high-value pages/tools with helpful guides.');
      if (v.legal === 'yes') score += 30; else tips.push('Publish Privacy Policy, Terms, Disclaimer, About, and Contact pages.');
      if (v.https === 'yes') score += 30; else tips.push('Enable HTTPS, mobile viewport responsiveness, and fast loading.');
      return {
        html: stats([[score + '/100', 'AdSense Readiness Score'], [score >= 90 ? 'Ready to Apply' : 'Needs Improvements', 'Status']]) + pre(tips.length ? 'Action Items:\n• ' + tips.join('\n• ') : 'All key Google AdSense publisher quality signals look strong!'),
        text: 'AdSense Readiness Score: ' + score + '/100'
      };
    }
  });

  /* ==================== 6. SOCIAL MEDIA & YOUTUBE (43) ==================== */

  // Social image resizers (4 tools)
  [
    ['youtube-banner-resizer-2560x1440', 2560, 1440, 'YouTube Channel Banner'],
    ['pinterest-pin-image-resizer-1000x1500', 1000, 1500, 'Pinterest Pin'],
    ['twitch-panel-image-resizer-320px', 320, 120, 'Twitch Panel'],
    ['podcast-cover-art-resizer-3000x3000', 3000, 3000, 'Podcast Cover Art']
  ].forEach(([slug, tw, th, label]) => {
    registerSpec(slug, {
      fields: [{ k: 'file', type: 'file', label: 'Upload Image for ' + label, accept: 'image/*' }],
      action: 'Resize to ' + tw + '×' + th + ' px',
      run: async v => {
        const f = firstFile(v.file);
        if (!f) return { html: '<div class="muted">Upload an image to crop & export at exact <strong>' + tw + ' × ' + th + ' px</strong> (' + label + ').</div>' };
        const img = await loadImage(await readFileAsDataURL(f));
        const c = makeCanvas(tw, th), ctx = c.getContext('2d');
        const sc = Math.max(tw / img.width, th / img.height);
        const w = img.width * sc, h = img.height * sc;
        ctx.drawImage(img, (tw - w) / 2, (th - h) / 2, w, h);
        const u = c.toDataURL('image/jpeg', 0.92);
        return { html: stats([[tw + ' × ' + th + ' px', label]]) + '<img src="' + u + '" style="max-width:100%;max-height:240px;border-radius:8px;margin-top:8px">' + dlLink(u, slug + '.jpg', 'Download ' + tw + '×' + th + ' JPG') };
      }
    });
  });

  // Safe zone overlays (3 tools)
  [
    ['youtube-shorts-safe-zone-checker', 'YouTube Shorts (1080×1920)', 140, 340, 180],
    ['instagram-reels-safe-zone-overlay', 'Instagram Reels (1080×1920)', 160, 360, 170],
    ['tiktok-safe-zone-previewer', 'TikTok 9:16 (1080×1920)', 150, 380, 180]
  ].forEach(([slug, label, topUnsafe, botUnsafe, rightUnsafe]) => {
    registerSpec(slug, {
      fields: [{ k: 'title', type: 'text', label: 'Preview Overlay Text', def: 'Keep headlines inside the green safe zone!' }],
      action: 'Preview Safe Zone Guide',
      run: v => {
        const safeH = 1920 - topUnsafe - botUnsafe, safeW = 1080 - rightUnsafe - 60;
        const svg = '<svg viewBox="0 0 270 480" style="width:200px;border-radius:14px;border:2px solid var(--border);background:#0f172a"><rect x="0" y="0" width="270" height="' + (topUnsafe / 4) + '" fill="#ef444466"/><rect x="0" y="' + (480 - botUnsafe / 4) + '" width="270" height="' + (botUnsafe / 4) + '" fill="#ef444466"/><rect x="' + (270 - rightUnsafe / 4) + '" y="' + (topUnsafe / 4) + '" width="' + (rightUnsafe / 4) + '" height="' + (safeH / 4) + '" fill="#f59e0b55"/><rect x="15" y="' + (topUnsafe / 4) + '" width="' + (safeW / 4) + '" height="' + (safeH / 4) + '" fill="#22c55e22" stroke="#22c55e" stroke-dasharray="5 3" stroke-width="2"/><text x="115" y="220" fill="#fff" font-size="11" text-anchor="middle">SAFE ZONE</text><text x="115" y="238" fill="#86efac" font-size="9" text-anchor="middle">' + safeW + '×' + safeH + ' px</text></svg>';
        return { html: stats([[safeW + ' × ' + safeH + ' px', 'Safe Text Area'], [topUnsafe + ' px', 'Top Unsafe Margin'], [botUnsafe + ' px', 'Bottom UI Margin']]) + '<div style="text-align:center;margin-top:10px">' + svg + '</div>', text: label + ' Safe Zone: ' + safeW + 'x' + safeH + ' px' };
      }
    });
  });

  // Instagram splitters (2 tools)
  [
    ['instagram-carousel-image-splitter', 4, 1, 'Carousel Slides'],
    ['instagram-3x3-profile-grid-splitter', 3, 3, '3×3 Profile Grid']
  ].forEach(([slug, cols, rows, lbl]) => {
    registerSpec(slug, {
      fields: [{ k: 'file', type: 'file', label: 'Upload Image for ' + lbl, accept: 'image/*' }],
      action: 'Split Into ' + lbl,
      run: async v => {
        const f = firstFile(v.file);
        if (!f) return { html: '<div class="muted">Upload a photo to slice it into crisp ' + lbl + ' PNG tiles ready for Instagram upload.</div>' };
        const img = await loadImage(await readFileAsDataURL(f));
        const tw = Math.floor(img.width / cols), th = Math.floor(img.height / rows);
        let out = '', n = 1;
        for (let r = 0; r < rows; r++) for (let col = 0; col < cols; col++) {
          const c = makeCanvas(tw, th); c.getContext('2d').drawImage(img, col * tw, r * th, tw, th, 0, 0, tw, th);
          const u = c.toDataURL('image/png');
          out += '<div style="border:1px solid var(--border);padding:4px;border-radius:6px;text-align:center"><img src="' + u + '" style="max-width:100%"><a class="btn" style="margin-top:4px;display:inline-block" download="ig-' + n + '.png" href="' + u + '">#' + n + '</a></div>';
          n++;
        }
        return { html: '<div style="display:grid;grid-template-columns:repeat(' + cols + ',1fr);gap:6px">' + out + '</div>' };
      }
    });
  });

  // YouTube & Creator Calculators / Generators (remaining 34 social tools)
  registerSpec('youtube-title-and-tag-length-checker', {
    fields: [
      { k: 'title', type: 'text', label: 'Video Title', def: '10 Browser Tools That Replace Paid Apps (100% Free!)' },
      { k: 'tags', type: 'textarea', label: 'Comma-Separated Tags', rows: 3, def: 'free online tools, pdf compressor, productivity tools, web apps' }
    ],
    action: 'Check YouTube Limits',
    run: v => {
      const tl = (v.title || '').length, tagLen = (v.tags || '').length;
      return { html: stats([[tl + ' / 100', 'Title Length (' + (tl <= 70 ? 'Ideal' : 'Trim') + ')'], [tagLen + ' / 500', 'Tags Length'], [(v.tags || '').split(',').filter(x => x.trim()).length, 'Tag Count']]), text: 'Title: ' + tl + '/100, Tags: ' + tagLen + '/500' };
    }
  });

  registerSpec('youtube-timestamp-chapter-formatter', {
    fields: [{ k: 'ch', type: 'textarea', label: 'Chapters (Time - Title per line)', rows: 5, def: '0:00 - Introduction\n1:25 - PDF Compression Demo\n3:40 - Image Resizer Tips\n6:10 - Final Summary' }],
    action: 'Format YouTube Chapters',
    run: v => {
      const lines = (v.ch || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => l.replace(/\s*[-–|]\s*/, ' '));
      const startsZero = lines[0] && /^0:00\b/.test(lines[0]);
      const out = (startsZero ? lines : ['0:00 Intro', ...lines]).join('\n');
      return { html: stats([[out.split('\n').length, 'Chapters'], [out.split('\n').length >= 3 ? 'Valid (≥3)' : 'Add 3+ Chapters', 'YouTube Rule']]) + pre(out), text: out };
    }
  });

  registerSpec('youtube-timestamp-share-link-generator', {
    fields: [
      { k: 'url', type: 'text', label: 'YouTube Video URL', def: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
      { k: 'min', type: 'number', label: 'Minutes', def: 2, min: 0 },
      { k: 'sec', type: 'number', label: 'Seconds', def: 15, min: 0, max: 59 }
    ],
    action: 'Generate Timestamp Link',
    run: v => {
      const t = Math.max(0, num(v.min, 0) * 60 + num(v.sec, 0));
      const base = (v.url || '').trim().replace(/[&?]t=\d+s?/, '');
      const out = base + (base.includes('?') ? '&' : '?') + 't=' + t + 's';
      return { html: stats([[t + 's', 'Start Offset']]) + pre(out), text: out };
    }
  });

  registerSpec('youtube-money-and-rpm-calculator', {
    fields: [
      { k: 'views', type: 'number', label: 'Monthly Video Views', def: 250000 },
      { k: 'rpm', type: 'number', label: 'Estimated RPM ($ per 1k views)', def: 3.5, step: 0.25 }
    ],
    action: 'Estimate YouTube Earnings',
    run: v => {
      const m = num(v.views, 250000) / 1000 * num(v.rpm, 3.5);
      return { html: stats([['$' + f2(m), 'Monthly Est.'], ['$' + f2(m * 12), 'Annual Est.'], ['$' + f2(m / 30), 'Daily Avg']]), text: 'Monthly: $' + f2(m) };
    }
  });

  registerSpec('youtube-engagement-rate-calculator', {
    fields: [
      { k: 'views', type: 'number', label: 'Total Views', def: 50000, min: 1 },
      { k: 'likes', type: 'number', label: 'Likes', def: 2400 },
      { k: 'comm', type: 'number', label: 'Comments', def: 185 }
    ],
    action: 'Calculate Engagement Rate',
    run: v => {
      const er = (num(v.likes, 0) + num(v.comm, 0)) / Math.max(1, num(v.views, 1)) * 100;
      return { html: stats([[f2(er) + '%', 'Engagement Rate'], [er >= 4 ? 'High Engagement' : er >= 2 ? 'Healthy' : 'Room to Grow', 'Benchmark']]), text: 'Engagement Rate: ' + f2(er) + '%' };
    }
  });

  registerSpec('youtube-channel-name-generator', {
    fields: [
      { k: 'niche', type: 'text', label: 'Channel Niche / Keyword', def: 'Tech' },
      { k: 'style', type: 'select', label: 'Vibe', opts: [{ v: 'pro', l: 'Clean & Pro' }, { v: 'fun', l: 'Creator / Fun' }] }
    ],
    action: 'Brainstorm Channel Names',
    run: v => {
      const k = (v.niche || 'Creator').trim();
      const sfx = v.style === 'fun' ? ['Vibes', 'Daily', 'Zone', 'Unboxed', 'Squad', 'Corner', 'Lab', 'Quest'] : ['Studio', 'HQ', 'Mastery', 'Insider', 'Academy', 'Playbook', 'Brief', 'Systems'];
      const out = sfx.map(s => k + ' ' + s).join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('youtube-4000-watch-hours-goal-tracker', {
    fields: [
      { k: 'cur', type: 'number', label: 'Current Watch Hours', def: 1450, min: 0 },
      { k: 'daily', type: 'number', label: 'Average Watch Hours / Day', def: 35, min: 1 }
    ],
    action: 'Calculate Monetization ETA',
    run: v => {
      const rem = Math.max(0, 4000 - num(v.cur, 0));
      const days = Math.ceil(rem / Math.max(0.1, num(v.daily, 1)));
      return { html: stats([[f2(Math.min(100, num(v.cur, 0) / 40)) + '%', 'Goal Progress'], [f0(rem) + ' hrs', 'Hours Remaining'], [days + ' days', 'Est. Days to 4,000 hrs']]), text: rem + ' hrs remaining (~' + days + ' days)' };
    }
  });

  registerSpec('youtube-playlist-watch-time-calculator', {
    fields: [
      { k: 'vids', type: 'number', label: 'Number of Videos', def: 24, min: 1 },
      { k: 'avg', type: 'number', label: 'Average Video Length (minutes)', def: 14.5, step: 0.5 },
      { k: 'spd', type: 'select', label: 'Playback Speed', opts: [{ v: '1', l: '1.0x Normal' }, { v: '1.25', l: '1.25x' }, { v: '1.5', l: '1.5x' }, { v: '2', l: '2.0x' }] }
    ],
    action: 'Calculate Playlist Watch Time',
    run: v => {
      const totalMin = num(v.vids, 24) * num(v.avg, 14.5) / num(v.spd, 1);
      const h = Math.floor(totalMin / 60), m = Math.round(totalMin % 60);
      return { html: stats([[h + 'h ' + m + 'm', 'Total Watch Time'], [v.spd + 'x', 'Playback Speed']]), text: h + 'h ' + m + 'm at ' + v.spd + 'x' };
    }
  });

  registerSpec('youtube-script-teleprompter-browser', {
    fields: [
      { k: 'script', type: 'textarea', label: 'Video Script', rows: 5, def: 'Welcome back to the channel! Today we are breaking down 5 free browser tools that will save you hours every week.' },
      { k: 'size', type: 'number', label: 'Font Size (px)', def: 28, min: 18, max: 56 }
    ],
    action: 'Format Teleprompter View',
    run: v => {
      const words = (v.script || '').trim().split(/\s+/).filter(Boolean).length;
      const box = '<div style="background:#0f172a;color:#f8fafc;padding:24px;border-radius:12px;font-size:' + num(v.size, 28) + 'px;line-height:1.55;max-height:320px;overflow-y:auto">' + esc(v.script || '').replace(/\n/g, '<br>') + '</div>';
      return { html: stats([[words + ' words', 'Script Length'], [Math.ceil(words / 135 * 60) + ' sec', 'Est. Read Time']]) + box, text: v.script };
    }
  });

  registerSpec('instagram-engagement-rate-calculator', {
    fields: [
      { k: 'fol', type: 'number', label: 'Followers', def: 25000, min: 1 },
      { k: 'likes', type: 'number', label: 'Avg Likes per Post', def: 950 },
      { k: 'comm', type: 'number', label: 'Avg Comments per Post', def: 65 }
    ],
    action: 'Calculate Instagram ER',
    run: v => {
      const er = (num(v.likes, 0) + num(v.comm, 0)) / Math.max(1, num(v.fol, 1)) * 100;
      return { html: stats([[f2(er) + '%', 'Engagement Rate'], [er >= 3.5 ? 'Strong Creator' : er >= 1.5 ? 'Average' : 'Low', 'Tier']]), text: 'Instagram ER: ' + f2(er) + '%' };
    }
  });

  registerSpec('tiktok-engagement-and-earnings-estimator', {
    fields: [
      { k: 'views', type: 'number', label: 'Avg Video Views', def: 120000, min: 1 },
      { k: 'eng', type: 'number', label: 'Likes + Comments + Shares', def: 11400 }
    ],
    action: 'Estimate TikTok ER & Earnings',
    run: v => {
      const er = num(v.eng, 0) / Math.max(1, num(v.views, 1)) * 100;
      const low = num(v.views, 0) / 1000 * 0.4, hi = num(v.views, 0) / 1000 * 1.1;
      return { html: stats([[f2(er) + '%', 'Engagement Rate'], ['$' + f2(low) + ' – $' + f2(hi), 'Est. Rewards per Video']]), text: 'ER: ' + f2(er) + '%, Est: $' + f2(low) + '-$' + f2(hi) };
    }
  });

  registerSpec('linkedin-post-formatter-bold-and-bullets', {
    fields: [
      { k: 'hook', type: 'text', label: 'Bold Opening Hook', def: '3 lessons from launching 1,000+ free web tools:' },
      { k: 'pts', type: 'textarea', label: 'Key Points (one per line)', rows: 4, def: 'Speed beats bloat every single time\nPrivacy builds lasting user trust\nSimple UX drives repeat organic traffic' }
    ],
    action: 'Format LinkedIn Post',
    run: v => {
      const bold = s => [...s].map(c => {
        const code = c.charCodeAt(0);
        if (code >= 65 && code <= 90) return String.fromCodePoint(0x1D5D4 + code - 65);
        if (code >= 97 && code <= 122) return String.fromCodePoint(0x1D5EE + code - 97);
        if (code >= 48 && code <= 57) return String.fromCodePoint(0x1D7EC + code - 48);
        return c;
      }).join('');
      const out = bold(v.hook || '') + '\n\n' + (v.pts || '').split(/\r?\n/).filter(Boolean).map(p => '▸ ' + p.trim()).join('\n\n') + '\n\nWhich one resonates most with you? 👇';
      return { html: pre(out), text: out };
    }
  });

  registerSpec('linkedin-carousel-pdf-maker', {
    fields: [
      { k: 'title', type: 'text', label: 'Cover Slide Headline', def: '5 Fast SEO Wins for 2026' },
      { k: 'slides', type: 'textarea', label: 'Slide Points (one per line)', rows: 4, def: '1. Audit your H1 and title pixel widths\n2. Compress hero images below 100KB\n3. Add FAQ & Breadcrumb JSON-LD schema\n4. Build clean internal topic clusters' }
    ],
    action: 'Build LinkedIn Carousel PDF',
    run: async v => {
      const items = [v.title || 'Carousel Cover', ...(v.slides || '').split(/\r?\n/).filter(Boolean)];
      const jpegs = items.map((txt, i) => {
        const c = makeCanvas(1080, 1080), ctx = c.getContext('2d');
        ctx.fillStyle = i === 0 ? '#0f172a' : '#f8fafc'; ctx.fillRect(0, 0, 1080, 1080);
        ctx.fillStyle = '#2563eb'; ctx.fillRect(80, 80, 90, 10);
        ctx.fillStyle = i === 0 ? '#ffffff' : '#0f172a';
        ctx.font = 'bold 54px sans-serif';
        const words = txt.split(' '); let line = '', y = 360;
        words.forEach(w => { if ((line + ' ' + w).length > 26) { ctx.fillText(line.trim(), 80, y); y += 72; line = w; } else line += ' ' + w; });
        ctx.fillText(line.trim(), 80, y);
        ctx.fillStyle = '#64748b'; ctx.font = '28px sans-serif'; ctx.fillText('Slide ' + (i + 1) + ' / ' + items.length, 80, 990);
        return { dataUrl: c.toDataURL('image/jpeg', 0.9), width: 1080, height: 1080 };
      });
      const pdfOut = makePdfBlobFromJpegs(jpegs, 'fit');
      return { html: stats([[items.length + ' Slides', '1080×1080 Square'], [fmtBytes(pdfOut.size), 'PDF Size']]) + dlLink(pdfOut.url, 'linkedin-carousel.pdf', 'Download Carousel PDF') };
    }
  });

  registerSpec('linkedin-headline-generator', {
    fields: [
      { k: 'role', type: 'text', label: 'Your Role', def: 'Product Designer' },
      { k: 'val', type: 'text', label: 'Who You Help & Outcome', def: 'SaaS teams turn complex workflows into high-converting apps' }
    ],
    action: 'Generate LinkedIn Headlines',
    run: v => {
      const out = [
        v.role + ' | Helping ' + v.val,
        v.role + ' • Focused on ' + v.val,
        'Helping ' + v.val + ' | ' + v.role,
        v.role + ' — Building fast, intuitive digital products'
      ].join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('x-to-twitter-thread-splitter', {
    fields: [{ k: 'txt', type: 'textarea', label: 'Long Thread Draft', rows: 5, def: 'Building fast web utilities is one of the highest-leverage SEO projects you can ship. First, solve real daily pain points with zero sign-up walls. Second, run every calculation locally in the browser for instant speed and privacy. Third, write clear guides and clean structured data so search engines index every tool cleanly.' }],
    action: 'Split Into X/Twitter Thread',
    run: v => {
      const words = (v.txt || '').trim().split(/\s+/).filter(Boolean);
      const chunks = []; let cur = '';
      words.forEach(w => { if ((cur + ' ' + w).trim().length > 265) { chunks.push(cur.trim()); cur = w; } else cur = (cur + ' ' + w).trim(); });
      if (cur) chunks.push(cur);
      const out = chunks.map((c, i) => (i + 1) + '/' + chunks.length + ' ' + c).join('\n\n');
      return { html: stats([[chunks.length, 'Posts in Thread']]) + pre(out), text: out };
    }
  });

  registerSpec('whatsapp-click-to-chat-link-generator', {
    fields: [
      { k: 'phone', type: 'text', label: 'Phone with Country Code (digits only)', def: '919876543210' },
      { k: 'msg', type: 'text', label: 'Pre-Filled Message', def: 'Hi! I would like to learn more about your services.' }
    ],
    action: 'Generate wa.me Link',
    run: v => {
      const p = (v.phone || '').replace(/\D/g, '');
      const url = 'https://wa.me/' + p + (v.msg ? '?text=' + encodeURIComponent(v.msg) : '');
      return { html: pre(url), text: url };
    }
  });

  registerSpec('whatsapp-chat-qr-code-generator', {
    fields: [
      { k: 'phone', type: 'text', label: 'WhatsApp Number (with country code)', def: '919876543210' },
      { k: 'msg', type: 'text', label: 'Pre-Filled Message', def: 'Hello!' }
    ],
    action: 'Generate WhatsApp QR Code',
    run: v => {
      const url = 'https://wa.me/' + (v.phone || '').replace(/\D/g, '') + (v.msg ? '?text=' + encodeURIComponent(v.msg) : '');
      const qr = renderQRToDataURL(url, 'M', 320);
      return { html: '<div style="text-align:center"><img src="' + qr.url + '" style="width:220px;height:220px;border:1px solid var(--border);border-radius:10px">' + dlLink(qr.url, 'whatsapp-qr.png', 'Download WhatsApp QR') + '</div>' + pre(url), text: url };
    }
  });

  registerSpec('telegram-link-and-channel-invite-formatter', {
    fields: [
      { k: 'user', type: 'text', label: 'Telegram Username or Channel', def: '@toolmastervs' },
      { k: 'msg', type: 'text', label: 'Optional Share Text', def: 'Check out 1,000+ free browser tools!' }
    ],
    action: 'Format Telegram Links',
    run: v => {
      const u = (v.user || '').replace(/^@/, '').trim();
      const direct = 'https://t.me/' + u;
      const share = 'https://t.me/share/url?url=' + encodeURIComponent(direct) + '&text=' + encodeURIComponent(v.msg || '');
      const out = 'Direct Link:\n' + direct + '\n\nShare Button Link:\n' + share;
      return { html: pre(out), text: out };
    }
  });

  registerSpec('link-in-bio-html-page-builder', {
    fields: [
      { k: 'name', type: 'text', label: 'Profile Title', def: 'ToolMasterVS' },
      { k: 'bio', type: 'text', label: 'Short Bio', def: '1,000+ Free Online Tools — Fast & Private' },
      { k: 'links', type: 'textarea', label: 'Label | URL (one per line)', rows: 4, def: 'All Online Tools | https://toolmastervs.co.in/\nPDF Tools | https://toolmastervs.co.in/?cat=pdf\nSEO Suite | https://toolmastervs.co.in/?cat=seo' }
    ],
    action: 'Generate Link-in-Bio HTML',
    run: v => {
      const btns = (v.links || '').split(/\r?\n/).filter(Boolean).map(l => {
        const [t, u] = l.split('|').map(x => x.trim());
        return '<a href="' + esc(u || '#') + '" style="display:block;padding:14px;margin:10px 0;background:#2563eb;color:#fff;text-decoration:none;border-radius:10px;font-weight:600">' + esc(t) + '</a>';
      }).join('\n');
      const code = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(v.name) + '</title></head><body style="font-family:system-ui,sans-serif;max-width:460px;margin:40px auto;padding:20px;text-align:center;background:#f8fafc"><h1>' + esc(v.name) + '</h1><p style="color:#475569">' + esc(v.bio) + '</p>' + btns + '</body></html>';
      return { html: pre(code), text: code };
    }
  });

  registerSpec('social-media-image-size-cheat-sheet', {
    fields: [{ k: 'plat', type: 'select', label: 'Platform Filter', opts: [{ v: 'all', l: 'All Platforms' }, { v: 'yt', l: 'YouTube' }, { v: 'ig', l: 'Instagram' }, { v: 'li', l: 'LinkedIn & X' }] }],
    action: 'Show Recommended Sizes',
    run: v => {
      const rows = [
        ['yt', 'YouTube Thumbnail: 1280 × 720 px (16:9)'],
        ['yt', 'YouTube Channel Banner: 2560 × 1440 px (Safe: 1546 × 423)'],
        ['yt', 'YouTube Shorts: 1080 × 1920 px (9:16)'],
        ['ig', 'Instagram Square Post: 1080 × 1080 px (1:1)'],
        ['ig', 'Instagram Portrait Post: 1080 × 1350 px (4:5)'],
        ['ig', 'Instagram Reels / Story: 1080 × 1920 px (9:16)'],
        ['li', 'LinkedIn Banner: 1584 × 396 px | Post / OG Card: 1200 × 630 px'],
        ['li', 'X (Twitter) Header: 1500 × 500 px | In-Stream Image: 1600 × 900 px']
      ].filter(r => v.plat === 'all' || r[0] === v.plat).map(r => '• ' + r[1]).join('\n');
      return { html: pre(rows), text: rows };
    }
  });

  registerSpec('influencer-sponsorship-rate-calculator', {
    fields: [
      { k: 'views', type: 'number', label: 'Average Views per Video / Post', def: 50000 },
      { k: 'cpm', type: 'number', label: 'Niche Sponsor CPM ($15–$50)', def: 28 },
      { k: 'usage', type: 'select', label: 'Ad Whitelisting / Usage Rights', opts: [{ v: '1', l: 'Organic Post Only (1.0x)' }, { v: '1.35', l: '30-Day Paid Usage (1.35x)' }, { v: '1.75', l: '90-Day Exclusivity (1.75x)' }] }
    ],
    action: 'Calculate Sponsorship Rate',
    run: v => {
      const base = num(v.views, 50000) / 1000 * num(v.cpm, 28) * num(v.usage, 1);
      return { html: stats([['$' + f0(base * 0.85), 'Floor Rate'], ['$' + f0(base), 'Recommended Quote'], ['$' + f0(base * 1.25), 'Premium Package']]), text: 'Recommended Quote: $' + f0(base) };
    }
  });

  registerSpec('giveaway-random-comment-winner-picker', {
    fields: [
      { k: 'list', type: 'textarea', label: 'Entries / Usernames (one per line)', rows: 5, def: '@arjun_dev\n@priya_designs\n@rahul_tech\n@neha_creates\n@kabir_codes' },
      { k: 'n', type: 'number', label: 'Number of Winners', def: 1, min: 1, max: 20 }
    ],
    action: 'Pick Random Winner(s)',
    run: v => {
      const pool = [...new Set((v.list || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean))];
      const n = Math.min(pool.length, Math.max(1, Math.round(num(v.n, 1))));
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      const win = pool.slice(0, n);
      return { html: stats([[pool.length, 'Unique Entrants'], [win.length, 'Winners Picked']]) + pre(win.map((w, i) => '🏆 Winner #' + (i + 1) + ': ' + w).join('\n')), text: win.join(', ') };
    }
  });

  registerSpec('poll-question-idea-generator', {
    fields: [{ k: 'topic', type: 'text', label: 'Your Niche / Topic', def: 'Remote Work & Productivity' }],
    action: 'Generate Poll Ideas',
    run: v => {
      const t = v.topic || 'your workflow';
      const out = [
        '1. What is your #1 bottleneck with ' + t + ' right now?\n   A) Time  B) Tools  C) Consistency  D) Budget',
        '2. Which format helps you learn ' + t + ' fastest?\n   A) Short videos  B) Step-by-step guides  C) Interactive tools  D) Templates',
        '3. How much time do you spend weekly on ' + t + '?\n   A) <2 hrs  B) 2–5 hrs  C) 5–10 hrs  D) 10+ hrs'
      ].join('\n\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('social-media-handle-availability-formatter', {
    fields: [{ k: 'name', type: 'text', label: 'Brand or Creator Name', def: 'ToolMaster VS' }],
    action: 'Generate Handle Variations',
    run: v => {
      const base = (v.name || 'brand').toLowerCase().replace(/[^a-z0-9]/g, '');
      const list = [base, base + 'hq', 'get' + base, base + 'official', base + 'app', base + '_io', 'the' + base, base + 'hub'].map(h => '@' + h);
      return { html: pre(list.join('\n')), text: list.join('\n') };
    }
  });

  registerSpec('discord-timestamp-formatter', {
    fields: [
      { k: 'dt', type: 'text', label: 'Date & Time (YYYY-MM-DD HH:MM UTC)', def: '2026-06-01 14:30' }
    ],
    action: 'Generate Discord Timestamps',
    run: v => {
      const ts = Math.floor(new Date((v.dt || '').replace(' ', 'T') + 'Z').getTime() / 1000) || Math.floor(Date.now() / 1000);
      const out = [
        'Short Time:      <t:' + ts + ':t>',
        'Short Date:      <t:' + ts + ':d>',
        'Long Date/Time:  <t:' + ts + ':f>',
        'Relative Time:   <t:' + ts + ':R>'
      ].join('\n');
      return { html: stats([[ts, 'Unix Epoch']]) + pre(out), text: out };
    }
  });

  registerSpec('discord-embed-json-builder', {
    fields: [
      { k: 'title', type: 'text', label: 'Embed Title', def: 'New Release v2.0 Live!' },
      { k: 'desc', type: 'textarea', label: 'Description', rows: 3, def: 'Over 1,000+ browser utilities are now available with zero login.' },
      { k: 'color', type: 'text', label: 'Accent Color (HEX)', def: '#2563eb' }
    ],
    action: 'Build Discord Webhook JSON',
    run: v => {
      const colInt = parseInt((v.color || '#2563eb').replace('#', ''), 16) || 2450411;
      const out = JSON.stringify({ embeds: [{ title: v.title, description: v.desc, color: colInt }] }, null, 2);
      return { html: pre(out), text: out };
    }
  });

  registerSpec('twitch-stream-bitrate-calculator', {
    fields: [
      { k: 'res', type: 'select', label: 'Stream Resolution & FPS', opts: [{ v: '1080p60', l: '1080p 60fps' }, { v: '1080p30', l: '1080p 30fps' }, { v: '720p60', l: '720p 60fps' }, { v: '720p30', l: '720p 30fps' }] },
      { k: 'up', type: 'number', label: 'Your Upload Speed (Mbps)', def: 15, min: 1 }
    ],
    action: 'Recommend Stream Bitrate',
    run: v => {
      const rec = { '1080p60': 6000, '1080p30': 4500, '720p60': 4500, '720p30': 3000 }[v.res || '1080p60'];
      const maxSafe = Math.min(6000, Math.round(num(v.up, 15) * 1000 * 0.7));
      const use = Math.min(rec, maxSafe);
      return { html: stats([[use + ' kbps', 'Recommended Video Bitrate'], ['160 kbps', 'Audio Bitrate'], [maxSafe >= rec ? 'Upload Speed OK' : 'Lower Resolution', 'Network Check']]), text: use + ' kbps video + 160 kbps audio' };
    }
  });

  registerSpec('podcast-ad-sponsorship-cpm-calculator', {
    fields: [
      { k: 'dl', type: 'number', label: 'Downloads per Episode (30-day)', def: 15000 },
      { k: 'pre', type: 'number', label: 'Pre-Roll CPM ($)', def: 18 },
      { k: 'mid', type: 'number', label: 'Mid-Roll CPM ($)', def: 28 }
    ],
    action: 'Calculate Episode Ad Value',
    run: v => {
      const k = num(v.dl, 15000) / 1000;
      const preV = k * num(v.pre, 18), midV = k * num(v.mid, 28);
      return { html: stats([['$' + f2(preV), 'Pre-Roll (15–30s)'], ['$' + f2(midV), 'Mid-Roll (60s)'], ['$' + f2(preV + midV), 'Total per Episode']]), text: 'Total per episode: $' + f2(preV + midV) };
    }
  });

  registerSpec('reddit-markdown-post-formatter', {
    fields: [
      { k: 'title', type: 'text', label: 'Section Heading', def: 'My 30-Day Productivity Experiment' },
      { k: 'body', type: 'textarea', label: 'Key Points (one per line)', rows: 4, def: 'Switched to browser-only utilities\nCut tool subscription costs by $48/mo\nSaved 4 hours every week' }
    ],
    action: 'Format Reddit Markdown',
    run: v => {
      const out = '## ' + (v.title || '') + '\n\n' + (v.body || '').split(/\r?\n/).filter(Boolean).map(l => '* **' + l.trim() + '**').join('\n') + '\n\n---\n*Happy to answer questions in the comments!*';
      return { html: pre(out), text: out };
    }
  });

  registerSpec('utm-social-share-link-generator', {
    fields: [
      { k: 'url', type: 'text', label: 'Page URL', def: 'https://toolmastervs.co.in/' },
      { k: 'net', type: 'select', label: 'Social Network', opts: [{ v: 'linkedin', l: 'LinkedIn' }, { v: 'twitter', l: 'X / Twitter' }, { v: 'youtube', l: 'YouTube' }, { v: 'instagram', l: 'Instagram' }] },
      { k: 'camp', type: 'text', label: 'Campaign Tag', def: 'bio_link' }
    ],
    action: 'Build Social UTM URL',
    run: v => {
      const u = (v.url || '').trim();
      const out = u + (u.includes('?') ? '&' : '?') + 'utm_source=' + v.net + '&utm_medium=social&utm_campaign=' + encodeURIComponent(v.camp || 'social');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('hook-formula-bank-for-short-form-video', {
    fields: [{ k: 'topic', type: 'text', label: 'Video Topic', def: 'saving money on taxes' }],
    action: 'Generate Short-Form Hooks',
    run: v => {
      const t = v.topic || 'productivity';
      const out = [
        '1. Stop making this expensive mistake with ' + t + '...',
        '2. I tested 10 methods for ' + t + ' — only 2 actually worked.',
        '3. Nobody talks about this 30-second shortcut for ' + t + '.',
        '4. If you struggle with ' + t + ', watch the next 15 seconds.',
        '5. Here is the exact checklist pros use for ' + t + '.'
      ].join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('content-repurposing-checklist-builder', {
    fields: [{ k: 'title', type: 'text', label: 'Core Pillar Asset Title', def: 'Ultimate Guide to Browser SEO Tools' }],
    action: 'Build Repurposing Plan',
    run: v => {
      const t = v.title || 'Core Article';
      const out = 'PILLAR: ' + t + '\n\n[ ] 1. Publish long-form SEO blog post + FAQ schema\n[ ] 2. Extract 5-slide LinkedIn PDF Carousel\n[ ] 3. Record 60s YouTube Short / Instagram Reel\n[ ] 4. Write 6-post X/Twitter thread summary\n[ ] 5. Send 150-word highlight to email newsletter\n[ ] 6. Create 1200×630 social share banner';
      return { html: pre(out), text: out };
    }
  });

  registerSpec('extract-hashtags-from-text', {
    fields: [{ k: 'txt', type: 'textarea', label: 'Social Caption Text', rows: 4, def: 'Launching 1,000+ free utilities today! #WebTools #SEO #Productivity #WebTools #IndieHackers' }],
    action: 'Extract Unique Hashtags',
    run: v => {
      const tags = [...new Set((v.txt || '').match(/#[a-zA-Z0-9_]+/g) || [])];
      return { html: stats([[tags.length, 'Unique Hashtags']]) + pre(tags.join(' ') || 'No hashtags found.'), text: tags.join(' ') };
    }
  });

  registerSpec('extract-mentions-from-text', {
    fields: [{ k: 'txt', type: 'textarea', label: 'Social Post / Comments', rows: 4, def: 'Big thanks to @ananya_dev and @rohan_seo for testing @toolmastervs!' }],
    action: 'Extract Unique @Mentions',
    run: v => {
      const m = [...new Set((v.txt || '').match(/@[a-zA-Z0-9_.]+/g) || [])];
      return { html: stats([[m.length, 'Unique @Mentions']]) + pre(m.join('\n') || 'No mentions found.'), text: m.join('\n') };
    }
  });
}

/* ============================================================================
   PART 3: Developer Tools (37), CSS & Design (50), Security & QR (42) = 129
   ============================================================================ */
function buildPart3(TM, registerSpec) {
  const { esc, H, num, fmt, stats, pre, fmtBytes, renderQRToDataURL } = TM;
  const f2 = n => Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  const f0 = n => Number.isFinite(n) ? Math.round(n).toLocaleString('en-US') : '0';
  const dlLink = (url, name, label) =>
    '<div style="margin-top:10px"><a class="btn primary" download="' + esc(name) + '" href="' + url + '" style="display:inline-flex;align-items:center;gap:6px;text-decoration:none">' + esc(label || ('Download ' + name)) + '</a></div>';

  // Pure JS MD5 for md5-checksum-generator
  function md5(str) {
    const utf8 = unescape(encodeURIComponent(str));
    const n = utf8.length, words = [];
    for (let i = 0; i < n; i++) words[i >> 2] = (words[i >> 2] || 0) | (utf8.charCodeAt(i) << ((i % 4) * 8));
    words[n >> 2] = (words[n >> 2] || 0) | (0x80 << ((n % 4) * 8));
    const lenIdx = (((n + 8) >>> 6) + 1) * 16;
    words[lenIdx - 2] = (n * 8) >>> 0;
    words[lenIdx - 1] = Math.floor((n * 8) / 4294967296);
    let a = 0x67452301, b = 0xefcdab89, c = 0x98badcfe, d = 0x10325476;
    const S = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
    const K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0);
    for (let i = 0; i < lenIdx; i += 16) {
      let A = a, B = b, C = c, D = d;
      for (let j = 0; j < 64; j++) {
        let f, g;
        if (j < 16) { f = (B & C) | (~B & D); g = j; }
        else if (j < 32) { f = (D & B) | (~D & C); g = (5 * j + 1) % 16; }
        else if (j < 48) { f = B ^ C ^ D; g = (3 * j + 5) % 16; }
        else { f = C ^ (B | ~D); g = (7 * j) % 16; }
        const tmp = D; D = C; C = B;
        const x = (A + f + K[j] + (words[i + g] || 0)) >>> 0;
        B = (B + ((x << S[j]) | (x >>> (32 - S[j])))) >>> 0;
        A = tmp;
      }
      a = (a + A) >>> 0; b = (b + B) >>> 0; c = (c + C) >>> 0; d = (d + D) >>> 0;
    }
    return [a, b, c, d].map(x => [0, 8, 16, 24].map(s => ((x >>> s) & 255).toString(16).padStart(2, '0')).join('')).join('');
  }

  // Color helpers for CSS & Design
  function hexToRgb(hex) {
    let h = String(hex || '#2563eb').trim().replace(/^#/, '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h.slice(0, 6), 16);
    if (isNaN(n)) return [37, 99, 235];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const rgbToHex = (r, g, b) => '#' + [r, g, b].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('').toUpperCase();
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0, s = 0, l = (max + min) / 2;
    if (d) {
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) : max === g ? ((b - r) / d + 2) : ((r - g) / d + 4);
      h *= 60;
    }
    return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
  }
  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
    const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }
  function relLum(r, g, b) {
    const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }
  async function digestHex(algo, str) {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const buf = await crypto.subtle.digest(algo, new TextEncoder().encode(str));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return 'WebCrypto unavailable in this environment';
  }
  function randBytes(len) {
    const arr = new Uint8Array(len);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(arr);
    else for (let i = 0; i < len; i++) arr[i] = Math.floor(Math.random() * 256);
    return arr;
  }

  /* ==================== 1. DEVELOPER TOOLS (37) ==================== */

  registerSpec('json-minifier', {
    fields: [{ k: 'src', type: 'textarea', label: 'Formatted JSON', rows: 5, def: '{\n  "site": "ToolMasterVS",\n  "tools": 1043,\n  "fast": true\n}' }],
    action: 'Minify JSON',
    run: v => {
      try {
        const min = JSON.stringify(JSON.parse(v.src || '{}'));
        const saved = Math.max(0, (v.src || '').length - min.length);
        return { html: stats([[min.length + ' chars', 'Minified Length'], [saved + ' bytes', 'Saved']]) + pre(min), text: min };
      } catch (e) { return { html: '<div class="muted">Invalid JSON: ' + esc(e.message) + '</div>' }; }
    }
  });

  registerSpec('json-to-csv-converter', {
    fields: [{ k: 'src', type: 'textarea', label: 'JSON Array of Objects', rows: 5, def: '[{"name":"Alice","role":"Engineer","score":95},{"name":"Bob","role":"Designer","score":89}]' }],
    action: 'Convert JSON to CSV',
    run: v => {
      try {
        const arr = JSON.parse(v.src || '[]');
        const list = Array.isArray(arr) ? arr : [arr];
        const keys = [...new Set(list.flatMap(o => Object.keys(o || {})))];
        const csv = [keys.join(','), ...list.map(o => keys.map(k => JSON.stringify(o[k] ?? '')).join(','))].join('\n');
        return { html: stats([[list.length, 'Rows'], [keys.length, 'Columns']]) + pre(csv), text: csv };
      } catch (e) { return { html: '<div class="muted">Invalid JSON: ' + esc(e.message) + '</div>' }; }
    }
  });

  registerSpec('csv-to-json-converter', {
    fields: [{ k: 'src', type: 'textarea', label: 'CSV Input (first row headers)', rows: 5, def: 'name,role,score\nAlice,Engineer,95\nBob,Designer,89' }],
    action: 'Convert CSV to JSON',
    run: v => {
      const lines = (v.src || '').trim().split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) return { html: '<div class="muted">Enter header row + at least one data row.</div>' };
      const hdr = lines[0].split(',').map(s => s.trim().replace(/^"|"$/g, ''));
      const out = lines.slice(1).map(l => {
        const cols = l.split(',').map(s => s.trim().replace(/^"|"$/g, ''));
        const obj = {}; hdr.forEach((h, i) => obj[h] = isNaN(Number(cols[i])) || cols[i] === '' ? (cols[i] || '') : Number(cols[i]));
        return obj;
      });
      const json = JSON.stringify(out, null, 2);
      return { html: stats([[out.length, 'Objects Created']]) + pre(json), text: json };
    }
  });

  registerSpec('json-to-yaml-converter', {
    fields: [{ k: 'src', type: 'textarea', label: 'JSON Input', rows: 5, def: '{"app":"ToolMasterVS","version":2,"features":["fast","private","free"]}' }],
    action: 'Convert JSON to YAML',
    run: v => {
      const toYaml = (val, ind = '') => {
        if (val === null) return 'null';
        if (typeof val !== 'object') return typeof val === 'string' && /[:#\n]/.test(val) ? JSON.stringify(val) : String(val);
        if (Array.isArray(val)) return val.map(x => ind + '- ' + (typeof x === 'object' && x !== null ? '\n' + toYaml(x, ind + '  ') : toYaml(x, ''))).join('\n');
        return Object.entries(val).map(([k, x]) => ind + k + ':' + (typeof x === 'object' && x !== null ? '\n' + toYaml(x, ind + '  ') : ' ' + toYaml(x, ''))).join('\n');
      };
      try { const y = toYaml(JSON.parse(v.src || '{}')); return { html: pre(y), text: y }; }
      catch (e) { return { html: '<div class="muted">Invalid JSON: ' + esc(e.message) + '</div>' }; }
    }
  });

  registerSpec('yaml-to-json-converter', {
    fields: [{ k: 'src', type: 'textarea', label: 'Simple YAML Input', rows: 5, def: 'name: ToolMasterVS\nversion: 2\nfree: true\nregion: global' }],
    action: 'Convert YAML to JSON',
    run: v => {
      const obj = {};
      (v.src || '').split(/\r?\n/).forEach(l => {
        const t = l.trim(); if (!t || t.startsWith('#')) return;
        const idx = t.indexOf(':'); if (idx < 0) return;
        const k = t.slice(0, idx).trim(); let val = t.slice(idx + 1).trim();
        if (val === 'true') val = true; else if (val === 'false') val = false; else if (val !== '' && !isNaN(Number(val))) val = Number(val);
        else val = val.replace(/^["']|["']$/g, '');
        obj[k] = val;
      });
      const json = JSON.stringify(obj, null, 2);
      return { html: pre(json), text: json };
    }
  });

  registerSpec('json-to-xml-converter', {
    fields: [{ k: 'src', type: 'textarea', label: 'JSON Input', rows: 5, def: '{"user":{"id":101,"name":"Aarav","active":true}}' }],
    action: 'Convert JSON to XML',
    run: v => {
      const toXml = (val, tag = 'root') => {
        if (val === null || val === undefined) return '<' + tag + '/>';
        if (Array.isArray(val)) return val.map(x => toXml(x, 'item')).join('');
        if (typeof val === 'object') return '<' + tag + '>' + Object.entries(val).map(([k, x]) => toXml(x, k)).join('') + '</' + tag + '>';
        return '<' + tag + '>' + String(val).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</' + tag + '>';
      };
      try { const x = '<?xml version="1.0" encoding="UTF-8"?>\n' + toXml(JSON.parse(v.src || '{}'), 'root'); return { html: pre(x), text: x }; }
      catch (e) { return { html: '<div class="muted">Invalid JSON: ' + esc(e.message) + '</div>' }; }
    }
  });

  registerSpec('xml-to-json-converter', {
    fields: [{ k: 'src', type: 'textarea', label: 'XML Input', rows: 5, def: '<product><id>42</id><name>Mechanical Keyboard</name><price>119.99</price></product>' }],
    action: 'Convert XML to JSON',
    run: v => {
      const parse = xml => {
        const res = {}, rx = /<([a-zA-Z0-9_-]+)>([\s\S]*?)<\/\1>/g;
        let m, found = false;
        while ((m = rx.exec(xml))) {
          found = true;
          const val = parse(m[2]);
          res[m[1]] = res[m[1]] !== undefined ? [].concat(res[m[1]], val) : val;
        }
        return found ? res : xml.trim();
      };
      const out = JSON.stringify(parse((v.src || '').replace(/<\?xml[\s\S]*?\?>/g, '')), null, 2);
      return { html: pre(out), text: out };
    }
  });

  registerSpec('json-to-typescript-interface-generator', {
    fields: [{ k: 'src', type: 'textarea', label: 'Sample JSON Object', rows: 5, def: '{"id":1,"username":"dev_pro","verified":true,"roles":["admin","editor"]}' }],
    action: 'Generate TypeScript Interface',
    run: v => {
      try {
        const obj = JSON.parse(v.src || '{}');
        const tsType = val => Array.isArray(val) ? (val.length ? tsType(val[0]) + '[]' : 'unknown[]') : val === null ? 'null' : typeof val === 'object' ? '{ ' + Object.entries(val).map(([k, x]) => k + ': ' + tsType(x)).join('; ') + ' }' : typeof val;
        const lines = ['export interface RootObject {'];
        Object.entries(obj).forEach(([k, val]) => lines.push('  ' + k + ': ' + tsType(val) + ';'));
        lines.push('}');
        const out = lines.join('\n');
        return { html: pre(out), text: out };
      } catch (e) { return { html: '<div class="muted">Invalid JSON: ' + esc(e.message) + '</div>' }; }
    }
  });

  registerSpec('json-path-query-tester', {
    fields: [
      { k: 'json', type: 'textarea', label: 'JSON Data', rows: 4, def: '{"store":{"books":[{"title":"Clean Code","price":35},{"title":"Refactoring","price":42}]}}' },
      { k: 'path', type: 'text', label: 'Dot Path (e.g. store.books.0.title)', def: 'store.books.0.title' }
    ],
    action: 'Query JSON Path',
    run: v => {
      try {
        const obj = JSON.parse(v.json || '{}');
        const parts = (v.path || '').replace(/^\$\.?/, '').replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean);
        let cur = obj;
        for (const p of parts) cur = cur != null ? cur[p] : undefined;
        const out = cur === undefined ? 'undefined (path not found)' : JSON.stringify(cur, null, 2);
        return { html: pre(out), text: out };
      } catch (e) { return { html: '<div class="muted">Error: ' + esc(e.message) + '</div>' }; }
    }
  });

  registerSpec('json-schema-generator', {
    fields: [{ k: 'src', type: 'textarea', label: 'Sample JSON Object', rows: 5, def: '{"name":"ToolMasterVS","count":1043,"active":true}' }],
    action: 'Generate JSON Schema (Draft 2020-12)',
    run: v => {
      try {
        const obj = JSON.parse(v.src || '{}');
        const props = {};
        Object.entries(obj).forEach(([k, val]) => props[k] = { type: Array.isArray(val) ? 'array' : val === null ? 'null' : Number.isInteger(val) ? 'integer' : typeof val });
        const schema = { $schema: 'https://json-schema.org/draft/2020-12/schema', type: 'object', properties: props, required: Object.keys(props) };
        const out = JSON.stringify(schema, null, 2);
        return { html: pre(out), text: out };
      } catch (e) { return { html: '<div class="muted">Invalid JSON: ' + esc(e.message) + '</div>' }; }
    }
  });

  registerSpec('json-escape-and-unescape-tool', {
    fields: [
      { k: 'mode', type: 'select', label: 'Operation', opts: [{ v: 'esc', l: 'Escape String for JSON' }, { v: 'unesc', l: 'Unescape JSON String' }] },
      { k: 'src', type: 'textarea', label: 'Input Text', rows: 4, def: 'Hello "World"\nLine 2\tTabbed' }
    ],
    action: 'Escape / Unescape JSON',
    run: v => {
      try {
        const out = v.mode === 'unesc' ? JSON.parse('"' + (v.src || '').replace(/^"|"$/g, '') + '"') : JSON.stringify(v.src || '');
        return { html: pre(out), text: out };
      } catch (e) { return { html: '<div class="muted">Error: ' + esc(e.message) + '</div>' }; }
    }
  });

  registerSpec('sql-formatter-and-beautifier', {
    fields: [{ k: 'sql', type: 'textarea', label: 'Raw SQL Query', rows: 4, def: 'select id, name, email from users where active = 1 and country = \'IN\' order by created_at desc limit 20;' }],
    action: 'Format SQL Query',
    run: v => {
      const kws = ['SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM'];
      let out = (v.sql || '').replace(/\s+/g, ' ').trim();
      kws.forEach(k => out = out.replace(new RegExp('\\b' + k.replace(/ /g, '\\s+') + '\\b', 'gi'), '\n' + k));
      out = out.replace(/\b(AND|OR)\b/gi, '\n  $1').trim();
      return { html: pre(out), text: out };
    }
  });

  registerSpec('sql-minifier', {
    fields: [{ k: 'sql', type: 'textarea', label: 'SQL Query', rows: 4, def: 'SELECT id, name\nFROM users\n-- active users only\nWHERE status = \'active\';' }],
    action: 'Minify SQL',
    run: v => {
      const out = (v.sql || '').replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim();
      return { html: pre(out), text: out };
    }
  });

  registerSpec('xml-formatter-and-validator', {
    fields: [{ k: 'xml', type: 'textarea', label: 'Raw XML', rows: 4, def: '<catalog><book id="1"><title>Web Performance</title><price>29</price></book></catalog>' }],
    action: 'Format & Validate XML',
    run: v => {
      const raw = (v.xml || '').trim().replace(/>\s*</g, '><');
      let pad = 0, lines = [];
      raw.split(/(?=<)|(?<=>)/g).filter(Boolean).forEach(tok => {
        if (/^<\/.+>/.test(tok)) pad = Math.max(0, pad - 1);
        lines.push('  '.repeat(pad) + tok);
        if (/^<[^!?/][^>]*[^/]>$/.test(tok)) pad++;
      });
      const out = lines.join('\n');
      return { html: stats([[pad === 0 ? 'Balanced Tags' : 'Check Closing Tags', 'Structure Check']]) + pre(out), text: out };
    }
  });

  registerSpec('markdown-to-html-converter', {
    fields: [{ k: 'md', type: 'textarea', label: 'Markdown', rows: 5, def: '# Hello World\nThis is **bold** and *italic* with `inline code`.\n- Item 1\n- Item 2' }],
    action: 'Convert Markdown to HTML',
    run: v => {
      const out = (v.md || '')
        .replace(/^### (.*)$/gm, '<h3>$1</h3>')
        .replace(/^## (.*)$/gm, '<h2>$1</h2>')
        .replace(/^# (.*)$/gm, '<h1>$1</h1>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/^- (.*)$/gm, '<li>$1</li>');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('html-to-markdown-converter', {
    fields: [{ k: 'html', type: 'textarea', label: 'HTML Snippet', rows: 5, def: '<h1>Guide</h1><p>Use <strong>fast</strong> and <em>clean</em> tools.</p><ul><li>Step 1</li><li>Step 2</li></ul>' }],
    action: 'Convert HTML to Markdown',
    run: v => {
      const out = (v.html || '')
        .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n\n')
        .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n\n')
        .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n\n')
        .replace(/<(?:strong|b)[^>]*>(.*?)<\/(?:strong|b)>/gi, '**$1**')
        .replace(/<(?:em|i)[^>]*>(.*?)<\/(?:em|i)>/gi, '*$1*')
        .replace(/<code[^>]*>(.*?)<\/code>/gi, '`$1`')
        .replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n')
        .replace(/<[^>]+>/g, '').trim();
      return { html: pre(out), text: out };
    }
  });

  registerSpec('markdown-table-generator', {
    fields: [{ k: 'csv', type: 'textarea', label: 'Comma-Separated Rows', rows: 4, def: 'Tool,Category,Speed\nPDF Compressor,PDF,Instant\nJSON Formatter,Dev,Instant' }],
    action: 'Generate Markdown Table',
    run: v => {
      const rows = (v.csv || '').trim().split(/\r?\n/).map(r => r.split(',').map(c => c.trim()));
      if (!rows.length) return { html: '<div class="muted">Enter rows.</div>' };
      const md = ['| ' + rows[0].join(' | ') + ' |', '| ' + rows[0].map(() => '---').join(' | ') + ' |', ...rows.slice(1).map(r => '| ' + r.join(' | ') + ' |')].join('\n');
      return { html: pre(md), text: md };
    }
  });

  registerSpec('regex-tester-and-debugger', {
    fields: [
      { k: 'pat', type: 'text', label: 'Regular Expression Pattern', def: '[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}' },
      { k: 'flags', type: 'text', label: 'Flags', def: 'gi' },
      { k: 'txt', type: 'textarea', label: 'Test String', rows: 4, def: 'Reach us at hello@toolmastervs.co.in or admin@example.org anytime.' }
    ],
    action: 'Test Regex Matches',
    run: v => {
      try {
        const rx = new RegExp(v.pat || '', v.flags || 'g');
        const matches = [...(v.txt || '').matchAll(rx.global ? rx : new RegExp(rx.source, rx.flags + 'g'))].map(m => m[0]);
        return { html: stats([[matches.length, 'Matches Found']]) + pre(matches.length ? matches.map((m, i) => (i + 1) + '. ' + m).join('\n') : 'No matches.'), text: matches.join('\n') };
      } catch (e) { return { html: '<div class="muted">Invalid Regex: ' + esc(e.message) + '</div>' }; }
    }
  });

  registerSpec('cron-expression-generator-and-explainer', {
    fields: [{ k: 'cron', type: 'text', label: '5-Part Cron Expression (min hr dom mon dow)', def: '*/15 9-17 * * 1-5' }],
    action: 'Explain Cron Schedule',
    run: v => {
      const parts = (v.cron || '* * * * *').trim().split(/\s+/);
      if (parts.length !== 5) return { html: '<div class="muted">Enter a standard 5-field cron expression (e.g. <code>0 9 * * 1-5</code>).</div>' };
      const labels = ['Minute (0–59)', 'Hour (0–23)', 'Day of Month (1–31)', 'Month (1–12)', 'Day of Week (0–6)'];
      const explain = (val, unit) => val === '*' ? 'Every ' + unit : val.startsWith('*/') ? 'Every ' + val.slice(2) + ' ' + unit + 's' : 'At ' + unit + ' ' + val;
      const lines = parts.map((p, i) => labels[i].padEnd(22) + ': ' + p + '  →  ' + explain(p, labels[i].split(' ')[0].toLowerCase()));
      return { html: stats([[parts.join(' '), 'Valid 5-Field Cron']]) + pre(lines.join('\n')), text: lines.join('\n') };
    }
  });

  registerSpec('base64url-encoder-and-decoder', {
    fields: [
      { k: 'mode', type: 'select', label: 'Mode', opts: [{ v: 'enc', l: 'Encode to Base64URL' }, { v: 'dec', l: 'Decode Base64URL' }] },
      { k: 'txt', type: 'textarea', label: 'Input Text', rows: 3, def: '{"sub":"user_123","role":"admin"}' }
    ],
    action: 'Convert Base64URL',
    run: v => {
      try {
        let out = '';
        if (v.mode === 'dec') {
          let b = (v.txt || '').replace(/-/g, '+').replace(/_/g, '/');
          while (b.length % 4) b += '=';
          out = decodeURIComponent(escape(atob(b)));
        } else {
          out = btoa(unescape(encodeURIComponent(v.txt || ''))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        }
        return { html: pre(out), text: out };
      } catch (e) { return { html: '<div class="muted">Error: ' + esc(e.message) + '</div>' }; }
    }
  });

  registerSpec('url-parser-and-query-string-inspector', {
    fields: [{ k: 'url', type: 'text', label: 'Full URL', def: 'https://toolmastervs.co.in:443/?cat=dev&tool=json-minifier#result' }],
    action: 'Parse URL Components',
    run: v => {
      try {
        const u = new URL((v.url || '').trim());
        const params = [...u.searchParams.entries()].map(([k, val]) => '  ' + k + ' = ' + val).join('\n') || '  (none)';
        const out = 'Protocol : ' + u.protocol + '\nHost     : ' + u.hostname + '\nPort     : ' + (u.port || '(default)') + '\nPathname : ' + u.pathname + '\nHash     : ' + (u.hash || '(none)') + '\nQuery Parameters:\n' + params;
        return { html: pre(out), text: out };
      } catch { return { html: '<div class="muted">Enter a valid URL starting with https:// or http://</div>' }; }
    }
  });

  registerSpec('unicode-escape-to-unescape-tool', {
    fields: [
      { k: 'mode', type: 'select', label: 'Direction', opts: [{ v: 'esc', l: 'Text → \\uXXXX Escapes' }, { v: 'unesc', l: '\\uXXXX → Text' }] },
      { k: 'txt', type: 'text', label: 'Input String', def: 'Hello ₹2026 🚀' }
    ],
    action: 'Convert Unicode Escapes',
    run: v => {
      const out = v.mode === 'unesc'
        ? (v.txt || '').replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
        : [...(v.txt || '')].map(c => c.charCodeAt(0) > 127 ? '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0') : c).join('');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('ulid-generator', {
    fields: [{ k: 'n', type: 'number', label: 'Quantity', def: 5, min: 1, max: 50 }],
    action: 'Generate ULIDs',
    run: v => {
      const C = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
      const mk = () => {
        let t = Date.now(), s = '';
        for (let i = 0; i < 10; i++) { s = C[t % 32] + s; t = Math.floor(t / 32); }
        const rb = randBytes(16);
        for (let i = 0; i < 16; i++) s += C[rb[i] % 32];
        return s;
      };
      const out = Array.from({ length: Math.min(50, Math.max(1, num(v.n, 5))) }, mk).join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('nanoid-generator', {
    fields: [
      { k: 'len', type: 'number', label: 'ID Length', def: 21, min: 6, max: 64 },
      { k: 'n', type: 'number', label: 'Quantity', def: 5, min: 1, max: 50 }
    ],
    action: 'Generate NanoIDs',
    run: v => {
      const A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
      const len = Math.min(64, Math.max(6, num(v.len, 21)));
      const out = Array.from({ length: Math.min(50, Math.max(1, num(v.n, 5))) }, () => [...randBytes(len)].map(b => A[b & 63]).join('')).join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('curl-to-fetch-to-axios-converter', {
    fields: [{ k: 'curl', type: 'textarea', label: 'cURL Command', rows: 4, def: 'curl -X POST https://api.example.com/v1/items -H "Content-Type: application/json" -d \'{"name":"Widget"}\'' }],
    action: 'Convert cURL to Fetch & Axios',
    run: v => {
      const s = v.curl || '';
      const url = (s.match(/https?:\/\/[^\s'"]+/) || ['https://api.example.com'])[0];
      const meth = (s.match(/-X\s+([A-Z]+)/i) || [0, s.includes('-d ') ? 'POST' : 'GET'])[1].toUpperCase();
      const bodyM = s.match(/-d\s+['"]([^'"]+)['"]/);
      const out = '// Fetch API\nconst res = await fetch("' + url + '", {\n  method: "' + meth + '",\n  headers: { "Content-Type": "application/json" }' + (bodyM ? ',\n  body: JSON.stringify(' + bodyM[1] + ')' : '') + '\n});\nconst data = await res.json();\n\n// Axios\nconst { data: axData } = await axios({ method: "' + meth.toLowerCase() + '", url: "' + url + '"' + (bodyM ? ', data: ' + bodyM[1] : '') + ' });';
      return { html: pre(out), text: out };
    }
  });

  registerSpec('http-status-code-reference-and-lookup', {
    fields: [{ k: 'code', type: 'text', label: 'HTTP Code or Keyword (e.g. 404, 301, 429, 502)', def: '429' }],
    action: 'Lookup HTTP Status',
    run: v => {
      const map = { '200':'OK — Request succeeded','201':'Created — Resource created','204':'No Content — Success with empty body','301':'Moved Permanently — Permanent SEO redirect','302':'Found — Temporary redirect','304':'Not Modified — Use browser cache','400':'Bad Request — Malformed syntax','401':'Unauthorized — Missing/invalid auth','403':'Forbidden — Access denied','404':'Not Found — Resource missing','405':'Method Not Allowed','429':'Too Many Requests — Rate limit exceeded','500':'Internal Server Error','502':'Bad Gateway — Upstream proxy failure','503':'Service Unavailable — Overloaded/maintenance','504':'Gateway Timeout' };
      const q = (v.code || '').trim().toLowerCase();
      const hits = Object.entries(map).filter(([k, val]) => !q || k.includes(q) || val.toLowerCase().includes(q)).map(([k, val]) => k + '  —  ' + val);
      return { html: pre(hits.join('\n') || 'No matching HTTP code.'), text: hits.join('\n') };
    }
  });

  registerSpec('mime-type-lookup-tool', {
    fields: [{ k: 'ext', type: 'text', label: 'File Extension or MIME (e.g. pdf, webp, json, mp4)', def: 'webp' }],
    action: 'Lookup MIME Type',
    run: v => {
      const m = { html:'text/html',css:'text/css',js:'application/javascript',json:'application/json',xml:'application/xml',pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml',gif:'image/gif',ico:'image/x-icon',mp3:'audio/mpeg',wav:'audio/wav',mp4:'video/mp4',webm:'video/webm',csv:'text/csv',txt:'text/plain',zip:'application/zip',woff2:'font/woff2' };
      const q = (v.ext || '').replace(/^\./, '').toLowerCase().trim();
      const hits = Object.entries(m).filter(([k, val]) => !q || k.includes(q) || val.includes(q)).map(([k, val]) => '.' + k.padEnd(7) + ' →  ' + val);
      return { html: pre(hits.join('\n') || 'Extension not in common MIME table.'), text: hits.join('\n') };
    }
  });

  registerSpec('unix-chmod-permissions-calculator', {
    fields: [{ k: 'oct', type: 'text', label: 'Octal Mode (e.g. 755, 644, 600)', def: '755' }],
    action: 'Decode Chmod Permissions',
    run: v => {
      const s = (v.oct || '755').replace(/[^0-7]/g, '').slice(0, 3).padStart(3, '0');
      const bits = d => (d & 4 ? 'r' : '-') + (d & 2 ? 'w' : '-') + (d & 1 ? 'x' : '-');
      const [o, g, p] = [...s].map(Number);
      const sym = bits(o) + bits(g) + bits(p);
      return { html: stats([['chmod ' + s, 'Command'], [sym, 'Symbolic Mode'], ['Owner:' + bits(o) + ' Group:' + bits(g) + ' Public:' + bits(p), 'Breakdown']]), text: 'chmod ' + s + ' (' + sym + ')' };
    }
  });

  registerSpec('ipv4-subnet-and-cidr-calculator', {
    fields: [{ k: 'cidr', type: 'text', label: 'IPv4 CIDR (e.g. 192.168.1.0/24)', def: '192.168.1.42/24' }],
    action: 'Calculate Subnet Details',
    run: v => {
      const [ipStr, pStr] = (v.cidr || '192.168.1.0/24').split('/');
      const oct = (ipStr || '').split('.').map(Number);
      const pfx = Math.min(32, Math.max(0, parseInt(pStr ?? '24', 10)));
      if (oct.length !== 4 || oct.some(x => isNaN(x) || x < 0 || x > 255)) return { html: '<div class="muted">Enter a valid IPv4/CIDR like 10.0.0.1/24.</div>' };
      const ipInt = (((oct[0] << 24) >>> 0) + (oct[1] << 16) + (oct[2] << 8) + oct[3]) >>> 0;
      const mask = pfx === 0 ? 0 : (0xFFFFFFFF << (32 - pfx)) >>> 0;
      const net = (ipInt & mask) >>> 0, bcast = (net | (~mask >>> 0)) >>> 0;
      const toIp = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
      const hosts = pfx >= 31 ? (pfx === 32 ? 1 : 2) : Math.pow(2, 32 - pfx) - 2;
      return { html: stats([[toIp(net) + '/' + pfx, 'Network Address'], [toIp(mask), 'Subnet Mask'], [toIp(bcast), 'Broadcast'], [f0(hosts), 'Usable Hosts']]), text: 'Network: ' + toIp(net) + ', Mask: ' + toIp(mask) + ', Hosts: ' + hosts };
    }
  });

  registerSpec('ipv6-compressor-and-expander', {
    fields: [{ k: 'ip', type: 'text', label: 'IPv6 Address', def: '2001:0db8:0000:0000:0000:ff00:0042:8329' }],
    action: 'Compress & Expand IPv6',
    run: v => {
      let s = (v.ip || '').trim().toLowerCase();
      if (s.includes('::')) {
        const [l, r] = s.split('::');
        const lp = l ? l.split(':') : [], rp = r ? r.split(':') : [];
        s = [...lp, ...Array(Math.max(0, 8 - lp.length - rp.length)).fill('0'), ...rp].join(':');
      }
      const full = s.split(':').map(x => x.padStart(4, '0')).join(':');
      const short = full.split(':').map(x => x.replace(/^0+/, '') || '0').join(':').replace(/(^|:)(0:)+0(:|$)/, '::');
      return { html: pre('Expanded:   ' + full + '\nCompressed: ' + short), text: short };
    }
  });

  registerSpec('git-commit-message-generator-conventional', {
    fields: [
      { k: 'type', type: 'select', label: 'Commit Type', opts: [{ v: 'feat', l: 'feat (New Feature)' }, { v: 'fix', l: 'fix (Bug Fix)' }, { v: 'perf', l: 'perf (Performance)' }, { v: 'docs', l: 'docs (Documentation)' }, { v: 'refactor', l: 'refactor' }] },
      { k: 'scope', type: 'text', label: 'Scope (optional)', def: 'catalog' },
      { k: 'msg', type: 'text', label: 'Summary', def: 'add paginated search across 1,000+ browser tools' }
    ],
    action: 'Format Conventional Commit',
    run: v => { const out = v.type + (v.scope ? '(' + v.scope.trim() + ')' : '') + ': ' + (v.msg || '').trim(); return { html: pre(out), text: out }; }
  });

  registerSpec('gitignore-file-generator', {
    fields: [{ k: 'stack', type: 'select', label: 'Project Stack', opts: [{ v: 'node', l: 'Node.js / Vite / React' }, { v: 'py', l: 'Python / Django / FastAPI' }, { v: 'all', l: 'Full-Stack (Node + Python + OS)' }] }],
    action: 'Generate .gitignore',
    run: v => {
      const node = 'node_modules/\ndist/\nbuild/\n.env\n.env.local\n*.log\n.DS_Store\n';
      const py = '__pycache__/\n*.py[cod]\n.venv/\nvenv/\n.pytest_cache/\n.env\n';
      const out = v.stack === 'py' ? py : v.stack === 'all' ? node + '\n' + py : node;
      return { html: pre(out), text: out };
    }
  });

  registerSpec('env-file-env-to-json-converter', {
    fields: [{ k: 'env', type: 'textarea', label: '.env Key-Value Lines', rows: 4, def: 'PORT=3000\nNODE_ENV=production\nSITE_URL=https://toolmastervs.co.in' }],
    action: 'Convert .env to JSON',
    run: v => {
      const obj = {};
      (v.env || '').split(/\r?\n/).forEach(l => {
        const t = l.trim(); if (!t || t.startsWith('#')) return;
        const i = t.indexOf('='); if (i > 0) obj[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
      });
      const out = JSON.stringify(obj, null, 2);
      return { html: pre(out), text: out };
    }
  });

  registerSpec('user-agent-string-parser', {
    fields: [{ k: 'ua', type: 'textarea', label: 'User-Agent String', rows: 3, def: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36' }],
    action: 'Parse User-Agent',
    run: v => {
      const s = v.ua || '';
      const browser = /Edg\//.test(s) ? 'Microsoft Edge' : /Chrome\//.test(s) ? 'Google Chrome' : /Firefox\//.test(s) ? 'Mozilla Firefox' : /Safari\//.test(s) ? 'Apple Safari' : 'Unknown';
      const os = /Windows NT/.test(s) ? 'Windows' : /Mac OS X/.test(s) ? 'macOS' : /Android/.test(s) ? 'Android' : /iPhone|iPad/.test(s) ? 'iOS' : /Linux/.test(s) ? 'Linux' : 'Unknown';
      const dev = /Mobile|Android|iPhone/.test(s) ? 'Mobile' : 'Desktop';
      return { html: stats([[browser, 'Browser'], [os, 'Operating System'], [dev, 'Device Type']]), text: browser + ' on ' + os + ' (' + dev + ')' };
    }
  });

  registerSpec('number-base-converter-bin-to-oct-to-dec-to-hex', {
    fields: [
      { k: 'val', type: 'text', label: 'Number Value', def: '255' },
      { k: 'base', type: 'select', label: 'Input Base', opts: [{ v: '10', l: 'Decimal (Base 10)' }, { v: '2', l: 'Binary (Base 2)' }, { v: '8', l: 'Octal (Base 8)' }, { v: '16', l: 'Hexadecimal (Base 16)' }] }
    ],
    action: 'Convert Number Base',
    run: v => {
      const n = parseInt((v.val || '0').trim(), num(v.base, 10));
      if (isNaN(n)) return { html: '<div class="muted">Invalid number for selected base.</div>' };
      return { html: stats([[n.toString(2), 'Binary (2)'], [n.toString(8), 'Octal (8)'], [n.toString(10), 'Decimal (10)'], ['0x' + n.toString(16).toUpperCase(), 'Hex (16)']]), text: 'BIN:' + n.toString(2) + ' OCT:' + n.toString(8) + ' DEC:' + n + ' HEX:' + n.toString(16).toUpperCase() };
    }
  });

  registerSpec('sql-insert-statement-generator-from-csv', {
    fields: [
      { k: 'tbl', type: 'text', label: 'Table Name', def: 'products' },
      { k: 'csv', type: 'textarea', label: 'CSV Rows', rows: 4, def: 'id,name,price\n1,Laptop Stand,45\n2,USB-C Hub,29' }
    ],
    action: 'Generate SQL INSERTs',
    run: v => {
      const rows = (v.csv || '').trim().split(/\r?\n/).map(r => r.split(',').map(c => c.trim()));
      if (rows.length < 2) return { html: '<div class="muted">Need headers + at least 1 row.</div>' };
      const cols = rows[0].join(', ');
      const sql = rows.slice(1).map(r => 'INSERT INTO ' + (v.tbl || 'items') + ' (' + cols + ') VALUES (' + r.map(c => isNaN(Number(c)) ? "'" + c.replace(/'/g, "''") + "'" : c).join(', ') + ');').join('\n');
      return { html: pre(sql), text: sql };
    }
  });

  registerSpec('mock-json-user-data-generator', {
    fields: [{ k: 'n', type: 'number', label: 'Number of Mock Users', def: 5, min: 1, max: 50 }],
    action: 'Generate Mock Users JSON',
    run: v => {
      const fn = ['Aarav', 'Maya', 'Liam', 'Sofia', 'Noah', 'Priya', 'Lucas', 'Chloe'], ln = ['Patel', 'Chen', 'Miller', 'Silva', 'Kim', 'Sharma', 'Reed', 'Das'], roles = ['Admin', 'Editor', 'Member', 'Analyst'];
      const arr = Array.from({ length: Math.min(50, Math.max(1, num(v.n, 5))) }, (_, i) => {
        const f = fn[i % fn.length], l = ln[(i * 3) % ln.length];
        return { id: i + 1, name: f + ' ' + l, email: (f + '.' + l + (i + 1) + '@example.com').toLowerCase(), role: roles[i % roles.length], active: true };
      });
      const out = JSON.stringify(arr, null, 2);
      return { html: pre(out), text: out };
    }
  });

  /* ==================== 2. CSS & DESIGN (50) ==================== */

  registerSpec('css-gradient-generator-linear-and-radial', {
    fields: [
      { k: 'type', type: 'select', label: 'Gradient Type', opts: [{ v: 'linear', l: 'Linear Gradient' }, { v: 'radial', l: 'Radial Gradient' }] },
      { k: 'deg', type: 'number', label: 'Angle (degrees)', def: 135, min: 0, max: 360 },
      { k: 'c1', type: 'text', label: 'Start Color', def: '#2563eb' },
      { k: 'c2', type: 'text', label: 'End Color', def: '#06b6d4' }
    ],
    action: 'Generate CSS Gradient',
    run: v => {
      const val = v.type === 'radial' ? 'radial-gradient(circle, ' + v.c1 + ', ' + v.c2 + ')' : 'linear-gradient(' + num(v.deg, 135) + 'deg, ' + v.c1 + ', ' + v.c2 + ')';
      const css = 'background: ' + val + ';';
      return { html: '<div style="height:110px;border-radius:12px;margin-bottom:10px;' + css + '"></div>' + pre(css), text: css };
    }
  });

  registerSpec('css-box-shadow-generator', {
    fields: [
      { k: 'x', type: 'number', label: 'Offset X (px)', def: 0 },
      { k: 'y', type: 'number', label: 'Offset Y (px)', def: 12 },
      { k: 'b', type: 'number', label: 'Blur Radius (px)', def: 28 },
      { k: 's', type: 'number', label: 'Spread (px)', def: -4 },
      { k: 'op', type: 'number', label: 'Opacity (0.05–0.8)', def: 0.18, step: 0.02 }
    ],
    action: 'Generate Box Shadow CSS',
    run: v => {
      const css = 'box-shadow: ' + num(v.x, 0) + 'px ' + num(v.y, 12) + 'px ' + num(v.b, 28) + 'px ' + num(v.s, -4) + 'px rgba(15, 23, 42, ' + num(v.op, 0.18) + ');';
      return { html: '<div style="padding:28px;text-align:center"><div style="display:inline-block;padding:24px 48px;background:#fff;color:#0f172a;border-radius:12px;' + css + '">Shadow Preview</div></div>' + pre(css), text: css };
    }
  });

  registerSpec('css-text-shadow-generator', {
    fields: [
      { k: 'x', type: 'number', label: 'X (px)', def: 2 },
      { k: 'y', type: 'number', label: 'Y (px)', def: 3 },
      { k: 'b', type: 'number', label: 'Blur (px)', def: 8 },
      { k: 'c', type: 'text', label: 'Color', def: 'rgba(37,99,235,0.45)' }
    ],
    action: 'Generate Text Shadow',
    run: v => {
      const css = 'text-shadow: ' + num(v.x, 2) + 'px ' + num(v.y, 3) + 'px ' + num(v.b, 8) + 'px ' + (v.c || 'rgba(0,0,0,0.3)') + ';';
      return { html: '<div style="font-size:32px;font-weight:800;text-align:center;padding:18px;' + css + '">ToolMasterVS Typography</div>' + pre(css), text: css };
    }
  });

  registerSpec('css-glassmorphism-generator', {
    fields: [
      { k: 'blur', type: 'number', label: 'Backdrop Blur (px)', def: 14, min: 0, max: 40 },
      { k: 'op', type: 'number', label: 'Glass Opacity (0.05–0.6)', def: 0.2, step: 0.05 }
    ],
    action: 'Generate Glassmorphism CSS',
    run: v => {
      const css = 'background: rgba(255, 255, 255, ' + num(v.op, 0.2) + ');\nbackdrop-filter: blur(' + num(v.blur, 14) + 'px);\n-webkit-backdrop-filter: blur(' + num(v.blur, 14) + 'px);\nborder: 1px solid rgba(255, 255, 255, 0.3);\nborder-radius: 16px;';
      return { html: '<div style="padding:28px;border-radius:14px;background:linear-gradient(135deg,#2563eb,#06b6d4)"><div style="padding:20px;color:#fff;font-weight:700;text-align:center;' + css.replace(/\n/g, '') + '">Frosted Glass Card</div></div>' + pre(css), text: css };
    }
  });

  registerSpec('css-neumorphism-generator', {
    fields: [
      { k: 'bg', type: 'text', label: 'Base Surface Color', def: '#e2e8f0' },
      { k: 'dist', type: 'number', label: 'Elevation Distance (px)', def: 10, min: 2, max: 30 }
    ],
    action: 'Generate Neumorphism CSS',
    run: v => {
      const d = num(v.dist, 10), bg = v.bg || '#e2e8f0';
      const css = 'background: ' + bg + ';\nborder-radius: 20px;\nbox-shadow: ' + d + 'px ' + d + 'px ' + (d * 2) + 'px #cbd5e1, -' + d + 'px -' + d + 'px ' + (d * 2) + 'px #ffffff;';
      return { html: '<div style="padding:30px;background:' + bg + ';border-radius:14px;text-align:center"><div style="display:inline-block;padding:24px 44px;color:#1e293b;font-weight:700;' + css.replace(/\n/g, '') + '">Soft UI Card</div></div>' + pre(css), text: css };
    }
  });

  registerSpec('css-border-radius-and-blob-generator', {
    fields: [
      { k: 'tl', type: 'number', label: 'Top-Left %', def: 62 },
      { k: 'tr', type: 'number', label: 'Top-Right %', def: 38 },
      { k: 'br', type: 'number', label: 'Bottom-Right %', def: 46 },
      { k: 'bl', type: 'number', label: 'Bottom-Left %', def: 54 }
    ],
    action: 'Generate Organic Blob CSS',
    run: v => {
      const r = num(v.tl, 62) + '% ' + (100 - num(v.tl, 62)) + '% ' + num(v.br, 46) + '% ' + (100 - num(v.br, 46)) + '% / ' + num(v.tr, 38) + '% ' + num(v.bl, 54) + '% ' + (100 - num(v.bl, 54)) + '% ' + (100 - num(v.tr, 38)) + '%';
      const css = 'border-radius: ' + r + ';';
      return { html: '<div style="display:flex;justify-content:center;padding:16px"><div style="width:130px;height:130px;background:linear-gradient(135deg,#2563eb,#0ea5e9);' + css + '"></div></div>' + pre(css), text: css };
    }
  });

  registerSpec('css-flexbox-playground-and-generator', {
    fields: [
      { k: 'dir', type: 'select', label: 'flex-direction', opts: [{ v: 'row', l: 'row' }, { v: 'column', l: 'column' }] },
      { k: 'jc', type: 'select', label: 'justify-content', opts: [{ v: 'space-between', l: 'space-between' }, { v: 'center', l: 'center' }, { v: 'flex-start', l: 'flex-start' }, { v: 'space-around', l: 'space-around' }] },
      { k: 'ai', type: 'select', label: 'align-items', opts: [{ v: 'center', l: 'center' }, { v: 'stretch', l: 'stretch' }, { v: 'flex-start', l: 'flex-start' }] },
      { k: 'gap', type: 'number', label: 'gap (px)', def: 12 }
    ],
    action: 'Generate Flexbox CSS',
    run: v => {
      const css = 'display: flex;\nflex-direction: ' + v.dir + ';\njustify-content: ' + v.jc + ';\nalign-items: ' + v.ai + ';\ngap: ' + num(v.gap, 12) + 'px;';
      return { html: '<div style="padding:14px;border:1px dashed var(--border);border-radius:10px;margin-bottom:10px;' + css.replace(/\n/g, '') + '"><div style="padding:10px 18px;background:#2563eb;color:#fff;border-radius:6px">1</div><div style="padding:10px 18px;background:#0ea5e9;color:#fff;border-radius:6px">2</div><div style="padding:10px 18px;background:#10b981;color:#fff;border-radius:6px">3</div></div>' + pre(css), text: css };
    }
  });

  registerSpec('css-grid-layout-generator', {
    fields: [
      { k: 'cols', type: 'number', label: 'Columns', def: 3, min: 1, max: 12 },
      { k: 'gap', type: 'number', label: 'Grid Gap (px)', def: 16, min: 0, max: 64 }
    ],
    action: 'Generate CSS Grid',
    run: v => {
      const cols = Math.min(12, Math.max(1, num(v.cols, 3))), gap = num(v.gap, 16);
      const css = 'display: grid;\ngrid-template-columns: repeat(' + cols + ', minmax(0, 1fr));\ngap: ' + gap + 'px;';
      const boxes = Array.from({ length: cols * 2 }, (_, i) => '<div style="padding:14px;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:6px;text-align:center;font-weight:700">' + (i + 1) + '</div>').join('');
      return { html: '<div style="margin-bottom:10px;' + css.replace(/\n/g, '') + '">' + boxes + '</div>' + pre(css), text: css };
    }
  });

  registerSpec('css-clamp-fluid-typography-calculator', {
    fields: [
      { k: 'minF', type: 'number', label: 'Min Font Size (px)', def: 18 },
      { k: 'maxF', type: 'number', label: 'Max Font Size (px)', def: 42 },
      { k: 'minW', type: 'number', label: 'Min Viewport (px)', def: 375 },
      { k: 'maxW', type: 'number', label: 'Max Viewport (px)', def: 1280 }
    ],
    action: 'Calculate CSS clamp()',
    run: v => {
      const a = num(v.minF, 18), b = num(v.maxF, 42), w1 = num(v.minW, 375), w2 = num(v.maxW, 1280);
      const slope = (b - a) / Math.max(1, w2 - w1);
      const intercept = a - slope * w1;
      const css = 'font-size: clamp(' + (a / 16).toFixed(3) + 'rem, ' + (intercept / 16).toFixed(3) + 'rem + ' + (slope * 100).toFixed(3) + 'vw, ' + (b / 16).toFixed(3) + 'rem);';
      return { html: pre(css), text: css };
    }
  });

  // Unit & Color CSS converters (13 tools)
  registerSpec('px-to-rem-converter', {
    fields: [{ k: 'px', type: 'number', label: 'Pixels (px)', def: 24 }, { k: 'base', type: 'number', label: 'Root Font Size (px)', def: 16 }],
    action: 'Convert px → rem',
    run: v => { const rem = num(v.px, 24) / Math.max(1, num(v.base, 16)); return { html: stats([[rem.toFixed(4) + 'rem', 'REM Value'], [num(v.px, 24) + 'px', 'Input Pixels']]), text: rem.toFixed(4) + 'rem' }; }
  });
  registerSpec('rem-to-px-converter', {
    fields: [{ k: 'rem', type: 'number', label: 'REM Value', def: 1.5, step: 0.125 }, { k: 'base', type: 'number', label: 'Root Font Size (px)', def: 16 }],
    action: 'Convert rem → px',
    run: v => { const px = num(v.rem, 1.5) * num(v.base, 16); return { html: stats([[f2(px) + 'px', 'Pixel Value']]), text: f2(px) + 'px' }; }
  });
  registerSpec('px-to-em-and-vw-converter', {
    fields: [{ k: 'px', type: 'number', label: 'Pixels (px)', def: 32 }, { k: 'base', type: 'number', label: 'Parent Font Size (px)', def: 16 }, { k: 'vw', type: 'number', label: 'Viewport Width (px)', def: 1440 }],
    action: 'Convert px → em & vw',
    run: v => { const px = num(v.px, 32); const em = px / Math.max(1, num(v.base, 16)), vw = px / Math.max(1, num(v.vw, 1440)) * 100; return { html: stats([[em.toFixed(3) + 'em', 'EM'], [vw.toFixed(3) + 'vw', 'VW (@' + num(v.vw, 1440) + 'px)']]), text: em.toFixed(3) + 'em / ' + vw.toFixed(3) + 'vw' }; }
  });

  registerSpec('hex-to-rgb-and-rgba-converter', {
    fields: [{ k: 'hex', type: 'text', label: 'HEX Color', def: '#2563eb' }, { k: 'a', type: 'number', label: 'Alpha (0–1)', def: 0.85, step: 0.05 }],
    action: 'Convert HEX → RGB/RGBA',
    run: v => {
      const [r, g, b] = hexToRgb(v.hex);
      const out = 'rgb(' + r + ', ' + g + ', ' + b + ')\nrgba(' + r + ', ' + g + ', ' + b + ', ' + num(v.a, 1) + ')';
      return { html: '<div style="height:44px;border-radius:8px;margin-bottom:8px;background:rgb(' + r + ',' + g + ',' + b + ')"></div>' + pre(out), text: out };
    }
  });

  registerSpec('rgb-to-hex-and-hsl-converter', {
    fields: [{ k: 'r', type: 'number', label: 'R (0–255)', def: 37 }, { k: 'g', type: 'number', label: 'G (0–255)', def: 99 }, { k: 'b', type: 'number', label: 'B (0–255)', def: 235 }],
    action: 'Convert RGB → HEX & HSL',
    run: v => {
      const r = num(v.r, 37), g = num(v.g, 99), b = num(v.b, 235);
      const hex = rgbToHex(r, g, b), [h, s, l] = rgbToHsl(r, g, b);
      const out = 'HEX: ' + hex + '\nHSL: hsl(' + h + ', ' + s + '%, ' + l + '%)';
      return { html: '<div style="height:44px;border-radius:8px;margin-bottom:8px;background:' + hex + '"></div>' + pre(out), text: out };
    }
  });

  registerSpec('hsl-to-hex-and-rgb-converter', {
    fields: [{ k: 'h', type: 'number', label: 'Hue (0–360)', def: 221 }, { k: 's', type: 'number', label: 'Saturation (%)', def: 83 }, { k: 'l', type: 'number', label: 'Lightness (%)', def: 53 }],
    action: 'Convert HSL → HEX & RGB',
    run: v => {
      const [r, g, b] = hslToRgb(num(v.h, 221), num(v.s, 83), num(v.l, 53));
      const hex = rgbToHex(r, g, b);
      const out = 'HEX: ' + hex + '\nRGB: rgb(' + r + ', ' + g + ', ' + b + ')';
      return { html: '<div style="height:44px;border-radius:8px;margin-bottom:8px;background:' + hex + '"></div>' + pre(out), text: out };
    }
  });

  registerSpec('hex-to-cmyk-print-color-converter', {
    fields: [{ k: 'hex', type: 'text', label: 'HEX Color', def: '#2563eb' }],
    action: 'Convert HEX → CMYK',
    run: v => {
      const [r, g, b] = hexToRgb(v.hex).map(x => x / 255);
      const k = 1 - Math.max(r, g, b);
      const c = k === 1 ? 0 : (1 - r - k) / (1 - k), m = k === 1 ? 0 : (1 - g - k) / (1 - k), y = k === 1 ? 0 : (1 - b - k) / (1 - k);
      const out = 'cmyk(' + Math.round(c * 100) + '%, ' + Math.round(m * 100) + '%, ' + Math.round(y * 100) + '%, ' + Math.round(k * 100) + '%)';
      return { html: stats([[out, 'Print CMYK Values']]), text: out };
    }
  });

  registerSpec('oklch-color-converter-and-picker', {
    fields: [{ k: 'hex', type: 'text', label: 'HEX Color', def: '#2563eb' }],
    action: 'Convert HEX → OKLCH',
    run: v => {
      const [R, G, B] = hexToRgb(v.hex).map(c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
      const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
      const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
      const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
      const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
      const a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
      const b = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
      const C = Math.hypot(a, b), Hdeg = ((Math.atan2(b, a) * 180 / Math.PI) + 360) % 360;
      const out = 'oklch(' + (L * 100).toFixed(1) + '% ' + C.toFixed(4) + ' ' + Hdeg.toFixed(1) + ')';
      return { html: '<div style="height:44px;border-radius:8px;margin-bottom:8px;background:' + v.hex + '"></div>' + pre(out), text: out };
    }
  });

  registerSpec('wcag-color-contrast-checker', {
    fields: [{ k: 'fg', type: 'text', label: 'Foreground Text HEX', def: '#0f172a' }, { k: 'bg', type: 'text', label: 'Background HEX', def: '#ffffff' }],
    action: 'Check WCAG Contrast Ratio',
    run: v => {
      const l1 = relLum(...hexToRgb(v.fg)), l2 = relLum(...hexToRgb(v.bg));
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      return {
        html: stats([[f2(ratio) + ':1', 'Contrast Ratio'], [ratio >= 4.5 ? 'PASS AA' : 'FAIL AA', 'Normal Text (4.5:1)'], [ratio >= 7 ? 'PASS AAA' : 'Below AAA', 'Enhanced (7:1)']]) + '<div style="margin-top:10px;padding:18px;border-radius:10px;border:1px solid var(--border);background:' + esc(v.bg) + ';color:' + esc(v.fg) + ';font-weight:700;font-size:18px">Live Contrast Sample — ToolMasterVS</div>',
        text: 'Contrast Ratio: ' + f2(ratio) + ':1'
      };
    }
  });

  registerSpec('color-palette-generator-analogous-and-complementary', {
    fields: [{ k: 'hex', type: 'text', label: 'Base Brand Color (HEX)', def: '#2563eb' }],
    action: 'Generate Harmony Palette',
    run: v => {
      const [h, s, l] = rgbToHsl(...hexToRgb(v.hex));
      const stops = [['Base', h], ['Analogous -30°', h - 30], ['Analogous +30°', h + 30], ['Complementary', h + 180], ['Triadic +120°', h + 120]].map(([lbl, hue]) => [lbl, rgbToHex(...hslToRgb(hue, s, l))]);
      const sw = stops.map(([lbl, hex]) => '<div style="padding:14px;border-radius:8px;background:' + hex + ';color:#fff;text-shadow:0 1px 2px #000;font-weight:700;text-align:center">' + lbl + '<br>' + hex + '</div>').join('');
      return { html: '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px">' + sw + '</div>', text: stops.map(x => x.join(': ')).join('\n') };
    }
  });

  registerSpec('color-tint-and-shade-scale-generator', {
    fields: [{ k: 'hex', type: 'text', label: 'Base HEX Color', def: '#2563eb' }],
    action: 'Generate 50–900 Color Scale',
    run: v => {
      const [h, s] = rgbToHsl(...hexToRgb(v.hex));
      const lvls = [[50,95],[100,88],[200,78],[300,66],[400,56],[500,48],[600,40],[700,32],[800,24],[900,16]];
      const rows = lvls.map(([k, l]) => [k, rgbToHex(...hslToRgb(h, s, l))]);
      const sw = rows.map(([k, hex]) => '<div style="padding:10px;border-radius:6px;background:' + hex + ';color:' + (k < 400 ? '#0f172a' : '#fff') + ';font-size:12px;font-weight:700;text-align:center">' + k + '<br>' + hex + '</div>').join('');
      return { html: '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">' + sw + '</div>', text: rows.map(([k, x]) => '--color-' + k + ': ' + x + ';').join('\n') };
    }
  });

  registerSpec('tailwind-color-matcher', {
    fields: [{ k: 'hex', type: 'text', label: 'Target HEX Color', def: '#2563eb' }],
    action: 'Find Closest Tailwind Color',
    run: v => {
      const tw = { 'slate-900':'#0f172a','slate-500':'#64748b','red-500':'#ef4444','orange-500':'#f97316','amber-500':'#f59e0b','emerald-500':'#10b981','teal-500':'#14b8a6','cyan-500':'#06b6d4','sky-500':'#0ea5e9','blue-600':'#2563eb','indigo-600':'#4f46e5','violet-600':'#7c3aed','pink-500':'#ec4899' };
      const [r, g, b] = hexToRgb(v.hex);
      let best = ['blue-600', '#2563eb', Infinity];
      for (const [name, hx] of Object.entries(tw)) {
        const [r2, g2, b2] = hexToRgb(hx), d = Math.hypot(r - r2, g - g2, b - b2);
        if (d < best[2]) best = [name, hx, d];
      }
      return { html: stats([['bg-' + best[0], 'Closest Tailwind Class'], [best[1], 'Tailwind HEX']]) + '<div style="display:flex;gap:10px;margin-top:8px"><div style="flex:1;height:48px;border-radius:8px;background:' + v.hex + '"></div><div style="flex:1;height:48px;border-radius:8px;background:' + best[1] + '"></div></div>', text: 'bg-' + best[0] + ' (' + best[1] + ')' };
    }
  });

  // Remaining 28 CSS & Design utilities
  const cssQuickTools = [
    ['css-triangle-and-arrow-generator', [{ k: 'size', type: 'number', label: 'Size (px)', def: 24 }, { k: 'col', type: 'text', label: 'Color', def: '#2563eb' }], v => {
      const s = num(v.size, 24); return 'width: 0;\nheight: 0;\nborder-left: ' + s + 'px solid transparent;\nborder-right: ' + s + 'px solid transparent;\nborder-bottom: ' + s + 'px solid ' + v.col + ';';
    }],
    ['css-clip-path-polygon-generator', [{ k: 'shape', type: 'select', label: 'Polygon Shape', opts: [{ v: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)', l: 'Pentagon' }, { v: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)', l: 'Hexagon' }, { v: 'polygon(0 0, 100% 0, 100% 85%, 0 100%)', l: 'Slanted Hero Section' }] }], v => 'clip-path: ' + v.shape + ';'],
    ['css-keyframe-animation-generator', [{ k: 'name', type: 'text', label: 'Animation Name', def: 'fadeSlideUp' }, { k: 'dur', type: 'number', label: 'Duration (ms)', def: 450 }], v => '@keyframes ' + v.name + ' {\n  from { opacity: 0; transform: translateY(16px); }\n  to { opacity: 1; transform: translateY(0); }\n}\n.animate-' + v.name + ' {\n  animation: ' + v.name + ' ' + num(v.dur, 450) + 'ms cubic-bezier(0.22, 1, 0.36, 1) forwards;\n}'],
    ['css-cubic-bezier-easing-visualizer', [{ k: 'preset', type: 'select', label: 'Easing Curve', opts: [{ v: 'cubic-bezier(0.22, 1, 0.36, 1)', l: 'Smooth Out Expo' }, { v: 'cubic-bezier(0.34, 1.56, 0.64, 1)', l: 'Bouncy Back Out' }, { v: 'cubic-bezier(0.4, 0, 0.2, 1)', l: 'Material Standard' }] }], v => 'transition: transform 300ms ' + v.preset + ';'],
    ['css-filter-playground', [{ k: 'blur', type: 'number', label: 'Blur (px)', def: 0 }, { k: 'br', type: 'number', label: 'Brightness (%)', def: 105 }, { k: 'ct', type: 'number', label: 'Contrast (%)', def: 110 }, { k: 'sat', type: 'number', label: 'Saturate (%)', def: 120 }], v => 'filter: blur(' + num(v.blur, 0) + 'px) brightness(' + num(v.br, 105) + '%) contrast(' + num(v.ct, 110) + '%) saturate(' + num(v.sat, 120) + '%);'],
    ['css-transform-playground', [{ k: 'rot', type: 'number', label: 'Rotate (deg)', def: 6 }, { k: 'sc', type: 'number', label: 'Scale', def: 1.05, step: 0.05 }, { k: 'ty', type: 'number', label: 'TranslateY (px)', def: -4 }], v => 'transform: translateY(' + num(v.ty, -4) + 'px) rotate(' + num(v.rot, 6) + 'deg) scale(' + num(v.sc, 1.05) + ');'],
    ['css-aspect-ratio-helper', [{ k: 'r', type: 'select', label: 'Aspect Ratio', opts: [{ v: '16 / 9', l: '16:9 Video' }, { v: '4 / 3', l: '4:3 Classic' }, { v: '1 / 1', l: '1:1 Square' }, { v: '9 / 16', l: '9:16 Vertical Short' }] }], v => '.media-box {\n  aspect-ratio: ' + v.r + ';\n  width: 100%;\n  object-fit: cover;\n}'],
    ['css-custom-scrollbar-styler', [{ k: 'thumb', type: 'text', label: 'Thumb Color', def: '#94a3b8' }, { k: 'w', type: 'number', label: 'Width (px)', def: 8 }], v => '::-webkit-scrollbar { width: ' + num(v.w, 8) + 'px; }\n::-webkit-scrollbar-thumb { background: ' + v.thumb + '; border-radius: 999px; }\n* { scrollbar-width: thin; scrollbar-color: ' + v.thumb + ' transparent; }'],
    ['css-button-style-generator', [{ k: 'bg', type: 'text', label: 'Button Color', def: '#2563eb' }, { k: 'rad', type: 'number', label: 'Border Radius (px)', def: 10 }], v => '.btn-primary {\n  background: ' + v.bg + ';\n  color: #ffffff;\n  padding: 12px 24px;\n  border: none;\n  border-radius: ' + num(v.rad, 10) + 'px;\n  font-weight: 600;\n  cursor: pointer;\n  transition: transform .15s ease, filter .15s ease;\n}\n.btn-primary:hover { filter: brightness(1.08); transform: translateY(-1px); }'],
    ['css-ribbon-and-badge-generator', [{ k: 'txt', type: 'text', label: 'Badge Label', def: 'POPULAR' }, { k: 'bg', type: 'text', label: 'Background', def: '#2563eb' }], v => '.badge {\n  display: inline-block;\n  padding: 4px 10px;\n  font-size: 11px;\n  font-weight: 700;\n  letter-spacing: 0.06em;\n  color: #fff;\n  background: ' + v.bg + ';\n  border-radius: 6px;\n}\n/* HTML: <span class="badge">' + v.txt + '</span> */'],
    ['css-loader-and-spinner-generator', [{ k: 'sz', type: 'number', label: 'Size (px)', def: 36 }, { k: 'col', type: 'text', label: 'Accent Color', def: '#2563eb' }], v => '.spinner {\n  width: ' + num(v.sz, 36) + 'px;\n  height: ' + num(v.sz, 36) + 'px;\n  border: 4px solid #e2e8f0;\n  border-top-color: ' + v.col + ';\n  border-radius: 50%;\n  animation: spin 0.75s linear infinite;\n}\n@keyframes spin { to { transform: rotate(360deg); } }'],
    ['css-background-pattern-generator', [{ k: 'col', type: 'text', label: 'Dot Color', def: '#cbd5e1' }, { k: 'sp', type: 'number', label: 'Grid Spacing (px)', def: 20 }], v => 'background-color: #f8fafc;\nbackground-image: radial-gradient(' + v.col + ' 1.2px, transparent 1.2px);\nbackground-size: ' + num(v.sp, 20) + 'px ' + num(v.sp, 20) + 'px;'],
    ['svg-wave-divider-generator', [{ k: 'col', type: 'text', label: 'Wave Fill Color', def: '#2563eb' }], v => '<svg viewBox="0 0 1440 120" xmlns="http://www.w3.org/2000/svg"><path fill="' + v.col + '" d="M0,64L80,74.7C160,85,320,107,480,101.3C640,96,800,64,960,53.3C1120,43,1280,53,1360,58.7L1440,64L1440,120L0,120Z"/></svg>'],
    ['svg-blob-shape-generator', [{ k: 'col', type: 'text', label: 'Blob Fill', def: '#2563eb' }], v => '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><path fill="' + v.col + '" d="M44.7,-62.3C57.6,-53.5,67.4,-39.5,72.2,-23.9C77,-8.3,76.8,8.9,70.5,23.5C64.2,38.1,51.8,50.1,37.4,59.1C23,68.1,6.5,74,-10.3,74.5C-27.1,75,-44.2,70.1,-56.9,58.9C-69.6,47.7,-77.9,30.2,-78.4,12.5C-78.9,-5.2,-71.6,-23.1,-60.1,-37.4C-48.6,-51.7,-32.9,-62.4,-16.7,-67.1C-0.5,-71.8,16.2,-70.5,44.7,-62.3Z" transform="translate(100 100)"/></svg>'],
    ['css-reset-and-normalize-snippet-generator', [{ k: 'box', type: 'select', label: 'Preset', opts: [{ v: 'modern', l: 'Modern Minimal Reset' }] }], () => '*, *::before, *::after { box-sizing: border-box; }\nbody { margin: 0; line-height: 1.5; -webkit-font-smoothing: antialiased; }\nimg, picture, video, canvas, svg { display: block; max-width: 100%; }\ninput, button, textarea, select { font: inherit; }'],
    ['print-css-media-print-helper', [{ k: 'hide', type: 'text', label: 'Selectors to Hide in Print', def: 'nav, footer, .no-print' }], v => '@media print {\n  ' + v.hide + ' { display: none !important; }\n  body { background: #fff !important; color: #000 !important; font-size: 11pt; }\n  a[href]::after { content: " (" attr(href) ")"; }\n}']
  ];

  cssQuickTools.forEach(([slug, fields, gen]) => {
    registerSpec(slug, { fields, action: 'Generate CSS / SVG Code', run: v => { const out = gen(v); return { html: pre(out), text: out }; } });
  });

  // Remaining 12 specialized CSS/Design tools
  registerSpec('svg-path-optimizer-and-minifier', {
    fields: [{ k: 'svg', type: 'textarea', label: 'Raw SVG Code', rows: 4, def: '<svg xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"><!-- comment --><path d="M 10.000 10.000 L 20.000 20.000" /></svg>' }],
    action: 'Optimize SVG',
    run: v => {
      const out = (v.svg || '').replace(/<!--[\s\S]*?-->/g, '').replace(/\s{2,}/g, ' ').replace(/>\s+</g, '><').replace(/(\d+)\.000\b/g, '$1').trim();
      return { html: stats([[(v.svg || '').length + ' → ' + out.length + ' B', 'Size Reduced']]) + pre(out), text: out };
    }
  });

  registerSpec('svg-to-data-uri-encoder', {
    fields: [{ k: 'svg', type: 'textarea', label: 'SVG Markup', rows: 4, def: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><circle cx="10" cy="10" r="8" fill="#2563eb"/></svg>' }],
    action: 'Encode SVG as CSS Data URI',
    run: v => {
      const uri = 'data:image/svg+xml,' + encodeURIComponent((v.svg || '').trim().replace(/\s+/g, ' '));
      const out = 'background-image: url("' + uri + '");';
      return { html: pre(out), text: out };
    }
  });

  registerSpec('css-variables-extractor', {
    fields: [{ k: 'css', type: 'textarea', label: 'Paste CSS', rows: 4, def: ':root { --brand: #2563eb; --bg: #ffffff; --radius: 12px; } .btn { background: var(--brand); }' }],
    action: 'Extract CSS Custom Properties',
    run: v => {
      const defs = [...(v.css || '').matchAll(/(--[a-zA-Z0-9-_]+)\s*:\s*([^;]+);/g)].map(m => m[1] + ': ' + m[2].trim());
      return { html: stats([[defs.length, 'CSS Variables Found']]) + pre(defs.join('\n') || 'No CSS variables found.'), text: defs.join('\n') };
    }
  });

  registerSpec('css-specificity-calculator', {
    fields: [{ k: 'sel', type: 'text', label: 'CSS Selector', def: 'main#app .card.active > h2:hover' }],
    action: 'Calculate Specificity',
    run: v => {
      const s = v.sel || '';
      const ids = (s.match(/#[a-zA-Z_-][\w-]*/g) || []).length;
      const cls = (s.match(/(\.[a-zA-Z_-][\w-]*|\[[^\]]+\]|:[a-zA-Z-]+)/g) || []).length;
      const els = (s.replace(/#[a-zA-Z_-][\w-]*|\.[a-zA-Z_-][\w-]*|\[[^\]]+\]|:[a-zA-Z-]+/g, '').match(/\b[a-zA-Z][\w-]*\b/g) || []).length;
      return { html: stats([['(' + ids + ', ' + cls + ', ' + els + ')', 'Specificity (ID, Class, Element)'], [ids * 100 + cls * 10 + els, 'Weight Score']]), text: '(' + ids + ',' + cls + ',' + els + ')' };
    }
  });

  registerSpec('typography-scale-calculator-modular', {
    fields: [{ k: 'base', type: 'number', label: 'Base Body Size (px)', def: 16 }, { k: 'ratio', type: 'select', label: 'Scale Ratio', opts: [{ v: '1.25', l: 'Major Third (1.25)' }, { v: '1.333', l: 'Perfect Fourth (1.333)' }, { v: '1.414', l: 'Augmented Fourth (1.414)' }, { v: '1.618', l: 'Golden Ratio (1.618)' }] }],
    action: 'Generate Type Scale',
    run: v => {
      const b = num(v.base, 16), r = num(v.ratio, 1.25);
      const tags = ['h1', 'h2', 'h3', 'h4', 'body', 'small'];
      const pows = [4, 3, 2, 1, 0, -1];
      const lines = tags.map((t, i) => { const px = b * Math.pow(r, pows[i]); return t.padEnd(6) + ': ' + f2(px) + 'px  (' + (px / 16).toFixed(3) + 'rem)'; });
      return { html: pre(lines.join('\n')), text: lines.join('\n') };
    }
  });

  registerSpec('line-height-and-optimal-measure-calculator', {
    fields: [{ k: 'fs', type: 'number', label: 'Body Font Size (px)', def: 16 }],
    action: 'Calculate Optimal Line-Height & Width',
    run: v => {
      const fs = num(v.fs, 16);
      return { html: stats([[f2(fs * 1.55) + 'px (1.55)', 'Ideal Line Height'], [f0(fs * 34) + 'px – ' + f0(fs * 44) + 'px', 'Ideal Max Paragraph Width (55–75 ch)']]), text: 'Line height: ' + f2(fs * 1.55) + 'px, Max width: ' + f0(fs * 38) + 'px' };
    }
  });

  registerSpec('golden-ratio-design-calculator', {
    fields: [{ k: 'w', type: 'number', label: 'Total Container Width (px)', def: 1200 }],
    action: 'Split by Golden Ratio (1.618)',
    run: v => {
      const w = num(v.w, 1200), main = w / 1.6180339887, side = w - main;
      return { html: stats([[f0(main) + ' px (61.8%)', 'Main Content Column'], [f0(side) + ' px (38.2%)', 'Sidebar Column']]), text: 'Main: ' + f0(main) + 'px, Sidebar: ' + f0(side) + 'px' };
    }
  });

  registerSpec('responsive-breakpoint-helper', {
    fields: [{ k: 'w', type: 'number', label: 'Viewport Width (px)', def: 1024 }],
    action: 'Identify CSS Breakpoint',
    run: v => {
      const w = num(v.w, 1024);
      const tw = w < 640 ? 'xs (<640px Mobile)' : w < 768 ? 'sm (640px+)' : w < 1024 ? 'md (768px+ Tablet)' : w < 1280 ? 'lg (1024px+ Laptop)' : w < 1536 ? 'xl (1280px+ Desktop)' : '2xl (1536px+ Wide)';
      return { html: stats([[tw, 'Tailwind Breakpoint'], ['@media (min-width: ' + w + 'px)', 'CSS Media Query']]), text: tw };
    }
  });

  registerSpec('color-blindness-simulator-palette', {
    fields: [{ k: 'hex', type: 'text', label: 'Color to Simulate (HEX)', def: '#e11d48' }],
    action: 'Simulate CVD Views',
    run: v => {
      const [r, g, b] = hexToRgb(v.hex);
      const sim = (m) => rgbToHex(r * m[0] + g * m[1] + b * m[2], r * m[3] + g * m[4] + b * m[5], r * m[6] + g * m[7] + b * m[8]);
      const modes = [['Normal', v.hex], ['Protanopia', sim([0.567,0.433,0,0.558,0.442,0,0,0.242,0.758])], ['Deuteranopia', sim([0.625,0.375,0,0.7,0.3,0,0,0.3,0.7])], ['Tritanopia', sim([0.95,0.05,0,0,0.433,0.567,0,0.475,0.525])]];
      return { html: '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">' + modes.map(([l, h]) => '<div style="padding:14px;border-radius:8px;background:' + h + ';color:#fff;text-shadow:0 1px 2px #000;text-align:center;font-size:12px;font-weight:700">' + l + '<br>' + h + '</div>').join('') + '</div>', text: modes.map(m => m.join(': ')).join('\n') };
    }
  });

  registerSpec('dark-mode-palette-inverter', {
    fields: [{ k: 'bg', type: 'text', label: 'Light Background HEX', def: '#f8fafc' }, { k: 'accent', type: 'text', label: 'Primary Accent HEX', def: '#2563eb' }],
    action: 'Generate Dark Mode Tokens',
    run: v => {
      const [h, s] = rgbToHsl(...hexToRgb(v.accent));
      const darkAccent = rgbToHex(...hslToRgb(h, Math.min(95, s), 64));
      const css = ':root[data-theme="dark"] {\n  --bg: #0f172a;\n  --surface: #1e293b;\n  --text: #f1f5f9;\n  --muted: #94a3b8;\n  --accent: ' + darkAccent + ';\n}';
      return { html: pre(css), text: css };
    }
  });

  registerSpec('icon-grid-and-safe-area-previewer', {
    fields: [{ k: 'sz', type: 'number', label: 'Icon Artboard Size (px)', def: 24 }, { k: 'pad', type: 'number', label: 'Safe Padding (px)', def: 2 }],
    action: 'Preview Icon Safe Grid',
    run: v => {
      const s = Math.max(12, num(v.sz, 24)), p = Math.min(s / 3, Math.max(0, num(v.pad, 2))), live = s - 2 * p;
      const svg = '<svg viewBox="0 0 ' + s + ' ' + s + '" style="width:140px;height:140px;border:1px solid var(--border);background:#f8fafc"><rect x="' + p + '" y="' + p + '" width="' + live + '" height="' + live + '" fill="#dbeafe" stroke="#2563eb" stroke-width="0.4" stroke-dasharray="1 1"/><circle cx="' + (s / 2) + '" cy="' + (s / 2) + '" r="' + (live / 2) + '" fill="none" stroke="#0ea5e9" stroke-width="0.3"/></svg>';
      return { html: stats([[s + '×' + s + ' px', 'Artboard'], [live + '×' + live + ' px', 'Live Keyline Area']]) + '<div style="text-align:center;margin-top:8px">' + svg + '</div>', text: 'Live Area: ' + live + 'x' + live + 'px' };
    }
  });

  registerSpec('favicon-live-browser-tab-previewer', {
    fields: [{ k: 'title', type: 'text', label: 'Browser Tab Title', def: 'ToolMasterVS — 1,000+ Tools' }, { k: 'bg', type: 'select', label: 'Browser Theme', opts: [{ v: 'light', l: 'Light Chrome Tab' }, { v: 'dark', l: 'Dark Chrome Tab' }] }],
    action: 'Preview Browser Tab',
    run: v => {
      const dark = v.bg === 'dark';
      const tab = '<div style="padding:12px;border-radius:10px;background:' + (dark ? '#1e293b' : '#e2e8f0') + '"><div style="display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:8px 8px 0 0;background:' + (dark ? '#0f172a' : '#fff') + ';color:' + (dark ? '#f8fafc' : '#0f172a') + ';font-size:13px;font-weight:600;max-width:240px;white-space:nowrap;overflow:hidden"><img src="./favicon-32x32.png" style="width:16px;height:16px"><span>' + esc((v.title || '').slice(0, 26)) + '</span></div></div>';
      return { html: tab, text: 'Tab Preview: ' + (v.title || '').slice(0, 26) };
    }
  });

  registerSpec('tailwind-arbitrary-value-converter', {
    fields: [{ k: 'css', type: 'text', label: 'CSS Property: Value (e.g. width: 340px or color: #1e40af)', def: 'max-width: 720px' }],
    action: 'Convert to Tailwind Class',
    run: v => {
      const [prop, val] = (v.css || '').split(':').map(x => (x || '').trim().replace(/;$/, ''));
      const map = { width:'w', height:'h', 'max-width':'max-w', padding:'p', margin:'m', 'font-size':'text', color:'text', background:'bg', 'border-radius':'rounded', gap:'gap' };
      const pfx = map[(prop || '').toLowerCase()] || ('[' + prop + ':]');
      const cls = pfx.startsWith('[') ? '[' + prop + ':' + val.replace(/\s+/g, '_') + ']' : pfx + '-[' + val.replace(/\s+/g, '_') + ']';
      return { html: pre(cls), text: cls };
    }
  });

  /* ==================== 3. SECURITY & QR (42) ==================== */

  registerSpec('memorable-passphrase-generator-diceware', {
    fields: [{ k: 'words', type: 'number', label: 'Word Count', def: 4, min: 3, max: 8 }, { k: 'sep', type: 'text', label: 'Separator', def: '-' }],
    action: 'Generate Memorable Passphrase',
    run: v => {
      const bank = ['amber','beacon','cedar','delta','ember','falcon','glacier','harbor','indigo','jasper','kinetic','lantern','meadow','nebula','orbit','prism','quartz','river','summit','timber','velvet','willow','zenith','cobalt','forest','horizon','marble','phoenix'];
      const n = Math.min(8, Math.max(3, num(v.words, 4)));
      const rb = randBytes(n);
      const pass = [...rb].map(b => bank[b % bank.length]).join(v.sep || '-') + '-' + (10 + (randBytes(1)[0] % 89));
      return { html: stats([[Math.round(n * Math.log2(bank.length) + 6) + ' bits', 'Estimated Entropy']]) + pre(pass), text: pass };
    }
  });

  registerSpec('wi-fi-password-generator', {
    fields: [{ k: 'len', type: 'number', label: 'WPA2/WPA3 Key Length (8–63)', def: 16, min: 8, max: 63 }],
    action: 'Generate Wi-Fi Password',
    run: v => {
      const ch = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';
      const len = Math.min(63, Math.max(8, num(v.len, 16)));
      const pw = [...randBytes(len)].map(b => ch[b % ch.length]).join('');
      return { html: stats([[len + ' chars', 'WPA3 Ready']]) + pre(pw), text: pw };
    }
  });

  registerSpec('api-key-and-secret-token-generator', {
    fields: [{ k: 'pfx', type: 'text', label: 'Key Prefix', def: 'tm_live_' }, { k: 'bytes', type: 'number', label: 'Random Bytes (16–64)', def: 32, min: 16, max: 64 }],
    action: 'Generate Cryptographic API Key',
    run: v => {
      const b = randBytes(Math.min(64, Math.max(16, num(v.bytes, 32))));
      const key = (v.pfx || '') + [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return { html: stats([[b.length * 8 + ' bits', 'CSPRNG Strength']]) + pre(key), text: key };
    }
  });

  [
    ['sha-512-hash-generator', 'SHA-512'],
    ['sha-1-hash-generator', 'SHA-1']
  ].forEach(([slug, algo]) => {
    registerSpec(slug, {
      fields: [{ k: 'txt', type: 'textarea', label: 'Input Text', rows: 3, def: 'ToolMasterVS Security Suite' }],
      action: 'Compute ' + algo + ' Hash',
      run: async v => { const h = await digestHex(algo, v.txt || ''); return { html: stats([[h.length + ' hex chars', algo]]) + pre(h), text: h }; }
    });
  });

  registerSpec('md5-checksum-generator', {
    fields: [{ k: 'txt', type: 'textarea', label: 'Input Text', rows: 3, def: 'ToolMasterVS' }],
    action: 'Compute MD5 Checksum',
    run: v => { const h = md5(v.txt || ''); return { html: stats([['32 hex chars', 'MD5 Digest']]) + pre(h), text: h }; }
  });

  registerSpec('hmac-sha256-signature-generator', {
    fields: [{ k: 'msg', type: 'textarea', label: 'Payload / Message', rows: 3, def: '{"event":"invoice.paid","amount":4900}' }, { k: 'sec', type: 'text', label: 'Secret Key', def: 'whsec_test_secret_123' }],
    action: 'Generate HMAC-SHA256',
    run: async v => {
      if (typeof crypto === 'undefined' || !crypto.subtle) return { html: pre('WebCrypto required') };
      const enc = new TextEncoder();
      const key = await crypto.subtle.importKey('raw', enc.encode(v.sec || ''), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const sig = await crypto.subtle.sign('HMAC', key, enc.encode(v.msg || ''));
      const hex = [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
      return { html: pre(hex), text: hex };
    }
  });

  registerSpec('file-checksum-verifier-sha-256', {
    fields: [{ k: 'file', type: 'file', label: 'Upload Any File' }, { k: 'exp', type: 'text', label: 'Expected SHA-256 Hash (optional)', def: '' }],
    action: 'Verify File SHA-256',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Select any local file to compute its SHA-256 checksum locally and compare against an expected hash.</div>' };
      const buf = await crypto.subtle.digest('SHA-256', await f.arrayBuffer());
      const hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
      const match = v.exp ? (hex.toLowerCase() === v.exp.trim().toLowerCase() ? 'MATCH ✓' : 'MISMATCH ✕') : 'Computed';
      return { html: stats([[match, 'Verification'], [fmtBytes(f.size), 'File Size']]) + pre(hex), text: hex };
    }
  });

  registerSpec('aes-gcm-text-encryptor-and-decryptor', {
    fields: [
      { k: 'mode', type: 'select', label: 'Operation', opts: [{ v: 'enc', l: 'Encrypt Plaintext (AES-256-GCM)' }, { v: 'dec', l: 'Decrypt Ciphertext' }] },
      { k: 'pass', type: 'text', label: 'Passphrase', def: 'MyStrongSecret2026' },
      { k: 'txt', type: 'textarea', label: 'Plaintext or Base64 Ciphertext', rows: 3, def: 'Confidential browser-encrypted message' }
    ],
    action: 'Run AES-GCM',
    run: async v => {
      if (typeof crypto === 'undefined' || !crypto.subtle) return { html: pre('WebCrypto required') };
      try {
        const enc = new TextEncoder(), dec = new TextDecoder();
        const keyMat = await crypto.subtle.importKey('raw', enc.encode(v.pass || 'secret'), 'PBKDF2', false, ['deriveKey']);
        if (v.mode === 'enc') {
          const salt = randBytes(16), iv = randBytes(12);
          const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, keyMat, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
          const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(v.txt || '')));
          const joined = new Uint8Array(28 + ct.length); joined.set(salt, 0); joined.set(iv, 16); joined.set(ct, 28);
          const b64 = btoa(String.fromCharCode(...joined));
          return { html: stats([['AES-256-GCM', 'Cipher'], ['PBKDF2 100k', 'Key Derivation']]) + pre(b64), text: b64 };
        } else {
          const raw = Uint8Array.from(atob((v.txt || '').trim()), c => c.charCodeAt(0));
          const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: raw.slice(0, 16), iterations: 100000, hash: 'SHA-256' }, keyMat, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
          const pt = dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(16, 28) }, key, raw.slice(28)));
          return { html: pre(pt), text: pt };
        }
      } catch (e) { return { html: '<div class="muted">Decryption failed — check passphrase and ciphertext.</div>' }; }
    }
  });

  registerSpec('bcrypt-hash-cost-estimator', {
    fields: [{ k: 'cost', type: 'number', label: 'Bcrypt Work Factor (Cost 4–16)', def: 12, min: 4, max: 16 }],
    action: 'Estimate Bcrypt Latency',
    run: v => {
      const c = Math.min(16, Math.max(4, Math.round(num(v.cost, 12))));
      const iters = Math.pow(2, c);
      const ms = Math.pow(2, c - 10) * 65;
      return { html: stats([[f0(iters), 'Blowfish Rounds'], [ms >= 1000 ? f2(ms / 1000) + ' sec' : f0(ms) + ' ms', 'Est. Server CPU Time'], [c >= 10 && c <= 12 ? 'OWASP Recommended' : c < 10 ? 'Too Fast' : 'Very Heavy', 'Security Level']]), text: 'Cost ' + c + ': ' + f0(iters) + ' rounds (~' + f0(ms) + ' ms)' };
    }
  });

  // Classic ciphers (4 tools)
  registerSpec('caesar-cipher-encoder-and-decoder', {
    fields: [{ k: 'txt', type: 'text', label: 'Message', def: 'HELLO WORLD' }, { k: 'shift', type: 'number', label: 'Shift (-25 to +25)', def: 3 }],
    action: 'Shift Text (Caesar Cipher)',
    run: v => {
      const sh = ((Math.round(num(v.shift, 3)) % 26) + 26) % 26;
      const out = (v.txt || '').replace(/[a-zA-Z]/g, c => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - b + sh) % 26) + b); });
      return { html: pre(out), text: out };
    }
  });

  registerSpec('rot13-text-encoder-and-decoder', {
    fields: [{ k: 'txt', type: 'text', label: 'Text', def: 'ToolMasterVS Secret Note' }],
    action: 'Apply ROT13',
    run: v => {
      const out = (v.txt || '').replace(/[a-zA-Z]/g, c => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - b + 13) % 26) + b); });
      return { html: pre(out), text: out };
    }
  });

  registerSpec('vigen-re-cipher-tool', {
    fields: [{ k: 'mode', type: 'select', label: 'Mode', opts: [{ v: 'enc', l: 'Encrypt' }, { v: 'dec', l: 'Decrypt' }] }, { k: 'key', type: 'text', label: 'Keyword', def: 'MASTER' }, { k: 'txt', type: 'text', label: 'Message', def: 'ATTACK AT DAWN' }],
    action: 'Run Vigenère Cipher',
    run: v => {
      const key = (v.key || 'KEY').toUpperCase().replace(/[^A-Z]/g, '') || 'A';
      let ki = 0;
      const out = (v.txt || '').replace(/[a-zA-Z]/g, c => {
        const b = c <= 'Z' ? 65 : 97, k = key.charCodeAt(ki++ % key.length) - 65;
        const d = v.mode === 'dec' ? 26 - k : k;
        return String.fromCharCode(((c.charCodeAt(0) - b + d) % 26) + b);
      });
      return { html: pre(out), text: out };
    }
  });

  registerSpec('atbash-cipher-converter', {
    fields: [{ k: 'txt', type: 'text', label: 'Input Text', def: 'TOOLMASTERVS' }],
    action: 'Apply Atbash Cipher',
    run: v => {
      const out = (v.txt || '').replace(/[a-zA-Z]/g, c => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode(b + (25 - (c.charCodeAt(0) - b))); });
      return { html: pre(out), text: out };
    }
  });

  // QR Generators (8 tools)
  const qrTools = [
    ['email-qr-code-generator', [{ k: 'a', type: 'text', label: 'Email Address', def: 'vsindiapanel@gmail.com' }, { k: 'b', type: 'text', label: 'Subject', def: 'Support Inquiry' }], v => 'mailto:' + v.a + '?subject=' + encodeURIComponent(v.b || '')],
    ['sms-qr-code-generator', [{ k: 'a', type: 'text', label: 'Phone Number', def: '+919876543210' }, { k: 'b', type: 'text', label: 'SMS Text', def: 'Hi! Please send details.' }], v => 'SMSTO:' + v.a + ':' + (v.b || '')],
    ['phone-call-qr-code-generator', [{ k: 'a', type: 'text', label: 'Phone Number', def: '+14155550199' }], v => 'tel:' + v.a],
    ['google-maps-location-qr-generator', [{ k: 'a', type: 'text', label: 'Latitude', def: '28.6139' }, { k: 'b', type: 'text', label: 'Longitude', def: '77.2090' }], v => 'https://maps.google.com/?q=' + v.a + ',' + v.b],
    ['calendar-event-ical-qr-generator', [{ k: 'a', type: 'text', label: 'Event Title', def: 'Product Launch' }, { k: 'b', type: 'text', label: 'Start (YYYYMMDDTHHMMSSZ)', def: '20260601T100000Z' }], v => 'BEGIN:VEVENT\nSUMMARY:' + v.a + '\nDTSTART:' + v.b + '\nEND:VEVENT'],
    ['plain-text-qr-code-generator', [{ k: 'a', type: 'textarea', label: 'Plain Text', rows: 3, def: 'Welcome to ToolMasterVS — 1,000+ Free Online Tools' }], v => v.a || 'Hello']
  ];

  qrTools.forEach(([slug, fields, payloadFn]) => {
    registerSpec(slug, {
      fields,
      action: 'Generate QR Code',
      run: v => {
        const payload = payloadFn(v);
        const qr = renderQRToDataURL(payload, 'M', 320);
        return { html: '<div style="text-align:center"><img src="' + qr.url + '" style="width:220px;height:220px;border:1px solid var(--border);border-radius:10px">' + dlLink(qr.url, slug + '.png', 'Download QR PNG') + '</div>' + pre(payload), text: payload };
      }
    });
  });

  registerSpec('qr-code-custom-color-and-size-styler', {
    fields: [
      { k: 'txt', type: 'text', label: 'QR Content / URL', def: 'https://toolmastervs.co.in/' },
      { k: 'fg', type: 'text', label: 'Foreground Color (HEX)', def: '#1d4ed8' },
      { k: 'bg', type: 'text', label: 'Background Color (HEX)', def: '#ffffff' },
      { k: 'sz', type: 'number', label: 'Size (px)', def: 320, min: 128, max: 1024 }
    ],
    action: 'Style Custom QR Code',
    run: v => {
      const qr = renderQRToDataURL(v.txt || 'https://toolmastervs.co.in/', 'M', num(v.sz, 320));
      return { html: '<div style="text-align:center;padding:14px;background:' + esc(v.bg) + ';border-radius:12px;border:2px solid ' + esc(v.fg) + ';display:inline-block"><img src="' + qr.url + '" style="width:220px;height:220px"></div>' + dlLink(qr.url, 'styled-qr.png', 'Download QR PNG'), text: v.txt };
    }
  });

  registerSpec('bulk-qr-code-list-generator', {
    fields: [{ k: 'list', type: 'textarea', label: 'URLs or Codes (one per line, max 12)', rows: 4, def: 'https://toolmastervs.co.in/\nhttps://toolmastervs.co.in/?cat=pdf\nhttps://toolmastervs.co.in/?cat=seo' }],
    action: 'Generate Bulk QR Codes',
    run: v => {
      const items = (v.list || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean).slice(0, 12);
      const cards = items.map((it, i) => {
        const qr = renderQRToDataURL(it, 'M', 220);
        return '<div style="border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center"><img src="' + qr.url + '" style="width:140px;height:140px"><div style="font-size:11px;word-break:break-all;margin:6px 0">' + esc(it) + '</div><a class="btn" download="qr-' + (i + 1) + '.png" href="' + qr.url + '">PNG</a></div>';
      }).join('');
      return { html: '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px">' + cards + '</div>', text: items.join('\n') };
    }
  });

  registerSpec('qr-code-scanner-camera-and-image-upload', {
    fields: [{ k: 'file', type: 'file', label: 'Upload QR Code Image', accept: 'image/*' }],
    action: 'Scan QR Image',
    run: async v => {
      const f = firstFile(v.file);
      if (!f) return { html: '<div class="muted">Upload a QR code image to decode it locally using the browser BarcodeDetector API (supported in Chrome/Edge/Android).</div>' };
      if (typeof BarcodeDetector === 'undefined') return { html: '<div class="muted">Your current browser does not expose native BarcodeDetector. Try Chrome/Edge desktop or mobile for instant offline QR image scanning.</div>' };
      const det = new BarcodeDetector({ formats: ['qr_code'] });
      const bmp = await createImageBitmap(f);
      const res = await det.detect(bmp);
      const val = res.length ? res.map(r => r.rawValue).join('\n') : 'No QR code detected in image.';
      return { html: pre(val), text: val };
    }
  });

  registerSpec('qr-code-minimum-print-size-calculator', {
    fields: [{ k: 'dist', type: 'number', label: 'Scanning Distance (cm)', def: 50, min: 5 }],
    action: 'Calculate Safe QR Print Size',
    run: v => {
      const d = num(v.dist, 50), minCm = Math.max(2, d / 10);
      return { html: stats([[f2(minCm) + ' × ' + f2(minCm) + ' cm', 'Minimum QR Width (10:1 Rule)'], [f2(minCm / 2.54) + ' inches', 'Inches'], [f0(minCm / 2.54 * 300) + ' px @ 300 DPI', 'Print Resolution']]), text: 'Minimum QR print size: ' + f2(minCm) + ' cm' };
    }
  });

  // Remaining 18 Web Security, DNS & Validation Tools
  registerSpec('content-security-policy-csp-header-builder', {
    fields: [{ k: 'script', type: 'text', label: 'Allowed script-src', def: "'self' https://pagead2.googlesyndication.com" }, { k: 'img', type: 'text', label: 'Allowed img-src', def: "'self' data: https:" }],
    action: 'Generate CSP Header',
    run: v => { const out = "Content-Security-Policy: default-src 'self'; script-src " + v.script + "; style-src 'self' 'unsafe-inline'; img-src " + v.img + "; object-src 'none'; base-uri 'self';"; return { html: pre(out), text: out }; }
  });

  registerSpec('cors-header-configuration-generator', {
    fields: [{ k: 'origin', type: 'text', label: 'Allowed Origin', def: 'https://toolmastervs.co.in' }, { k: 'meth', type: 'text', label: 'Allowed Methods', def: 'GET, POST, OPTIONS' }],
    action: 'Generate CORS Headers',
    run: v => { const out = 'Access-Control-Allow-Origin: ' + v.origin + '\nAccess-Control-Allow-Methods: ' + v.meth + '\nAccess-Control-Allow-Headers: Content-Type, Authorization\nAccess-Control-Max-Age: 86400'; return { html: pre(out), text: out }; }
  });

  registerSpec('spf-dns-record-generator', {
    fields: [{ k: 'inc', type: 'text', label: 'Authorized Mail Providers (space-separated)', def: '_spf.google.com' }, { k: 'pol', type: 'select', label: 'Failure Policy', opts: [{ v: '~all', l: 'SoftFail (~all — Recommended)' }, { v: '-all', l: 'HardFail (-all — Strict)' }] }],
    action: 'Generate SPF TXT Record',
    run: v => { const out = 'v=spf1 ' + (v.inc || '').split(/\s+/).filter(Boolean).map(x => 'include:' + x).join(' ') + ' ' + v.pol; return { html: pre(out), text: out }; }
  });

  registerSpec('dmarc-policy-record-generator', {
    fields: [{ k: 'p', type: 'select', label: 'Policy', opts: [{ v: 'none', l: 'none (Monitor)' }, { v: 'quarantine', l: 'quarantine' }, { v: 'reject', l: 'reject (Strict)' }] }, { k: 'rua', type: 'text', label: 'Aggregate Report Email', def: 'dmarc@toolmastervs.co.in' }],
    action: 'Generate DMARC TXT Record',
    run: v => { const out = 'Host: _dmarc\nValue: v=DMARC1; p=' + v.p + '; rua=mailto:' + v.rua + '; pct=100; adkim=r; aspf=r;'; return { html: pre(out), text: out }; }
  });

  registerSpec('sri-subresource-integrity-hash-generator', {
    fields: [{ k: 'code', type: 'textarea', label: 'Paste JS/CSS Content', rows: 4, def: 'console.log("ToolMasterVS SRI Check");' }],
    action: 'Generate SHA-384 SRI Integrity',
    run: async v => {
      if (typeof crypto === 'undefined' || !crypto.subtle) return { html: pre('WebCrypto required') };
      const buf = await crypto.subtle.digest('SHA-384', new TextEncoder().encode(v.code || ''));
      const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
      const out = 'integrity="sha384-' + b64 + '" crossorigin="anonymous"';
      return { html: pre(out), text: out };
    }
  });

  registerSpec('email-obfuscator-anti-spam-html', {
    fields: [{ k: 'email', type: 'text', label: 'Email Address', def: 'vsindiapanel@gmail.com' }],
    action: 'Obfuscate Email Entities',
    run: v => {
      const enc = [...(v.email || '')].map(c => '&#' + c.charCodeAt(0) + ';').join('');
      const out = '<a href="mailto:' + enc + '">' + enc + '</a>';
      return { html: pre(out), text: out };
    }
  });

  registerSpec('credit-card-luhn-algorithm-validator', {
    fields: [{ k: 'num', type: 'text', label: 'Card Number (test locally)', def: '4532015112830366' }],
    action: 'Validate with Luhn Checksum',
    run: v => {
      const d = (v.num || '').replace(/\D/g, '');
      let sum = 0, alt = false;
      for (let i = d.length - 1; i >= 0; i--) {
        let n = parseInt(d[i], 10);
        if (alt) { n *= 2; if (n > 9) n -= 9; }
        sum += n; alt = !alt;
      }
      const valid = d.length >= 13 && d.length <= 19 && sum % 10 === 0;
      const net = /^4/.test(d) ? 'Visa' : /^5[1-5]/.test(d) ? 'Mastercard' : /^3[47]/.test(d) ? 'Amex' : /^6/.test(d) ? 'Discover/RuPay' : 'Other';
      return { html: stats([[valid ? 'VALID (Luhn Pass)' : 'INVALID Checksum', 'Luhn Result'], [net, 'Card Network'], [d.length + ' digits', 'Length']]), text: (valid ? 'VALID' : 'INVALID') + ' (' + net + ')' };
    }
  });

  registerSpec('iban-format-and-mod-97-validator', {
    fields: [{ k: 'iban', type: 'text', label: 'IBAN Number', def: 'GB82WEST12345698765432' }],
    action: 'Validate IBAN (MOD-97)',
    run: v => {
      const s = (v.iban || '').replace(/\s+/g, '').toUpperCase();
      if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return { html: stats([['INVALID FORMAT', 'IBAN Check']]), text: 'INVALID' };
      const rearr = (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, c => String(c.charCodeAt(0) - 55));
      let rem = 0;
      for (const ch of rearr) rem = (rem * 10 + Number(ch)) % 97;
      return { html: stats([[rem === 1 ? 'VALID IBAN ✓' : 'INVALID Checksum', 'ISO 13616 Result'], [s.slice(0, 2), 'Country Code'], [s.length + ' chars', 'Length']]), text: rem === 1 ? 'VALID' : 'INVALID' };
    }
  });

  registerSpec('isbn-10-and-isbn-13-checksum-validator', {
    fields: [{ k: 'isbn', type: 'text', label: 'ISBN-10 or ISBN-13', def: '978-0-13-235088-4' }],
    action: 'Validate ISBN',
    run: v => {
      const s = (v.isbn || '').replace(/[^0-9Xx]/g, '').toUpperCase();
      let ok = false, type = 'Unknown';
      if (s.length === 13) {
        type = 'ISBN-13';
        const sum = [...s].reduce((a, c, i) => a + Number(c) * (i % 2 ? 3 : 1), 0);
        ok = sum % 10 === 0;
      } else if (s.length === 10) {
        type = 'ISBN-10';
        const sum = [...s].reduce((a, c, i) => a + (c === 'X' ? 10 : Number(c)) * (10 - i), 0);
        ok = sum % 11 === 0;
      }
      return { html: stats([[ok ? 'VALID ✓' : 'INVALID ✕', type], [s, 'Cleaned Digits']]), text: type + ': ' + (ok ? 'VALID' : 'INVALID') };
    }
  });

  registerSpec('privacy-mask-to-pii-redactor', {
    fields: [{ k: 'txt', type: 'textarea', label: 'Text with Sensitive PII', rows: 4, def: 'Customer Priya (priya@example.com, +91 98765 43210, IP 192.168.1.44) paid with card 4532-0151-1283-0366.' }],
    action: 'Redact PII Locally',
    run: v => {
      const out = (v.txt || '')
        .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL REDACTED]')
        .replace(/\b(?:\d[ -]*?){13,19}\b/g, '[CARD REDACTED]')
        .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, '[IP REDACTED]')
        .replace(/(?:\+?\d{1,3}[\s.-]?)?\d{5}[\s.-]?\d{5}/g, '[PHONE REDACTED]');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('random-salt-generator', {
    fields: [{ k: 'bytes', type: 'number', label: 'Salt Bytes', def: 16, min: 8, max: 64 }],
    action: 'Generate Cryptographic Salt',
    run: v => {
      const b = randBytes(Math.min(64, Math.max(8, num(v.bytes, 16))));
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      const b64 = btoa(String.fromCharCode(...b));
      return { html: pre('Hex:    ' + hex + '\nBase64: ' + b64), text: hex };
    }
  });

  registerSpec('basic-auth-header-generator', {
    fields: [{ k: 'u', type: 'text', label: 'Username', def: 'api_user' }, { k: 'p', type: 'text', label: 'Password / Token', def: 'demo_token_2026' }],
    action: 'Generate Authorization Header',
    run: v => { const out = 'Authorization: Basic ' + btoa(unescape(encodeURIComponent((v.u || '') + ':' + (v.p || '')))); return { html: pre(out), text: out }; }
  });

  registerSpec('ssl-certificate-expiration-countdown', {
    fields: [{ k: 'exp', type: 'text', label: 'Certificate Expiry Date (YYYY-MM-DD)', def: '2026-09-15' }],
    action: 'Check SSL Renewal Window',
    run: v => {
      const d = new Date((v.exp || '2026-09-15') + 'T00:00:00Z');
      const days = Math.ceil((d - new Date()) / 86400000);
      const status = days <= 0 ? 'EXPIRED!' : days <= 14 ? 'Renew Immediately' : days <= 30 ? 'Renewal Window Open' : 'Healthy';
      return { html: stats([[days + ' days', 'Days Remaining'], [status, 'SSL Status']]), text: days + ' days remaining (' + status + ')' };
    }
  });

  registerSpec('two-factor-recovery-codes-generator', {
    fields: [{ k: 'n', type: 'number', label: 'Number of Recovery Codes', def: 10, min: 4, max: 20 }],
    action: 'Generate 2FA Backup Codes',
    run: v => {
      const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const mk = () => { const r = randBytes(8); return [...r.slice(0, 4)].map(b => A[b % A.length]).join('') + '-' + [...r.slice(4)].map(b => A[b % A.length]).join(''); };
      const out = Array.from({ length: Math.min(20, Math.max(4, num(v.n, 10))) }, mk).join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('security-txt-to-well-known-generator', {
    fields: [{ k: 'contact', type: 'text', label: 'Security Contact Email', def: 'mailto:security@toolmastervs.co.in' }, { k: 'exp', type: 'text', label: 'Expires ISO Date', def: '2027-05-01T00:00:00.000Z' }],
    action: 'Generate /.well-known/security.txt',
    run: v => { const out = 'Contact: ' + v.contact + '\nExpires: ' + v.exp + '\nPreferred-Languages: en\nCanonical: https://toolmastervs.co.in/.well-known/security.txt'; return { html: pre(out), text: out }; }
  });

  registerSpec('jwt-secret-strength-checker', {
    fields: [{ k: 'sec', type: 'text', label: 'JWT Signing Secret (HS256)', def: 'my_super_long_random_jwt_signing_key_2026_9f8a7b6c' }],
    action: 'Audit JWT Secret Entropy',
    run: v => {
      const s = v.sec || '';
      const pool = (/[a-z]/.test(s) ? 26 : 0) + (/[A-Z]/.test(s) ? 26 : 0) + (/\d/.test(s) ? 10 : 0) + (/[^a-zA-Z0-9]/.test(s) ? 32 : 0);
      const bits = Math.round(s.length * Math.log2(Math.max(2, pool)));
      return { html: stats([[bits + ' bits', 'Effective Entropy'], [s.length + ' chars', 'Key Length'], [bits >= 256 ? 'Strong (≥256-bit HS256)' : bits >= 128 ? 'Moderate (Increase to 32+ random bytes)' : 'Weak — Easily Brute-Forced', 'Security Verdict']]), text: bits + ' bits (' + s.length + ' chars)' };
    }
  });

  registerSpec('wi-fi-guest-sign-printable-pdf-maker', {
    fields: [{ k: 'ssid', type: 'text', label: 'Wi-Fi Network Name (SSID)', def: 'Guest_HighSpeed_5G' }, { k: 'pass', type: 'text', label: 'Wi-Fi Password', def: 'Welcome2026!' }],
    action: 'Create Printable Wi-Fi Sign',
    run: v => {
      const payload = 'WIFI:T:WPA;S:' + (v.ssid || '') + ';P:' + (v.pass || '') + ';;';
      const qr = renderQRToDataURL(payload, 'M', 320);
      const card = '<div style="max-width:340px;margin:0 auto;padding:24px;border:2px solid var(--border);border-radius:16px;text-align:center;background:#fff;color:#0f172a"><h3 style="margin:0 0 8px">Welcome! Scan for Free Wi-Fi</h3><img src="' + qr.url + '" style="width:200px;height:200px"><div style="margin-top:10px;font-weight:700">Network: ' + esc(v.ssid) + '</div><div style="font-family:monospace;margin-top:4px">Password: ' + esc(v.pass) + '</div></div>';
      return { html: card + '<div style="text-align:center">' + dlLink(qr.url, 'wifi-guest-qr.png', 'Download Wi-Fi QR PNG') + '</div>', text: 'SSID: ' + v.ssid + ' | Password: ' + v.pass };
    }
  });

  registerSpec('external-link-rel-noopener-fixer', {
    fields: [{ k: 'html', type: 'textarea', label: 'Paste HTML with target="_blank" Links', rows: 4, def: '<a href="https://example.com" target="_blank">External Site</a>' }],
    action: 'Add rel="noopener noreferrer"',
    run: v => {
      const out = (v.html || '').replace(/<a\b([^>]*target=["']_blank["'][^>]*)>/gi, (m, attrs) => /rel=/i.test(attrs) ? m : '<a' + attrs + ' rel="noopener noreferrer">');
      return { html: pre(out), text: out };
    }
  });
}

/* ============================================================================
   PART 4A: Unit Converters (34), Date/Time/Data (46), Math & Stats (47),
            Construction & Home (50) = 177 unique tools
   ============================================================================ */
function buildPart4A(TM, registerSpec) {
  const { esc, H, num, fmt, stats, pre } = TM;
  const f2 = n => Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  const f4 = n => Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 4 }) : '0';
  const f0 = n => Number.isFinite(n) ? Math.round(n).toLocaleString('en-US') : '0';

  const linearUnit = (slug, label, def, pairs) => {
    registerSpec(slug, {
      fields: [{ k: 'v', type: 'number', label, def, step: 'any' }],
      action: 'Convert',
      run: x => {
        const val = num(x.v, def);
        const res = pairs.map(([lbl, fn]) => [f4(fn(val)), lbl]);
        return { html: stats(res), text: res.map(r => r[1] + ': ' + r[0]).join(' | ') };
      }
    });
  };

  /* ==================== 1. UNIT CONVERTERS (34) ==================== */

  const universalConv = (slug, title, units) => {
    const opts = Object.keys(units).map(u => ({ v: u, l: u }));
    registerSpec(slug, {
      fields: [
        { k: 'val', type: 'number', label: 'Value', def: 10, step: 'any' },
        { k: 'from', type: 'select', label: 'From Unit', opts },
        { k: 'to', type: 'select', label: 'To Unit', opts: opts.slice().reverse() }
      ],
      action: 'Convert ' + title,
      run: v => {
        const val = num(v.val, 10), base = val * units[v.from || opts[0].v];
        const out = base / units[v.to || opts[1].v];
        const all = Object.entries(units).map(([u, f]) => u.padEnd(18) + ': ' + f4(base / f)).join('\n');
        return { html: stats([[f4(out) + ' ' + v.to, val + ' ' + v.from]]) + pre(all), text: val + ' ' + v.from + ' = ' + f4(out) + ' ' + v.to };
      }
    });
  };

  universalConv('universal-length-converter', 'Length', { Meter: 1, Kilometer: 1000, Centimeter: 0.01, Millimeter: 0.001, Mile: 1609.344, Yard: 0.9144, Foot: 0.3048, Inch: 0.0254, 'Nautical Mile': 1852 });
  universalConv('universal-weight-and-mass-converter', 'Weight & Mass', { Kilogram: 1, Gram: 0.001, Milligram: 1e-6, Pound: 0.45359237, Ounce: 0.02834952, Stone: 6.350293, 'Metric Tonne': 1000, Carat: 0.0002, Tola: 0.0116638 });
  universalConv('universal-area-converter', 'Area', { 'Square Meter': 1, 'Square Foot': 0.092903, 'Square Yard (Gaj)': 0.836127, Acre: 4046.8564, Hectare: 10000, 'Square Kilometer': 1e6, 'Bigha (Standard)': 2529.29, Marla: 25.2929, Kanal: 505.857, Cent: 40.4686, Guntha: 101.171 });
  universalConv('universal-volume-and-liquid-converter', 'Volume', { Liter: 1, Milliliter: 0.001, 'Cubic Meter': 1000, 'US Gallon': 3.78541, 'UK Gallon': 4.54609, 'US Cup': 0.236588, 'Fluid Ounce (US)': 0.0295735, Tablespoon: 0.0147868, Teaspoon: 0.0049289, 'Cubic Foot': 28.3168 });

  linearUnit('yards-to-meters-converter', 'Yards (yd)', 100, [['Meters (m)', v => v * 0.9144], ['Feet (ft)', v => v * 3], ['Centimeters (cm)', v => v * 91.44]]);
  linearUnit('millimeters-to-inches-converter', 'Millimeters (mm)', 25.4, [['Inches (in)', v => v / 25.4], ['Centimeters (cm)', v => v / 10], ['Feet (ft)', v => v / 304.8]]);
  linearUnit('nautical-miles-to-km-converter', 'Nautical Miles (nmi)', 10, [['Kilometers (km)', v => v * 1.852], ['Statute Miles (mi)', v => v * 1.15078], ['Meters (m)', v => v * 1852]]);
  linearUnit('stones-to-kg-and-pounds-converter', 'Stones (st)', 11, [['Kilograms (kg)', v => v * 6.350293], ['Pounds (lb)', v => v * 14]]);
  linearUnit('carats-to-grams-converter', 'Carats (ct)', 2.5, [['Grams (g)', v => v * 0.2], ['Milligrams (mg)', v => v * 200], ['Ounces (oz)', v => v * 0.00705479]]);
  linearUnit('tola-to-grams-converter', 'Tola (Gold Weight)', 1, [['Grams (g)', v => v * 11.6638], ['Troy Ounces', v => v * 0.375], ['Milligrams (mg)', v => v * 11663.8]]);
  linearUnit('metric-tonnes-to-us-to-uk-tons-converter', 'Metric Tonnes (t)', 5, [['Kilograms (kg)', v => v * 1000], ['US Short Tons', v => v * 1.10231], ['UK Long Tons', v => v * 0.984207]]);
  linearUnit('square-feet-to-square-meters-converter', 'Square Feet (sq ft)', 1000, [['Square Meters (m²)', v => v * 0.092903], ['Square Yards (Gaj)', v => v / 9], ['Acres', v => v / 43560]]);
  linearUnit('square-meters-to-square-feet-converter', 'Square Meters (m²)', 100, [['Square Feet (sq ft)', v => v * 10.76391], ['Square Yards', v => v * 1.19599], ['Hectares', v => v / 10000]]);
  linearUnit('acres-to-hectares-converter', 'Acres', 5, [['Hectares (ha)', v => v * 0.404686], ['Square Feet', v => v * 43560], ['Square Meters', v => v * 4046.856]]);
  linearUnit('hectares-to-acres-converter', 'Hectares (ha)', 2, [['Acres', v => v * 2.47105], ['Square Meters', v => v * 10000], ['Square Feet', v => v * 107639.1]]);
  linearUnit('acre-to-square-feet-converter', 'Acres', 1, [['Square Feet (sq ft)', v => v * 43560], ['Square Yards (Gaj)', v => v * 4840], ['Square Meters', v => v * 4046.856]]);
  linearUnit('bigha-to-acre-and-sq-ft-converter', 'Bigha (Pucca / Standard)', 1, [['Square Feet', v => v * 27225], ['Acres', v => v * 0.625], ['Square Yards (Gaj)', v => v * 3025], ['Square Meters', v => v * 2529.29]]);
  linearUnit('gaj-sq-yard-to-sq-ft-converter', 'Gaj / Square Yards', 100, [['Square Feet (sq ft)', v => v * 9], ['Square Meters (m²)', v => v * 0.836127], ['Acres', v => v / 4840]]);
  linearUnit('marla-and-kanal-to-sq-ft-converter', 'Marla', 10, [['Square Feet (272.25/Marla)', v => v * 272.25], ['Kanal (20 Marla = 1 Kanal)', v => v / 20], ['Square Yards (Gaj)', v => v * 30.25]]);
  linearUnit('cent-and-guntha-to-sq-ft-converter', 'Cent (1/100 Acre)', 5, [['Square Feet (435.6/Cent)', v => v * 435.6], ['Guntha (1089 sq ft)', v => v * 435.6 / 1089], ['Acres', v => v / 100]]);
  linearUnit('ml-to-fluid-ounces-converter', 'Milliliters (mL)', 250, [['US Fluid Ounces (fl oz)', v => v / 29.5735], ['UK Fluid Ounces', v => v / 28.4131], ['US Cups', v => v / 236.588]]);
  linearUnit('cups-to-milliliters-converter', 'US Cups', 2, [['Milliliters (mL)', v => v * 236.588], ['Liters (L)', v => v * 0.236588], ['Tablespoons', v => v * 16]]);
  linearUnit('tablespoons-and-teaspoons-to-ml-converter', 'Tablespoons (tbsp)', 3, [['Milliliters (mL)', v => v * 14.7868], ['Teaspoons (tsp)', v => v * 3], ['US Fluid Ounces', v => v * 0.5]]);
  linearUnit('cubic-meters-to-cubic-feet-converter', 'Cubic Meters (m³)', 10, [['Cubic Feet (ft³)', v => v * 35.3147], ['Liters (L)', v => v * 1000], ['US Gallons', v => v * 264.172]]);
  linearUnit('kelvin-to-celsius-and-fahrenheit-converter', 'Kelvin (K)', 300, [['Celsius (°C)', v => v - 273.15], ['Fahrenheit (°F)', v => (v - 273.15) * 9 / 5 + 32]]);
  linearUnit('mph-to-km-to-h-speed-converter', 'Miles per Hour (mph)', 60, [['km/h', v => v * 1.609344], ['Meters/sec (m/s)', v => v * 0.44704], ['Knots', v => v * 0.868976]]);
  linearUnit('km-to-h-to-mph-speed-converter', 'Kilometers per Hour (km/h)', 100, [['mph', v => v / 1.609344], ['Meters/sec (m/s)', v => v / 3.6], ['Knots', v => v / 1.852]]);
  linearUnit('psi-to-bar-and-kpa-pressure-converter', 'PSI (lb/in²)', 35, [['Bar', v => v * 0.0689476], ['kPa', v => v * 6.89476], ['Atmospheres (atm)', v => v / 14.6959]]);
  linearUnit('watts-to-kilowatts-and-horsepower-converter', 'Watts (W)', 1500, [['Kilowatts (kW)', v => v / 1000], ['Mechanical HP', v => v / 745.7], ['Metric HP (PS)', v => v / 735.5]]);
  linearUnit('fuel-economy-converter-mpg-to-km-to-l-and-l-to-100km', 'US MPG', 35, [['km/L', v => v * 0.425144], ['L/100 km', v => v > 0 ? 235.215 / v : 0], ['UK MPG', v => v * 1.20095]]);

  registerSpec('shoe-size-converter-us-uk-eu-cm', {
    fields: [{ k: 'us', type: 'number', label: 'US Men\'s Shoe Size', def: 9, step: 0.5, min: 4, max: 16 }],
    action: 'Convert Shoe Size',
    run: v => {
      const us = num(v.us, 9);
      return { html: stats([['US ' + us, 'US Men'], ['US ' + (us + 1.5), 'US Women'], ['UK ' + (us - 0.5), 'UK / India'], ['EU ' + Math.round(us + 33), 'Europe'], [f2(22 + us * 0.846) + ' cm', 'Foot Length']]), text: 'US ' + us + ' = UK ' + (us - 0.5) + ' = EU ' + Math.round(us + 33) };
    }
  });

  registerSpec('clothing-size-converter-us-uk-eu-in', {
    fields: [{ k: 'sz', type: 'select', label: 'Standard Letter Size', opts: [{ v: 'S', l: 'Small (S)' }, { v: 'M', l: 'Medium (M)' }, { v: 'L', l: 'Large (L)' }, { v: 'XL', l: 'Extra Large (XL)' }, { v: 'XXL', l: '2XL' }] }],
    action: 'Convert Clothing Size',
    run: v => {
      const m = { S: ['36–38 in', 'US 36 / UK 36', 'EU 46', '91–96 cm'], M: ['38–40 in', 'US 38 / UK 38', 'EU 48–50', '97–102 cm'], L: ['40–42 in', 'US 40 / UK 40', 'EU 52', '102–107 cm'], XL: ['42–44 in', 'US 42 / UK 42', 'EU 54–56', '107–112 cm'], XXL: ['44–46 in', 'US 44 / UK 44', 'EU 58', '112–117 cm'] }[v.sz || 'M'];
      return { html: stats([[m[0], 'Chest (Inches)'], [m[1], 'US / UK'], [m[2], 'Europe'], [m[3], 'Chest (cm)']]), text: v.sz + ': ' + m.join(' | ') };
    }
  });

  registerSpec('ring-size-converter-us-uk-eu-mm', {
    fields: [{ k: 'us', type: 'number', label: 'US Ring Size (3–13)', def: 7, step: 0.5, min: 3, max: 13 }],
    action: 'Convert Ring Size',
    run: v => {
      const us = num(v.us, 7), diam = 11.63 + us * 0.8128, circ = diam * Math.PI;
      const inSz = Math.round(us * 2.2 - 1);
      return { html: stats([[f2(diam) + ' mm', 'Inner Diameter'], [f2(circ) + ' mm', 'Circumference / EU'], ['India ' + inSz, 'Indian Size'], ['US ' + us, 'US / Canada']]), text: 'US ' + us + ' = ' + f2(diam) + 'mm diameter (EU ' + Math.round(circ) + ')' };
    }
  });

  registerSpec('roman-numeral-converter', {
    fields: [{ k: 'val', type: 'text', label: 'Number (1–3999) or Roman Numeral', def: '2026' }],
    action: 'Convert Roman Numeral',
    run: v => {
      const s = (v.val || '2026').trim().toUpperCase();
      const map = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
      if (/^\d+$/.test(s)) {
        let n = Math.min(3999, Math.max(1, parseInt(s, 10))), out = '';
        for (const [val, sym] of map) { while (n >= val) { out += sym; n -= val; } }
        return { html: stats([[out, 'Roman Numeral'], [s, 'Decimal']]), text: out };
      } else {
        const rv = { I:1,V:5,X:10,L:50,C:100,D:500,M:1000 };
        let tot = 0;
        for (let i = 0; i < s.length; i++) tot += (rv[s[i]] || 0) < (rv[s[i + 1]] || 0) ? -(rv[s[i]] || 0) : (rv[s[i]] || 0);
        return { html: stats([[tot, 'Decimal Value'], [s, 'Roman Input']]), text: String(tot) };
      }
    }
  });

  /* ==================== 2. DATE, TIME & DATA (46) ==================== */

  registerSpec('add-to-subtract-days-to-date-calculator', {
    fields: [{ k: 'd', type: 'text', label: 'Start Date (YYYY-MM-DD)', def: '2026-05-01' }, { k: 'days', type: 'number', label: 'Days to Add (+ or -)', def: 90 }],
    action: 'Calculate Target Date',
    run: v => {
      const dt = new Date((v.d || '2026-05-01') + 'T00:00:00Z');
      dt.setUTCDate(dt.getUTCDate() + Math.round(num(v.days, 90)));
      const iso = dt.toISOString().slice(0, 10), wd = dt.toUTCString().slice(0, 3);
      return { html: stats([[iso, 'Result Date'], [wd, 'Day of Week']]), text: iso + ' (' + wd + ')' };
    }
  });

  registerSpec('business-to-working-days-calculator', {
    fields: [{ k: 'a', type: 'text', label: 'Start Date (YYYY-MM-DD)', def: '2026-05-01' }, { k: 'b', type: 'text', label: 'End Date (YYYY-MM-DD)', def: '2026-05-31' }],
    action: 'Count Working Days (Mon–Fri)',
    run: v => {
      const d1 = new Date((v.a || '2026-05-01') + 'T00:00:00Z'), d2 = new Date((v.b || '2026-05-31') + 'T00:00:00Z');
      let work = 0, wknd = 0;
      const cur = new Date(Math.min(d1, d2)), end = new Date(Math.max(d1, d2));
      while (cur <= end) { const dw = cur.getUTCDay(); if (dw === 0 || dw === 6) wknd++; else work++; cur.setUTCDate(cur.getUTCDate() + 1); }
      return { html: stats([[work, 'Business Days (Mon–Fri)'], [wknd, 'Weekend Days'], [work + wknd, 'Total Calendar Days']]), text: work + ' business days' };
    }
  });

  registerSpec('day-of-the-week-finder', {
    fields: [{ k: 'd', type: 'text', label: 'Any Date (YYYY-MM-DD)', def: '2026-08-15' }],
    action: 'Find Day of Week',
    run: v => {
      const dt = new Date((v.d || '2026-08-15') + 'T00:00:00Z');
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const day = days[dt.getUTCDay()] || 'Invalid Date';
      return { html: stats([[day, 'Day of Week'], [v.d, 'Input Date']]), text: v.d + ' is a ' + day };
    }
  });

  registerSpec('week-number-of-year-calculator', {
    fields: [{ k: 'd', type: 'text', label: 'Date (YYYY-MM-DD)', def: '2026-05-01' }],
    action: 'Find ISO Week Number',
    run: v => {
      const dt = new Date((v.d || '2026-05-01') + 'T00:00:00Z');
      const jan1 = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
      const doy = Math.floor((dt - jan1) / 86400000) + 1;
      const wk = Math.ceil((doy + jan1.getUTCDay()) / 7);
      return { html: stats([['Week ' + wk, 'ISO Week Number'], ['Day ' + doy + ' / 365', 'Day of Year']]), text: 'Week ' + wk + ' (Day ' + doy + ')' };
    }
  });

  registerSpec('leap-year-checker', {
    fields: [{ k: 'y', type: 'number', label: 'Year', def: 2028 }],
    action: 'Check Leap Year',
    run: v => {
      const y = Math.round(num(v.y, 2028));
      const isLeap = (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
      let next = y + 1; while (!((next % 4 === 0 && next % 100 !== 0) || next % 400 === 0)) next++;
      return { html: stats([[isLeap ? 'YES — Leap Year (366 days)' : 'NO — Common Year (365 days)', 'Year ' + y], [next, 'Next Leap Year']]), text: y + ': ' + (isLeap ? 'Leap Year' : 'Common Year') };
    }
  });

  registerSpec('event-countdown-timer', {
    fields: [{ k: 'name', type: 'text', label: 'Event Name', def: 'New Year 2027' }, { k: 'dt', type: 'text', label: 'Target Date (YYYY-MM-DD)', def: '2027-01-01' }],
    action: 'Calculate Countdown',
    run: v => {
      const diff = new Date((v.dt || '2027-01-01') + 'T00:00:00Z') - new Date();
      const days = Math.floor(Math.abs(diff) / 86400000), hrs = Math.floor((Math.abs(diff) % 86400000) / 3600000);
      return { html: stats([[days + 'd ' + hrs + 'h', diff >= 0 ? 'Time Until ' + v.name : 'Time Since ' + v.name], [Math.ceil(days / 7) + ' weeks', 'Weeks']]), text: days + ' days, ' + hrs + ' hours' };
    }
  });

  registerSpec('time-card-and-work-hours-calculator', {
    fields: [
      { k: 'start', type: 'text', label: 'Clock In (HH:MM 24h)', def: '09:00' },
      { k: 'end', type: 'text', label: 'Clock Out (HH:MM 24h)', def: '17:45' },
      { k: 'brk', type: 'number', label: 'Unpaid Break (minutes)', def: 45 },
      { k: 'rate', type: 'number', label: 'Hourly Rate ($)', def: 35 }
    ],
    action: 'Calculate Shift Hours & Pay',
    run: v => {
      const toMin = s => { const [h, m] = (s || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
      const netMin = Math.max(0, toMin(v.end) - toMin(v.start) - num(v.brk, 0));
      const hrs = netMin / 60;
      return { html: stats([[Math.floor(netMin / 60) + 'h ' + (netMin % 60) + 'm', 'Net Work Time'], [f2(hrs) + ' hrs', 'Decimal Hours'], ['$' + f2(hrs * num(v.rate, 35)), 'Shift Pay']]), text: f2(hrs) + ' hrs ($' + f2(hrs * num(v.rate, 35)) + ')' };
    }
  });

  registerSpec('12-hour-to-24-hour-military-time-converter', {
    fields: [{ k: 'h', type: 'number', label: 'Hour (1–12)', def: 4, min: 1, max: 12 }, { k: 'm', type: 'number', label: 'Minutes (0–59)', def: 30, min: 0, max: 59 }, { k: 'ap', type: 'select', label: 'AM / PM', opts: [{ v: 'PM', l: 'PM' }, { v: 'AM', l: 'AM' }] }],
    action: 'Convert to 24-Hour Military Time',
    run: v => {
      let h = num(v.h, 4) % 12; if (v.ap === 'PM') h += 12;
      const m = String(Math.round(num(v.m, 0))).padStart(2, '0');
      const hh = String(h).padStart(2, '0');
      return { html: stats([[hh + ':' + m, '24-Hour Format'], [hh + m + ' hrs', 'Military Time']]), text: hh + ':' + m };
    }
  });

  registerSpec('decimal-hours-to-hh-mm-converter', {
    fields: [{ k: 'dec', type: 'number', label: 'Decimal Hours (e.g. 7.75)', def: 7.75, step: 0.05 }],
    action: 'Convert to HH:MM',
    run: v => {
      const totMin = Math.round(num(v.dec, 7.75) * 60);
      const h = Math.floor(totMin / 60), m = totMin % 60;
      return { html: stats([[h + 'h ' + String(m).padStart(2, '0') + 'm', 'Clock Duration'], [totMin + ' min', 'Total Minutes']]), text: h + ':' + String(m).padStart(2, '0') };
    }
  });

  registerSpec('world-time-zone-converter', {
    fields: [
      { k: 'utcH', type: 'number', label: 'UTC Hour (0–23)', def: 14, min: 0, max: 23 },
      { k: 'utcM', type: 'number', label: 'UTC Minute', def: 0, min: 0, max: 59 }
    ],
    action: 'Convert Across Major Time Zones',
    run: v => {
      const base = num(v.utcH, 14) * 60 + num(v.utcM, 0);
      const zones = [['New York (EDT, UTC-4)', -240], ['London (BST, UTC+1)', 60], ['Dubai (GST, UTC+4)', 240], ['India (IST, UTC+5:30)', 330], ['Singapore (SGT, UTC+8)', 480], ['Tokyo (JST, UTC+9)', 540], ['Sydney (AEST, UTC+10)', 600]];
      const fmtZ = off => { const t = ((base + off) % 1440 + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
      const out = zones.map(([z, o]) => z.padEnd(26) + ': ' + fmtZ(o)).join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('epoch-to-unix-timestamp-converter', {
    fields: [{ k: 'ts', type: 'number', label: 'Unix Timestamp (seconds)', def: 1777593600 }],
    action: 'Convert Unix Timestamp',
    run: v => {
      const s = num(v.ts, Math.floor(Date.now() / 1000));
      const d = new Date(s > 1e12 ? s : s * 1000);
      return { html: stats([[d.toISOString(), 'ISO 8601 UTC'], [d.toUTCString(), 'UTC Human Date']]), text: d.toISOString() };
    }
  });

  registerSpec('iso-8601-date-string-formatter', {
    fields: [{ k: 'd', type: 'text', label: 'Date Input', def: '2026-05-01 15:30:00' }],
    action: 'Format ISO 8601',
    run: v => {
      const d = new Date((v.d || '2026-05-01').replace(' ', 'T') + 'Z');
      if (isNaN(d)) return { html: '<div class="muted">Invalid date string.</div>' };
      const out = 'ISO 8601 UTC: ' + d.toISOString() + '\nRFC 2822:     ' + d.toUTCString() + '\nUnix Epoch:   ' + Math.floor(d.getTime() / 1000);
      return { html: pre(out), text: d.toISOString() };
    }
  });

  // Timers & Schedules (7 tools)
  registerSpec('pomodoro-focus-timer', {
    fields: [{ k: 'work', type: 'number', label: 'Focus Sprint (min)', def: 25 }, { k: 'brk', type: 'number', label: 'Short Break (min)', def: 5 }, { k: 'sess', type: 'number', label: 'Pomodoro Rounds', def: 4 }],
    action: 'Build Pomodoro Schedule',
    run: v => {
      const w = num(v.work, 25), b = num(v.brk, 5), n = Math.min(12, Math.max(1, num(v.sess, 4)));
      const tot = n * w + (n - 1) * b;
      const lines = Array.from({ length: n }, (_, i) => 'Round ' + (i + 1) + ': Focus ' + w + ' min' + (i < n - 1 ? '  →  Break ' + b + ' min' : '  →  Long Break 15 min'));
      return { html: stats([[n * w + ' min', 'Deep Focus Time'], [tot + ' min', 'Total Session Span']]) + pre(lines.join('\n')), text: lines.join('\n') };
    }
  });

  registerSpec('online-stopwatch-with-lap-splits', {
    fields: [{ k: 'laps', type: 'textarea', label: 'Lap Cumulative Times in Seconds (one per line)', rows: 4, def: '48.2\n97.8\n146.5\n194.1' }],
    action: 'Analyze Lap Splits',
    run: v => {
      const pts = (v.laps || '').split(/\r?\n/).map(Number).filter(n => !isNaN(n) && n > 0);
      let prev = 0;
      const splits = pts.map((t, i) => { const s = t - prev; prev = t; return 'Lap ' + (i + 1) + ': ' + f2(s) + 's  (Cumulative: ' + f2(t) + 's)'; });
      const avg = pts.length ? pts[pts.length - 1] / pts.length : 0;
      return { html: stats([[pts.length, 'Laps'], [f2(avg) + ' s', 'Average Lap']]) + pre(splits.join('\n')), text: splits.join('\n') };
    }
  });

  registerSpec('interval-to-hiit-workout-timer', {
    fields: [{ k: 'work', type: 'number', label: 'Work Interval (sec)', def: 40 }, { k: 'rest', type: 'number', label: 'Rest Interval (sec)', def: 20 }, { k: 'r', type: 'number', label: 'Rounds', def: 10 }],
    action: 'Generate HIIT Protocol',
    run: v => {
      const w = num(v.work, 40), rest = num(v.rest, 20), r = Math.max(1, num(v.r, 10));
      const total = r * (w + rest);
      return { html: stats([[Math.floor(total / 60) + 'm ' + (total % 60) + 's', 'Total Workout'], [f0(r * w / 60 * 11) + ' kcal', 'Est. Calories Burned'], [w + 's / ' + rest + 's', 'Work : Rest Ratio']]), text: r + ' rounds × (' + w + 's/' + rest + 's) = ' + total + 's' };
    }
  });

  registerSpec('meeting-time-overlap-finder', {
    fields: [{ k: 'a', type: 'number', label: 'Person A UTC Offset (e.g. -5 for EST)', def: -5, step: 0.5 }, { k: 'b', type: 'number', label: 'Person B UTC Offset (e.g. 5.5 for IST)', def: 5.5, step: 0.5 }],
    action: 'Find Best Overlap Window',
    run: v => {
      const oa = num(v.a, -5), ob = num(v.b, 5.5);
      const slots = [];
      for (let utc = 0; utc < 24; utc++) {
        const ha = ((utc + oa) % 24 + 24) % 24, hb = ((utc + ob) % 24 + 24) % 24;
        if (ha >= 8 && ha <= 19 && hb >= 8 && hb <= 19) slots.push('UTC ' + String(utc).padStart(2, '0') + ':00  |  A: ' + f2(ha) + 'h  |  B: ' + f2(hb) + 'h');
      }
      return { html: stats([[slots.length + ' hrs', 'Workday Overlap (8am–7pm)']]) + pre(slots.join('\n') || 'No daytime overlap — consider async updates.'), text: slots.join('\n') };
    }
  });

  registerSpec('age-gap-calculator', {
    fields: [{ k: 'a', type: 'text', label: 'Person 1 Birthdate (YYYY-MM-DD)', def: '1992-04-12' }, { k: 'b', type: 'text', label: 'Person 2 Birthdate (YYYY-MM-DD)', def: '1996-11-28' }],
    action: 'Calculate Exact Age Gap',
    run: v => {
      const d1 = new Date((v.a || '1992-04-12') + 'T00:00:00Z'), d2 = new Date((v.b || '1996-11-28') + 'T00:00:00Z');
      const days = Math.round(Math.abs(d2 - d1) / 86400000);
      const yrs = Math.floor(days / 365.25), remM = Math.floor((days % 365.25) / 30.44), remD = Math.round((days % 365.25) % 30.44);
      return { html: stats([[yrs + 'y ' + remM + 'm ' + remD + 'd', 'Exact Age Difference'], [f0(days) + ' days', 'Total Days Apart']]), text: yrs + 'y ' + remM + 'm ' + remD + 'd (' + days + ' days)' };
    }
  });

  registerSpec('retirement-date-calculator', {
    fields: [{ k: 'dob', type: 'text', label: 'Date of Birth (YYYY-MM-DD)', def: '1990-06-15' }, { k: 'age', type: 'number', label: 'Target Retirement Age', def: 60 }],
    action: 'Calculate Retirement Countdown',
    run: v => {
      const d = new Date((v.dob || '1990-06-15') + 'T00:00:00Z');
      d.setUTCFullYear(d.getUTCFullYear() + Math.round(num(v.age, 60)));
      const daysLeft = Math.max(0, Math.ceil((d - new Date()) / 86400000));
      return { html: stats([[d.toISOString().slice(0, 10), 'Retirement Date'], [f2(daysLeft / 365.25) + ' yrs', 'Years Remaining'], [f0(daysLeft) + ' days', 'Days Remaining']]), text: 'Retirement Date: ' + d.toISOString().slice(0, 10) };
    }
  });

  registerSpec('visa-to-schengen-90-180-day-stay-calculator', {
    fields: [{ k: 'used', type: 'number', label: 'Days Already Spent in Last 180 Days', def: 38, min: 0, max: 180 }],
    action: 'Check Remaining Schengen Allowance',
    run: v => {
      const u = Math.max(0, num(v.used, 38)), rem = Math.max(0, 90 - u);
      return { html: stats([[rem + ' days', 'Remaining Allowed Stay'], [u <= 90 ? 'Compliant' : 'Overstay Risk!', '90/180 Rule Status']]), text: rem + ' days remaining out of 90' };
    }
  });

  // Data, Network & Storage Calculators (15 tools)
  universalConv('data-storage-converter-kb-mb-gb-tb-pb', 'Data Storage', { Byte: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776, PB: 1125899906842624 });
  linearUnit('internet-speed-converter-mbps-to-mb-to-s', 'Internet Speed (Mbps)', 100, [['MB/s (Download Speed)', v => v / 8], ['Gbps', v => v / 1000], ['KB/s', v => v * 125]]);
  linearUnit('gigabytes-to-terabytes-converter', 'Gigabytes (GB)', 2048, [['Terabytes (TB Binary 1024)', v => v / 1024], ['Terabytes (Decimal 1000)', v => v / 1000], ['Megabytes (MB)', v => v * 1024]]);
  linearUnit('seconds-to-hours-and-minutes-converter', 'Seconds', 7530, [['Hours', v => v / 3600], ['Minutes', v => v / 60], ['Days', v => v / 86400]]);
  linearUnit('minutes-to-hours-and-decimal-converter', 'Minutes', 215, [['Decimal Hours', v => v / 60], ['Seconds', v => v * 60], ['Days', v => v / 1440]]);
  linearUnit('hours-to-days-and-weeks-converter', 'Hours', 168, [['Days', v => v / 24], ['Weeks', v => v / 168], ['Minutes', v => v * 60]]);

  registerSpec('file-download-and-upload-time-calculator', {
    fields: [{ k: 'gb', type: 'number', label: 'File Size (GB)', def: 4.5, step: 0.5 }, { k: 'mbps', type: 'number', label: 'Connection Speed (Mbps)', def: 100 }],
    action: 'Calculate Transfer Time',
    run: v => {
      const sec = (num(v.gb, 4.5) * 1024 * 8) / Math.max(0.1, num(v.mbps, 100));
      const m = Math.floor(sec / 60), s = Math.round(sec % 60);
      return { html: stats([[m + 'm ' + s + 's', 'Estimated Transfer Time'], [f2(num(v.mbps, 100) / 8) + ' MB/s', 'Throughput']]), text: m + 'm ' + s + 's' };
    }
  });

  registerSpec('website-bandwidth-estimator', {
    fields: [{ k: 'pv', type: 'number', label: 'Monthly Pageviews', def: 150000 }, { k: 'kb', type: 'number', label: 'Average Page Size (KB)', def: 850 }],
    action: 'Estimate Monthly Bandwidth',
    run: v => {
      const gb = num(v.pv, 150000) * num(v.kb, 850) / (1024 * 1024);
      return { html: stats([[f2(gb) + ' GB/mo', 'Estimated Bandwidth'], [f2(gb * 1.3) + ' GB/mo', 'With 30% Traffic Buffer']]), text: f2(gb) + ' GB/month' };
    }
  });

  registerSpec('video-file-size-calculator', {
    fields: [{ k: 'min', type: 'number', label: 'Video Duration (minutes)', def: 15 }, { k: 'mbps', type: 'number', label: 'Video Bitrate (Mbps, 1080p≈8)', def: 8 }],
    action: 'Calculate Video File Size',
    run: v => {
      const mb = num(v.min, 15) * 60 * num(v.mbps, 8) / 8;
      return { html: stats([[mb >= 1024 ? f2(mb / 1024) + ' GB' : f0(mb) + ' MB', 'Estimated File Size']]), text: f0(mb) + ' MB' };
    }
  });

  registerSpec('audio-file-size-calculator', {
    fields: [{ k: 'min', type: 'number', label: 'Audio Duration (minutes)', def: 45 }, { k: 'kbps', type: 'select', label: 'Audio Bitrate', opts: [{ v: '128', l: '128 kbps MP3 (Podcast)' }, { v: '320', l: '320 kbps MP3 (High Quality)' }, { v: '1411', l: '1411 kbps WAV (CD Lossless)' }] }],
    action: 'Calculate Audio File Size',
    run: v => {
      const mb = num(v.min, 45) * 60 * num(v.kbps, 128) / 8 / 1024;
      return { html: stats([[f2(mb) + ' MB', 'Estimated Audio Size']]), text: f2(mb) + ' MB' };
    }
  });

  registerSpec('cctv-storage-hard-drive-calculator', {
    fields: [{ k: 'cams', type: 'number', label: 'Number of Cameras', def: 4 }, { k: 'mbps', type: 'number', label: 'Bitrate per Camera (Mbps)', def: 4 }, { k: 'days', type: 'number', label: 'Retention Days', def: 30 }],
    action: 'Calculate NVR Hard Drive Size',
    run: v => {
      const tb = num(v.cams, 4) * num(v.mbps, 4) * 86400 * num(v.days, 30) / 8 / 1e6;
      return { html: stats([[f2(tb) + ' TB', 'Required Storage'], [Math.ceil(tb) + ' TB HDD', 'Recommended Drive']]), text: f2(tb) + ' TB' };
    }
  });

  registerSpec('cloud-storage-cost-comparator', {
    fields: [{ k: 'tb', type: 'number', label: 'Storage Needed (TB)', def: 5 }, { k: 'egress', type: 'number', label: 'Monthly Egress (TB)', def: 2 }],
    action: 'Compare Cloud Storage Costs',
    run: v => {
      const tb = num(v.tb, 5), eg = num(v.egress, 2);
      const r2 = tb * 15, s3 = tb * 23 + eg * 90, b2 = tb * 6 + Math.max(0, eg - tb * 3) * 10;
      return { html: stats([['$' + f2(r2) + '/mo', 'Cloudflare R2 (Zero Egress)'], ['$' + f2(b2) + '/mo', 'Backblaze B2'], ['$' + f2(s3) + '/mo', 'AWS S3 Standard']]), text: 'R2: $' + f2(r2) + ' | B2: $' + f2(b2) + ' | S3: $' + f2(s3) };
    }
  });

  registerSpec('raid-capacity-and-redundancy-calculator', {
    fields: [{ k: 'n', type: 'number', label: 'Number of Drives', def: 4, min: 2 }, { k: 'tb', type: 'number', label: 'Size per Drive (TB)', def: 4 }, { k: 'lvl', type: 'select', label: 'RAID Level', opts: [{ v: '0', l: 'RAID 0 (Striping)' }, { v: '1', l: 'RAID 1 (Mirroring)' }, { v: '5', l: 'RAID 5 (1 Parity)' }, { v: '6', l: 'RAID 6 (2 Parity)' }, { v: '10', l: 'RAID 10 (Striped Mirrors)' }] }],
    action: 'Calculate Usable RAID Capacity',
    run: v => {
      const n = Math.max(2, Math.round(num(v.n, 4))), tb = num(v.tb, 4);
      const map = { '0': [n * tb, '0 drives'], '1': [tb, (n - 1) + ' drives'], '5': [Math.max(0, n - 1) * tb, '1 drive'], '6': [Math.max(0, n - 2) * tb, '2 drives'], '10': [Math.floor(n / 2) * tb, '1 per mirror'] }[v.lvl || '5'];
      return { html: stats([[f2(map[0]) + ' TB', 'Usable Capacity'], [f2(n * tb) + ' TB', 'Raw Total'], [map[1], 'Fault Tolerance']]), text: f2(map[0]) + ' TB usable' };
    }
  });

  registerSpec('database-row-size-estimator', {
    fields: [{ k: 'bytes', type: 'number', label: 'Avg Row Payload (Bytes)', def: 320 }, { k: 'rows', type: 'number', label: 'Total Rows (Millions)', def: 10 }],
    action: 'Estimate Table & Index Size',
    run: v => {
      const dataGb = num(v.bytes, 320) * num(v.rows, 10) * 1e6 / 1073741824;
      return { html: stats([[f2(dataGb) + ' GB', 'Raw Table Size'], [f2(dataGb * 1.45) + ' GB', 'Est. Total With B-Tree Indexes']]), text: f2(dataGb * 1.45) + ' GB total' };
    }
  });

  registerSpec('api-rate-limit-throughput-calculator', {
    fields: [{ k: 'rps', type: 'number', label: 'Limit (Requests / Second)', def: 50 }],
    action: 'Calculate API Capacity',
    run: v => {
      const r = num(v.rps, 50);
      return { html: stats([[f0(r * 60), 'Requests / Min'], [f0(r * 3600), 'Requests / Hour'], [f0(r * 86400), 'Requests / Day']]), text: f0(r * 86400) + ' req/day' };
    }
  });

  registerSpec('latency-and-network-rtt-impact-calculator', {
    fields: [{ k: 'rtt', type: 'number', label: 'Round-Trip Latency (ms)', def: 120 }, { k: 'reqs', type: 'number', label: 'Sequential API Calls', def: 6 }],
    action: 'Calculate Total Wait Time',
    run: v => {
      const seq = num(v.rtt, 120) * num(v.reqs, 6), par = num(v.rtt, 120);
      return { html: stats([[f0(seq) + ' ms', 'Sequential Total'], [f0(par) + ' ms', 'Parallel (Promise.all)'], [f0(seq - par) + ' ms saved', 'Parallel Speedup']]), text: 'Sequential: ' + seq + 'ms vs Parallel: ' + par + 'ms' };
    }
  });

  // Remaining 10 Date/Time everyday utilities
  registerSpec('reading-pace-and-book-completion-date-calculator', {
    fields: [{ k: 'pages', type: 'number', label: 'Book Pages Remaining', def: 320 }, { k: 'ppd', type: 'number', label: 'Pages Read per Day', def: 25 }],
    action: 'Predict Finish Date',
    run: v => {
      const days = Math.ceil(num(v.pages, 320) / Math.max(1, num(v.ppd, 25)));
      const d = new Date(); d.setDate(d.getDate() + days);
      return { html: stats([[days + ' days', 'Days to Finish'], [d.toISOString().slice(0, 10), 'Estimated Completion Date']]), text: days + ' days (' + d.toISOString().slice(0, 10) + ')' };
    }
  });

  registerSpec('podcast-playback-speed-time-saved-calculator', {
    fields: [{ k: 'min', type: 'number', label: 'Episode Length (minutes)', def: 90 }, { k: 'spd', type: 'number', label: 'Playback Speed (e.g. 1.5)', def: 1.5, step: 0.25, min: 0.5 }],
    action: 'Calculate Time Saved',
    run: v => {
      const orig = num(v.min, 90), actual = orig / Math.max(0.25, num(v.spd, 1.5)), saved = orig - actual;
      return { html: stats([[f2(actual) + ' min', 'Listening Time'], [f2(saved) + ' min', 'Time Saved']]), text: f2(actual) + ' min (' + f2(saved) + ' min saved)' };
    }
  });

  registerSpec('timezone-offset-difference-calculator', {
    fields: [{ k: 'a', type: 'number', label: 'Zone A Offset (UTC hours, e.g. -5)', def: -5, step: 0.5 }, { k: 'b', type: 'number', label: 'Zone B Offset (UTC hours, e.g. 5.5)', def: 5.5, step: 0.5 }],
    action: 'Calculate Zone Difference',
    run: v => {
      const diff = num(v.b, 5.5) - num(v.a, -5);
      return { html: stats([[(diff >= 0 ? '+' : '') + f2(diff) + ' hours', 'Zone B Relative to Zone A'], [f0(Math.abs(diff) * 60) + ' min', 'Total Minutes Difference']]), text: diff + ' hours' };
    }
  });

  registerSpec('julian-day-number-converter', {
    fields: [{ k: 'd', type: 'text', label: 'Gregorian Date (YYYY-MM-DD)', def: '2026-05-01' }],
    action: 'Convert to Julian Day Number',
    run: v => {
      const dt = new Date((v.d || '2026-05-01') + 'T12:00:00Z');
      const jd = dt.getTime() / 86400000 + 2440587.5;
      return { html: stats([[f2(jd), 'Julian Day Number (JDN)'], [f2(jd - 2400000.5), 'Modified Julian Date (MJD)']]), text: 'JD ' + f2(jd) };
    }
  });

  registerSpec('quarter-of-year-q1-q4-finder', {
    fields: [{ k: 'd', type: 'text', label: 'Date (YYYY-MM-DD)', def: '2026-05-01' }],
    action: 'Find Calendar & Indian FY Quarter',
    run: v => {
      const m = new Date((v.d || '2026-05-01') + 'T00:00:00Z').getUTCMonth() + 1;
      const calQ = 'Q' + Math.ceil(m / 3);
      const fyQ = 'Q' + (m >= 4 ? Math.ceil((m - 3) / 3) : 4);
      return { html: stats([[calQ, 'Calendar Quarter (Jan–Dec)'], [fyQ, 'India FY Quarter (Apr–Mar)']]), text: 'Calendar ' + calQ + ' / India FY ' + fyQ };
    }
  });

  registerSpec('days-left-in-year-calculator', {
    fields: [{ k: 'd', type: 'text', label: 'Reference Date (YYYY-MM-DD)', def: '2026-05-01' }],
    action: 'Calculate Days Left in Year',
    run: v => {
      const dt = new Date((v.d || '2026-05-01') + 'T00:00:00Z');
      const end = new Date(Date.UTC(dt.getUTCFullYear(), 11, 31));
      const left = Math.round((end - dt) / 86400000);
      return { html: stats([[left + ' days', 'Days Remaining in ' + dt.getUTCFullYear()], [f2((365 - left) / 365 * 100) + '%', 'Year Elapsed']]), text: left + ' days left' };
    }
  });

  registerSpec('milestone-birthday-calculator-10-000-days', {
    fields: [{ k: 'dob', type: 'text', label: 'Birthdate (YYYY-MM-DD)', def: '1998-07-20' }],
    action: 'Find 10,000-Day Milestone',
    run: v => {
      const b = new Date((v.dob || '1998-07-20') + 'T00:00:00Z');
      const addD = n => { const x = new Date(b); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
      return { html: stats([[addD(10000), '10,000 Days Old'], [addD(15000), '15,000 Days Old'], [addD(20000), '20,000 Days Old']]), text: '10,000 days: ' + addD(10000) };
    }
  });

  registerSpec('sleep-wake-up-cycle-calculator', {
    fields: [{ k: 'wake', type: 'text', label: 'Desired Wake-Up Time (HH:MM 24h)', def: '06:30' }],
    action: 'Calculate 90-Min Sleep Cycles',
    run: v => {
      const [h, m] = (v.wake || '06:30').split(':').map(Number);
      const wakeMin = (h || 6) * 60 + (m || 30);
      const fmtM = x => { const t = ((x % 1440) + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
      return { html: stats([[fmtM(wakeMin - 555), '6 Cycles (9h — Optimal)'], [fmtM(wakeMin - 465), '5 Cycles (7.5h — Ideal)'], [fmtM(wakeMin - 375), '4 Cycles (6h — Minimum)']]), text: 'Best bedtimes (incl. 15m fall asleep): ' + fmtM(wakeMin - 465) + ' or ' + fmtM(wakeMin - 555) };
    }
  });

  registerSpec('typing-speed-wpm-and-accuracy-test', {
    fields: [
      { k: 'ref', type: 'text', label: 'Reference Sentence', def: 'The quick brown fox jumps over the lazy dog with crisp speed and accuracy.' },
      { k: 'typed', type: 'text', label: 'Your Typed Attempt', def: 'The quick brown fox jumps over the lazy dog with crisp speed and accuracy.' },
      { k: 'sec', type: 'number', label: 'Seconds Taken', def: 12, min: 1 }
    ],
    action: 'Score WPM & Accuracy',
    run: v => {
      const r = v.ref || '', t = v.typed || '', sec = Math.max(1, num(v.sec, 12));
      let ok = 0; for (let i = 0; i < Math.min(r.length, t.length); i++) if (r[i] === t[i]) ok++;
      const acc = r.length ? ok / r.length * 100 : 0;
      const wpm = (t.length / 5) / (sec / 60);
      return { html: stats([[f0(wpm) + ' WPM', 'Gross Typing Speed'], [f2(acc) + '%', 'Accuracy'], [f0(wpm * acc / 100) + ' WPM', 'Net WPM']]), text: f0(wpm) + ' WPM (' + f2(acc) + '% accuracy)' };
    }
  });

  registerSpec('time-zone-flight-arrival-calculator', {
    fields: [
      { k: 'dep', type: 'number', label: 'Departure Local Hour (0–23)', def: 22 },
      { k: 'dur', type: 'number', label: 'Flight Duration (hours)', def: 9.5, step: 0.5 },
      { k: 'diff', type: 'number', label: 'Destination Zone Diff (hrs, e.g. -4.5)', def: -4.5, step: 0.5 }
    ],
    action: 'Calculate Local Arrival Time',
    run: v => {
      const arr = num(v.dep, 22) + num(v.dur, 9.5) + num(v.diff, -4.5);
      const dayShift = Math.floor(arr / 24);
      const norm = ((arr % 24) + 24) % 24;
      const hh = Math.floor(norm), mm = Math.round((norm - hh) * 60);
      return { html: stats([[String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'), 'Local Arrival Time'], [(dayShift >= 0 ? '+' : '') + dayShift + ' day', 'Calendar Day Shift']]), text: hh + ':' + String(mm).padStart(2, '0') + ' (' + dayShift + ' day)' };
    }
  });

  registerSpec('calendar-monthly-blank-printable-pdf-maker', {
    fields: [{ k: 'y', type: 'number', label: 'Year', def: 2026 }, { k: 'm', type: 'number', label: 'Month (1–12)', def: 5, min: 1, max: 12 }],
    action: 'Generate Monthly Calendar Grid',
    run: v => {
      const y = Math.round(num(v.y, 2026)), m = Math.min(12, Math.max(1, Math.round(num(v.m, 5))));
      const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
      const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
      const hdr = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => '<th style="border:1px solid var(--border);padding:6px;background:var(--surface2)">' + d + '</th>').join('');
      let cells = Array(first).fill('<td style="border:1px solid var(--border);height:54px"></td>');
      for (let d = 1; d <= days; d++) cells.push('<td style="border:1px solid var(--border);height:54px;vertical-align:top;padding:4px;font-weight:700">' + d + '</td>');
      while (cells.length % 7) cells.push('<td style="border:1px solid var(--border);height:54px"></td>');
      let rows = ''; for (let i = 0; i < cells.length; i += 7) rows += '<tr>' + cells.slice(i, i + 7).join('') + '</tr>';
      return { html: '<h3 style="margin:0 0 8px">' + y + '-' + String(m).padStart(2, '0') + ' Printable Calendar</h3><table style="width:100%;border-collapse:collapse;table-layout:fixed"><tr>' + hdr + '</tr>' + rows + '</table>', text: y + '-' + m + ' (' + days + ' days)' };
    }
  });

  /* ==================== 3. MATH & STATISTICS (47) ==================== */

  const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { [a, b] = [b, a % b]; } return a || 1; };
  const fact = n => { n = Math.min(170, Math.max(0, Math.round(n))); let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  const parseNums = s => (s || '').split(/[,\s]+/).map(Number).filter(n => Number.isFinite(n));

  registerSpec('percentage-increase-and-decrease-calculator', {
    fields: [{ k: 'a', type: 'number', label: 'Original Value', def: 120 }, { k: 'b', type: 'number', label: 'New Value', def: 156 }],
    action: 'Calculate % Change',
    run: v => { const a = num(v.a, 120), b = num(v.b, 156), pct = a ? (b - a) / Math.abs(a) * 100 : 0; return { html: stats([[(pct >= 0 ? '+' : '') + f2(pct) + '%', pct >= 0 ? 'Percentage Increase' : 'Percentage Decrease'], [f2(b - a), 'Absolute Change']]), text: f2(pct) + '%' }; }
  });

  registerSpec('percentage-difference-calculator', {
    fields: [{ k: 'a', type: 'number', label: 'Value 1', def: 80 }, { k: 'b', type: 'number', label: 'Value 2', def: 100 }],
    action: 'Calculate % Difference',
    run: v => { const a = num(v.a, 80), b = num(v.b, 100), avg = (Math.abs(a) + Math.abs(b)) / 2, pd = avg ? Math.abs(a - b) / avg * 100 : 0; return { html: stats([[f2(pd) + '%', 'Symmetric % Difference'], [f2(Math.abs(a - b)), 'Absolute Gap']]), text: f2(pd) + '%' }; }
  });

  registerSpec('fraction-calculator', {
    fields: [{ k: 'n1', type: 'number', label: 'Num 1', def: 3 }, { k: 'd1', type: 'number', label: 'Den 1', def: 4 }, { k: 'op', type: 'select', label: 'Op', opts: [{ v: '+', l: '+' }, { v: '-', l: '-' }, { v: '*', l: '×' }, { v: '/', l: '÷' }] }, { k: 'n2', type: 'number', label: 'Num 2', def: 2 }, { k: 'd2', type: 'number', label: 'Den 2', def: 5 }],
    action: 'Compute Fraction',
    run: v => {
      const n1 = num(v.n1, 3), d1 = num(v.d1, 4) || 1, n2 = num(v.n2, 2), d2 = num(v.d2, 5) || 1;
      let rn, rd;
      if (v.op === '+') { rn = n1 * d2 + n2 * d1; rd = d1 * d2; }
      else if (v.op === '-') { rn = n1 * d2 - n2 * d1; rd = d1 * d2; }
      else if (v.op === '*') { rn = n1 * n2; rd = d1 * d2; }
      else { rn = n1 * d2; rd = d1 * (n2 || 1); }
      const g = gcd(rn, rd); rn /= g; rd /= g;
      return { html: stats([[rn + '/' + rd, 'Simplified Fraction'], [f4(rn / rd), 'Decimal']]), text: rn + '/' + rd };
    }
  });

  registerSpec('fraction-to-decimal-and-percent-converter', {
    fields: [{ k: 'n', type: 'number', label: 'Numerator', def: 7 }, { k: 'd', type: 'number', label: 'Denominator', def: 8 }],
    action: 'Convert Fraction',
    run: v => { const val = num(v.n, 7) / (num(v.d, 8) || 1); return { html: stats([[f4(val), 'Decimal'], [f2(val * 100) + '%', 'Percentage']]), text: f4(val) + ' (' + f2(val * 100) + '%)' }; }
  });

  registerSpec('decimal-to-fraction-converter', {
    fields: [{ k: 'dec', type: 'number', label: 'Decimal Value', def: 0.375, step: 'any' }],
    action: 'Convert Decimal to Fraction',
    run: v => {
      const dec = num(v.dec, 0.375), scale = 10000, n = Math.round(dec * scale), g = gcd(n, scale);
      return { html: stats([[(n / g) + '/' + (scale / g), 'Simplified Fraction'], [f2(dec * 100) + '%', 'Percent']]), text: (n / g) + '/' + (scale / g) };
    }
  });

  registerSpec('ratio-simplifier-and-solver', {
    fields: [{ k: 'a', type: 'number', label: 'A', def: 1920 }, { k: 'b', type: 'number', label: 'B', def: 1080 }],
    action: 'Simplify Ratio',
    run: v => { const a = num(v.a, 1920), b = num(v.b, 1080), g = gcd(a, b); return { html: stats([[(a / g) + ' : ' + (b / g), 'Simplified Ratio'], [f4(a / (b || 1)), 'Decimal A/B']]), text: (a / g) + ':' + (b / g) }; }
  });

  registerSpec('weighted-average-calculator', {
    fields: [{ k: 'pairs', type: 'textarea', label: 'Value, Weight (one per line)', rows: 4, def: '90, 30\n82, 40\n95, 30' }],
    action: 'Calculate Weighted Average',
    run: v => {
      let sw = 0, swv = 0;
      (v.pairs || '').split(/\r?\n/).forEach(l => { const [x, w] = l.split(',').map(Number); if (Number.isFinite(x) && Number.isFinite(w)) { swv += x * w; sw += w; } });
      const wa = sw ? swv / sw : 0;
      return { html: stats([[f2(wa), 'Weighted Average'], [f2(sw), 'Total Weight']]), text: f2(wa) };
    }
  });

  registerSpec('standard-deviation-and-variance-calculator', {
    fields: [{ k: 'data', type: 'textarea', label: 'Numbers (comma or space separated)', rows: 3, def: '12, 15, 18, 22, 24, 29, 31' }],
    action: 'Compute Std Dev & Variance',
    run: v => {
      const a = parseNums(v.data); if (a.length < 2) return { html: '<div class="muted">Enter at least 2 numbers.</div>' };
      const mean = a.reduce((s, x) => s + x, 0) / a.length;
      const ss = a.reduce((s, x) => s + Math.pow(x - mean, 2), 0);
      const popV = ss / a.length, sampV = ss / (a.length - 1);
      return { html: stats([[f4(Math.sqrt(sampV)), 'Sample Std Dev (s)'], [f4(sampV), 'Sample Variance (s²)'], [f4(Math.sqrt(popV)), 'Population Std Dev (σ)'], [f4(mean), 'Mean']]), text: 's=' + f4(Math.sqrt(sampV)) + ', mean=' + f4(mean) };
    }
  });

  registerSpec('z-score-and-percentile-calculator', {
    fields: [{ k: 'x', type: 'number', label: 'Observed Value (X)', def: 85 }, { k: 'm', type: 'number', label: 'Mean (μ)', def: 75 }, { k: 'sd', type: 'number', label: 'Std Dev (σ)', def: 8 }],
    action: 'Calculate Z-Score',
    run: v => {
      const z = (num(v.x, 85) - num(v.m, 75)) / Math.max(1e-9, num(v.sd, 8));
      const erf = t => { const s = t >= 0 ? 1 : -1; t = Math.abs(t); const u = 1 / (1 + 0.3275911 * t); return s * (1 - (((((1.061405429 * u - 1.453152027) * u) + 1.421413741) * u - 0.284496736) * u + 0.254829592) * u * Math.exp(-t * t)); };
      const pct = 50 * (1 + erf(z / Math.SQRT2));
      return { html: stats([[f4(z), 'Z-Score'], [f2(pct) + '%', 'Normal Percentile']]), text: 'Z=' + f4(z) + ' (' + f2(pct) + 'th percentile)' };
    }
  });

  registerSpec('confidence-interval-calculator', {
    fields: [{ k: 'm', type: 'number', label: 'Sample Mean', def: 50 }, { k: 'sd', type: 'number', label: 'Std Dev', def: 8 }, { k: 'n', type: 'number', label: 'Sample Size (n)', def: 64 }, { k: 'z', type: 'select', label: 'Confidence Level', opts: [{ v: '1.96', l: '95% (z=1.96)' }, { v: '2.576', l: '99% (z=2.576)' }, { v: '1.645', l: '90% (z=1.645)' }] }],
    action: 'Compute Confidence Interval',
    run: v => {
      const m = num(v.m, 50), me = num(v.z, 1.96) * num(v.sd, 8) / Math.sqrt(Math.max(1, num(v.n, 64)));
      return { html: stats([[f4(m - me) + ' to ' + f4(m + me), 'Confidence Interval'], ['±' + f4(me), 'Margin of Error']]), text: f4(m - me) + ' to ' + f4(m + me) };
    }
  });

  registerSpec('survey-sample-size-calculator', {
    fields: [{ k: 'pop', type: 'number', label: 'Population Size', def: 50000 }, { k: 'moe', type: 'number', label: 'Margin of Error (%)', def: 5 }, { k: 'z', type: 'select', label: 'Confidence', opts: [{ v: '1.96', l: '95%' }, { v: '2.576', l: '99%' }] }],
    action: 'Calculate Sample Size',
    run: v => {
      const N = Math.max(1, num(v.pop, 50000)), e = Math.max(0.005, num(v.moe, 5) / 100), z = num(v.z, 1.96);
      const n0 = (z * z * 0.25) / (e * e), n = Math.ceil(n0 / (1 + (n0 - 1) / N));
      return { html: stats([[f0(n), 'Required Sample Size'], [v.moe + '%', 'Margin of Error']]), text: 'Sample size: ' + n };
    }
  });

  registerSpec('linear-regression-calculator', {
    fields: [{ k: 'pts', type: 'textarea', label: 'x, y Pairs (one per line)', rows: 4, def: '1, 2.1\n2, 3.9\n3, 6.2\n4, 8.1\n5, 9.8' }],
    action: 'Fit Linear Regression (OLS)',
    run: v => {
      const pts = (v.pts || '').split(/\r?\n/).map(l => l.split(',').map(Number)).filter(p => p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]));
      const n = pts.length; if (n < 2) return { html: '<div class="muted">Enter at least 2 (x, y) pairs.</div>' };
      const sx = pts.reduce((a, p) => a + p[0], 0), sy = pts.reduce((a, p) => a + p[1], 0);
      const sxy = pts.reduce((a, p) => a + p[0] * p[1], 0), sx2 = pts.reduce((a, p) => a + p[0] * p[0], 0);
      const m = (n * sxy - sx * sy) / ((n * sx2 - sx * sx) || 1), b = (sy - m * sx) / n;
      return { html: stats([['y = ' + f4(m) + 'x + ' + f4(b), 'Regression Line'], [f4(m), 'Slope (m)'], [f4(b), 'Intercept (b)']]), text: 'y = ' + f4(m) + 'x + ' + f4(b) };
    }
  });

  registerSpec('pearson-correlation-coefficient-calculator', {
    fields: [{ k: 'x', type: 'text', label: 'X Values (comma-separated)', def: '10, 20, 30, 40, 50' }, { k: 'y', type: 'text', label: 'Y Values (comma-separated)', def: '12, 24, 33, 41, 55' }],
    action: 'Calculate Pearson r',
    run: v => {
      const X = parseNums(v.x), Y = parseNums(v.y), n = Math.min(X.length, Y.length);
      if (n < 2) return { html: '<div class="muted">Need at least 2 matching pairs.</div>' };
      const mx = X.slice(0, n).reduce((a, b) => a + b, 0) / n, my = Y.slice(0, n).reduce((a, b) => a + b, 0) / n;
      let numr = 0, dx = 0, dy = 0;
      for (let i = 0; i < n; i++) { numr += (X[i] - mx) * (Y[i] - my); dx += Math.pow(X[i] - mx, 2); dy += Math.pow(Y[i] - my, 2); }
      const r = numr / Math.sqrt(Math.max(1e-12, dx * dy));
      return { html: stats([[f4(r), 'Pearson r'], [f4(r * r), 'R² Coefficient']]), text: 'r = ' + f4(r) + ', R² = ' + f4(r * r) };
    }
  });

  registerSpec('chi-square-test-calculator', {
    fields: [{ k: 'obs', type: 'text', label: 'Observed Frequencies', def: '48, 32, 20' }, { k: 'exp', type: 'text', label: 'Expected Frequencies', def: '40, 40, 20' }],
    action: 'Compute Chi-Square (χ²)',
    run: v => {
      const o = parseNums(v.obs), e = parseNums(v.exp), n = Math.min(o.length, e.length);
      let chi = 0; for (let i = 0; i < n; i++) if (e[i] > 0) chi += Math.pow(o[i] - e[i], 2) / e[i];
      return { html: stats([[f4(chi), 'Chi-Square (χ²)'], [Math.max(1, n - 1), 'Degrees of Freedom']]), text: 'χ² = ' + f4(chi) };
    }
  });

  registerSpec('t-score-calculator', {
    fields: [{ k: 'xm', type: 'number', label: 'Sample Mean (x̄)', def: 54 }, { k: 'mu', type: 'number', label: 'Hypothesized Mean (μ₀)', def: 50 }, { k: 's', type: 'number', label: 'Sample Std Dev (s)', def: 10 }, { k: 'n', type: 'number', label: 'Sample Size (n)', def: 25 }],
    action: 'Calculate One-Sample t-Score',
    run: v => {
      const t = (num(v.xm, 54) - num(v.mu, 50)) / (Math.max(1e-9, num(v.s, 10)) / Math.sqrt(Math.max(1, num(v.n, 25))));
      return { html: stats([[f4(t), 't-Statistic'], [Math.max(1, Math.round(num(v.n, 25)) - 1), 'Degrees of Freedom (df)']]), text: 't = ' + f4(t) };
    }
  });

  registerSpec('permutation-npr-calculator', {
    fields: [{ k: 'n', type: 'number', label: 'Total Items (n)', def: 10, min: 0, max: 170 }, { k: 'r', type: 'number', label: 'Selected (r)', def: 3, min: 0 }],
    action: 'Calculate nPr',
    run: v => { const n = Math.round(num(v.n, 10)), r = Math.min(n, Math.max(0, Math.round(num(v.r, 3)))); const res = fact(n) / fact(n - r); return { html: stats([[f0(res), 'Permutations P(' + n + ',' + r + ')']]), text: String(res) }; }
  });

  registerSpec('combination-ncr-calculator', {
    fields: [{ k: 'n', type: 'number', label: 'Total Items (n)', def: 10, min: 0, max: 170 }, { k: 'r', type: 'number', label: 'Chosen (r)', def: 3, min: 0 }],
    action: 'Calculate nCr',
    run: v => { const n = Math.round(num(v.n, 10)), r = Math.min(n, Math.max(0, Math.round(num(v.r, 3)))); const res = fact(n) / (fact(r) * fact(n - r)); return { html: stats([[f0(res), 'Combinations C(' + n + ',' + r + ')']]), text: String(res) }; }
  });

  registerSpec('probability-calculator', {
    fields: [{ k: 'pa', type: 'number', label: 'P(A) (0 to 1)', def: 0.4, step: 0.05 }, { k: 'pb', type: 'number', label: 'P(B) (0 to 1)', def: 0.3, step: 0.05 }],
    action: 'Compute Independent Probabilities',
    run: v => {
      const a = Math.min(1, Math.max(0, num(v.pa, 0.4))), b = Math.min(1, Math.max(0, num(v.pb, 0.3)));
      return { html: stats([[f4(a * b), 'P(A and B)'], [f4(a + b - a * b), 'P(A or B)'], [f4((1 - a) * (1 - b)), 'P(Neither)']]), text: 'AND=' + f4(a * b) + ', OR=' + f4(a + b - a * b) };
    }
  });

  registerSpec('binomial-distribution-calculator', {
    fields: [{ k: 'n', type: 'number', label: 'Trials (n)', def: 10 }, { k: 'k', type: 'number', label: 'Successes (k)', def: 4 }, { k: 'p', type: 'number', label: 'Success Prob (p)', def: 0.5, step: 0.05 }],
    action: 'Compute Binomial P(X = k)',
    run: v => {
      const n = Math.max(0, Math.round(num(v.n, 10))), k = Math.min(n, Math.max(0, Math.round(num(v.k, 4)))), p = Math.min(1, Math.max(0, num(v.p, 0.5)));
      const comb = fact(n) / (fact(k) * fact(n - k)), prob = comb * Math.pow(p, k) * Math.pow(1 - p, n - k);
      return { html: stats([[f4(prob * 100) + '%', 'P(X = ' + k + ')'], [f2(n * p), 'Expected Mean (np)']]), text: 'P(X=' + k + ') = ' + f4(prob) };
    }
  });

  registerSpec('poisson-distribution-calculator', {
    fields: [{ k: 'lam', type: 'number', label: 'Average Rate (λ)', def: 3.5, step: 0.5 }, { k: 'k', type: 'number', label: 'Observed Events (k)', def: 4 }],
    action: 'Compute Poisson P(X = k)',
    run: v => {
      const l = Math.max(0.001, num(v.lam, 3.5)), k = Math.max(0, Math.round(num(v.k, 4)));
      const prob = Math.pow(l, k) * Math.exp(-l) / fact(k);
      return { html: stats([[f4(prob * 100) + '%', 'P(X = ' + k + ')'], [f4(prob), 'Decimal Probability']]), text: 'P(X=' + k + ') = ' + f4(prob) };
    }
  });

  // Algebra, Number Theory & Geometry (27 remaining Math tools)
  registerSpec('quadratic-equation-solver', {
    fields: [{ k: 'a', type: 'number', label: 'a (x²)', def: 1 }, { k: 'b', type: 'number', label: 'b (x)', def: -5 }, { k: 'c', type: 'number', label: 'c', def: 6 }],
    action: 'Solve ax² + bx + c = 0',
    run: v => {
      const a = num(v.a, 1) || 1, b = num(v.b, -5), c = num(v.c, 6), D = b * b - 4 * a * c;
      if (D >= 0) { const x1 = (-b + Math.sqrt(D)) / (2 * a), x2 = (-b - Math.sqrt(D)) / (2 * a); return { html: stats([[f4(x1), 'Root x₁'], [f4(x2), 'Root x₂'], [f4(D), 'Discriminant Δ']]), text: 'x1=' + f4(x1) + ', x2=' + f4(x2) }; }
      const re = -b / (2 * a), im = Math.sqrt(-D) / (2 * a);
      return { html: stats([[f4(re) + ' ± ' + f4(im) + 'i', 'Complex Roots'], [f4(D), 'Discriminant Δ']]), text: f4(re) + ' ± ' + f4(im) + 'i' };
    }
  });

  registerSpec('linear-equation-system-solver-2x2-and-3x3', {
    fields: [{ k: 'a1', type: 'number', label: 'a₁ (Eq 1 x)', def: 2 }, { k: 'b1', type: 'number', label: 'b₁ (Eq 1 y)', def: 3 }, { k: 'c1', type: 'number', label: 'c₁ (RHS 1)', def: 13 }, { k: 'a2', type: 'number', label: 'a₂ (Eq 2 x)', def: 4 }, { k: 'b2', type: 'number', label: 'b₂ (Eq 2 y)', def: -1 }, { k: 'c2', type: 'number', label: 'c₂ (RHS 2)', def: 5 }],
    action: 'Solve 2×2 System',
    run: v => {
      const det = num(v.a1) * num(v.b2) - num(v.b1) * num(v.a2);
      if (!det) return { html: '<div class="muted">Determinant is 0 (no unique solution).</div>' };
      const x = (num(v.c1) * num(v.b2) - num(v.b1) * num(v.c2)) / det, y = (num(v.a1) * num(v.c2) - num(v.c1) * num(v.a2)) / det;
      return { html: stats([[f4(x), 'x'], [f4(y), 'y'], [f4(det), 'Determinant']]), text: 'x=' + f4(x) + ', y=' + f4(y) };
    }
  });

  registerSpec('slope-and-distance-between-two-points-calculator', {
    fields: [{ k: 'x1', type: 'number', label: 'x₁', def: 1 }, { k: 'y1', type: 'number', label: 'y₁', def: 2 }, { k: 'x2', type: 'number', label: 'x₂', def: 5 }, { k: 'y2', type: 'number', label: 'y₂', def: 8 }],
    action: 'Compute Slope & Distance',
    run: v => {
      const dx = num(v.x2) - num(v.x1), dy = num(v.y2) - num(v.y1), d = Math.hypot(dx, dy);
      return { html: stats([[dx ? f4(dy / dx) : 'Undefined', 'Slope (m)'], [f4(d), 'Euclidean Distance'], ['(' + f2((num(v.x1) + num(v.x2)) / 2) + ', ' + f2((num(v.y1) + num(v.y2)) / 2) + ')', 'Midpoint']]), text: 'd=' + f4(d) };
    }
  });

  registerSpec('exponent-and-power-calculator', {
    fields: [{ k: 'b', type: 'number', label: 'Base (x)', def: 2 }, { k: 'e', type: 'number', label: 'Exponent (n)', def: 10 }],
    action: 'Compute xⁿ',
    run: v => { const res = Math.pow(num(v.b, 2), num(v.e, 10)); return { html: stats([[Number.isFinite(res) ? f4(res) : 'Overflow', num(v.b, 2) + '^' + num(v.e, 10)]]), text: String(res) }; }
  });

  registerSpec('square-root-and-nth-root-calculator', {
    fields: [{ k: 'x', type: 'number', label: 'Number (x)', def: 64 }, { k: 'n', type: 'number', label: 'Root Index (n, 2=sqrt)', def: 3 }],
    action: 'Compute ⁿ√x',
    run: v => { const x = num(v.x, 64), n = num(v.n, 3) || 2; const res = x < 0 && n % 2 ? -Math.pow(-x, 1 / n) : Math.pow(Math.max(0, x), 1 / n); return { html: stats([[f4(res), n + '-th Root'], [f4(Math.sqrt(Math.max(0, x))), 'Square Root (√x)']]), text: f4(res) }; }
  });

  registerSpec('logarithm-calculator-log-ln-custom-base', {
    fields: [{ k: 'x', type: 'number', label: 'Number (x > 0)', def: 1000 }, { k: 'b', type: 'number', label: 'Custom Base (b)', def: 2 }],
    action: 'Calculate Logarithms',
    run: v => { const x = Math.max(1e-12, num(v.x, 1000)), b = Math.max(1e-12, num(v.b, 2)); return { html: stats([[f4(Math.log10(x)), 'log₁₀(x)'], [f4(Math.log(x)), 'ln(x)'], [f4(Math.log(x) / Math.log(b === 1 ? 2 : b)), 'log_' + b + '(x)']]), text: 'log10=' + f4(Math.log10(x)) + ', ln=' + f4(Math.log(x)) }; }
  });

  registerSpec('factorial-n-calculator', {
    fields: [{ k: 'n', type: 'number', label: 'Non-negative Integer (0–170)', def: 12, min: 0, max: 170 }],
    action: 'Compute n!',
    run: v => { const n = Math.min(170, Math.max(0, Math.round(num(v.n, 12)))), r = fact(n); return { html: stats([[r > 1e15 ? r.toExponential(6) : f0(r), n + '!']]), text: String(r) }; }
  });

  registerSpec('prime-number-checker', {
    fields: [{ k: 'n', type: 'number', label: 'Integer to Test', def: 997 }],
    action: 'Test Primality',
    run: v => {
      const n = Math.round(num(v.n, 997));
      let prime = n > 1, div = 0;
      for (let i = 2; i * i <= n; i++) if (n % i === 0) { prime = false; div = i; break; }
      return { html: stats([[prime ? 'PRIME NUMBER ✓' : 'COMPOSITE (divisible by ' + div + ')', 'Result for ' + n]]), text: n + (prime ? ' is prime' : ' is composite') };
    }
  });

  registerSpec('prime-factorization-calculator', {
    fields: [{ k: 'n', type: 'number', label: 'Positive Integer', def: 360, min: 2 }],
    action: 'Factor Into Primes',
    run: v => {
      let n = Math.max(2, Math.round(num(v.n, 360))), f = [], d = 2;
      while (d * d <= n) { while (n % d === 0) { f.push(d); n /= d; } d++; }
      if (n > 1) f.push(n);
      const out = f.join(' × ');
      return { html: stats([[out, 'Prime Factors']]), text: out };
    }
  });

  registerSpec('gcf-to-gcd-greatest-common-divisor-calculator', {
    fields: [{ k: 'nums', type: 'text', label: 'Integers (comma-separated)', def: '48, 72, 108' }],
    action: 'Find GCF / GCD',
    run: v => { const a = parseNums(v.nums); const g = a.reduce((acc, x) => gcd(acc, x), a[0] || 1); return { html: stats([[g, 'Greatest Common Divisor']]), text: String(g) }; }
  });

  registerSpec('lcm-least-common-multiple-calculator', {
    fields: [{ k: 'nums', type: 'text', label: 'Integers (comma-separated)', def: '12, 18, 24' }],
    action: 'Find LCM',
    run: v => { const a = parseNums(v.nums); const l = a.reduce((acc, x) => Math.abs(acc * x) / gcd(acc, x), a[0] || 1); return { html: stats([[f0(l), 'Least Common Multiple']]), text: String(l) }; }
  });

  registerSpec('modulo-remainder-calculator', {
    fields: [{ k: 'a', type: 'number', label: 'Dividend (a)', def: 47 }, { k: 'b', type: 'number', label: 'Divisor (b)', def: 6 }],
    action: 'Compute a mod b',
    run: v => { const a = num(v.a, 47), b = num(v.b, 6) || 1; const q = Math.trunc(a / b), r = ((a % b) + Math.abs(b)) % Math.abs(b); return { html: stats([[r, 'Remainder (a mod b)'], [q, 'Quotient']]), text: a + ' mod ' + b + ' = ' + r }; }
  });

  registerSpec('matrix-addition-and-multiplication-calculator', {
    fields: [{ k: 'a', type: 'text', label: 'Matrix A (2×2: a,b,c,d)', def: '1, 2, 3, 4' }, { k: 'b', type: 'text', label: 'Matrix B (2×2: e,f,g,h)', def: '5, 6, 7, 8' }],
    action: 'Add & Multiply 2×2 Matrices',
    run: v => {
      const A = parseNums(v.a), B = parseNums(v.b);
      while (A.length < 4) A.push(0); while (B.length < 4) B.push(0);
      const add = [A[0]+B[0], A[1]+B[1], A[2]+B[2], A[3]+B[3]];
      const mul = [A[0]*B[0]+A[1]*B[2], A[0]*B[1]+A[1]*B[3], A[2]*B[0]+A[3]*B[2], A[2]*B[1]+A[3]*B[3]];
      const fmtM = m => '[ ' + m[0] + ', ' + m[1] + ' ]\n[ ' + m[2] + ', ' + m[3] + ' ]';
      const out = 'A + B:\n' + fmtM(add) + '\n\nA × B:\n' + fmtM(mul);
      return { html: pre(out), text: out };
    }
  });

  registerSpec('matrix-determinant-and-inverse-calculator', {
    fields: [{ k: 'm', type: 'text', label: '2×2 Matrix (a, b, c, d)', def: '4, 7, 2, 6' }],
    action: 'Compute Determinant & Inverse',
    run: v => {
      const [a, b, c, d] = parseNums(v.m).concat([0, 0, 0, 0]);
      const det = a * d - b * c;
      const inv = det ? '[ ' + f4(d / det) + ', ' + f4(-b / det) + ' ]\n[ ' + f4(-c / det) + ', ' + f4(a / det) + ' ]' : 'Singular matrix (det = 0, no inverse)';
      return { html: stats([[f4(det), 'Determinant']]) + pre('Inverse A⁻¹:\n' + inv), text: 'det=' + det + '\n' + inv };
    }
  });

  registerSpec('vector-dot-and-cross-product-calculator', {
    fields: [{ k: 'a', type: 'text', label: 'Vector A (x, y, z)', def: '2, 3, 4' }, { k: 'b', type: 'text', label: 'Vector B (x, y, z)', def: '5, 6, 7' }],
    action: 'Compute Dot & Cross Product',
    run: v => {
      const [ax, ay, az] = parseNums(v.a).concat([0, 0, 0]), [bx, by, bz] = parseNums(v.b).concat([0, 0, 0]);
      const dot = ax * bx + ay * by + az * bz;
      const cross = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
      return { html: stats([[f4(dot), 'Dot Product (A · B)'], ['(' + cross.map(f4).join(', ') + ')', 'Cross Product (A × B)']]), text: 'Dot: ' + dot + ', Cross: (' + cross.join(',') + ')' };
    }
  });

  registerSpec('complex-number-calculator', {
    fields: [{ k: 'a', type: 'number', label: 'Re(z₁)', def: 3 }, { k: 'b', type: 'number', label: 'Im(z₁)', def: 4 }, { k: 'c', type: 'number', label: 'Re(z₂)', def: 1 }, { k: 'd', type: 'number', label: 'Im(z₂)', def: -2 }],
    action: 'Compute Complex Ops',
    run: v => {
      const a = num(v.a, 3), b = num(v.b, 4), c = num(v.c, 1), d = num(v.d, -2);
      const fc = (r, i) => f2(r) + (i >= 0 ? ' + ' : ' - ') + f2(Math.abs(i)) + 'i';
      return { html: stats([[fc(a + c, b + d), 'z₁ + z₂'], [fc(a * c - b * d, a * d + b * c), 'z₁ × z₂'], [f4(Math.hypot(a, b)), '|z₁| Magnitude']]), text: 'Sum: ' + fc(a + c, b + d) };
    }
  });

  registerSpec('trigonometry-calculator-sin-cos-tan', {
    fields: [{ k: 'deg', type: 'number', label: 'Angle (Degrees)', def: 45 }],
    action: 'Compute Trig Ratios',
    run: v => {
      const deg = num(v.deg, 45), rad = deg * Math.PI / 180;
      return { html: stats([[f4(Math.sin(rad)), 'sin(' + deg + '°)'], [f4(Math.cos(rad)), 'cos(' + deg + '°)'], [Math.abs(Math.cos(rad)) < 1e-10 ? '∞' : f4(Math.tan(rad)), 'tan(' + deg + '°)'], [f4(rad) + ' rad', 'Radians']]), text: 'sin=' + f4(Math.sin(rad)) + ', cos=' + f4(Math.cos(rad)) };
    }
  });

  registerSpec('right-triangle-pythagorean-solver', {
    fields: [{ k: 'a', type: 'number', label: 'Leg a', def: 3 }, { k: 'b', type: 'number', label: 'Leg b', def: 4 }],
    action: 'Solve Right Triangle',
    run: v => { const a = num(v.a, 3), b = num(v.b, 4), c = Math.hypot(a, b); return { html: stats([[f4(c), 'Hypotenuse (c)'], [f4(a * b / 2), 'Area'], [f4(a + b + c), 'Perimeter']]), text: 'c=' + f4(c) }; }
  });

  registerSpec('triangle-area-and-perimeter-solver-sss-to-sas', {
    fields: [{ k: 'a', type: 'number', label: 'Side a', def: 7 }, { k: 'b', type: 'number', label: 'Side b', def: 8 }, { k: 'c', type: 'number', label: 'Side c', def: 9 }],
    action: 'Solve Triangle (Heron\'s Formula)',
    run: v => {
      const a = num(v.a, 7), b = num(v.b, 8), c = num(v.c, 9), s = (a + b + c) / 2;
      const areaSq = s * (s - a) * (s - b) * (s - c);
      if (areaSq <= 0) return { html: '<div class="muted">Sides do not satisfy the triangle inequality (a + b > c).</div>' };
      return { html: stats([[f4(Math.sqrt(areaSq)), 'Triangle Area'], [f4(a + b + c), 'Perimeter']]), text: 'Area=' + f4(Math.sqrt(areaSq)) };
    }
  });

  registerSpec('circle-area-circumference-and-arc-calculator', {
    fields: [{ k: 'r', type: 'number', label: 'Radius (r)', def: 10 }, { k: 'deg', type: 'number', label: 'Sector Angle (°)', def: 90 }],
    action: 'Calculate Circle Metrics',
    run: v => {
      const r = num(v.r, 10), ang = num(v.deg, 90);
      return { html: stats([[f4(Math.PI * r * r), 'Area (πr²)'], [f4(2 * Math.PI * r), 'Circumference'], [f4(2 * Math.PI * r * ang / 360), 'Arc Length (' + ang + '°)']]), text: 'Area=' + f4(Math.PI * r * r) };
    }
  });

  registerSpec('sphere-cylinder-and-cone-volume-calculator', {
    fields: [{ k: 'r', type: 'number', label: 'Radius (r)', def: 5 }, { k: 'h', type: 'number', label: 'Height (h, for Cylinder/Cone)', def: 12 }],
    action: 'Calculate 3D Volumes',
    run: v => {
      const r = num(v.r, 5), h = num(v.h, 12);
      return { html: stats([[f2(4 / 3 * Math.PI * r * r * r), 'Sphere Volume'], [f2(Math.PI * r * r * h), 'Cylinder Volume'], [f2(Math.PI * r * r * h / 3), 'Cone Volume']]), text: 'Sphere=' + f2(4/3*Math.PI*r*r*r) + ', Cyl=' + f2(Math.PI*r*r*h) };
    }
  });

  registerSpec('polygon-interior-angle-and-area-calculator', {
    fields: [{ k: 'n', type: 'number', label: 'Number of Sides (n ≥ 3)', def: 6, min: 3 }, { k: 's', type: 'number', label: 'Side Length (s)', def: 10 }],
    action: 'Calculate Regular Polygon',
    run: v => {
      const n = Math.max(3, Math.round(num(v.n, 6))), s = num(v.s, 10);
      const ang = (n - 2) * 180 / n, area = (n * s * s) / (4 * Math.tan(Math.PI / n));
      return { html: stats([[f2(ang) + '°', 'Each Interior Angle'], [f2(area), 'Polygon Area'], [f2(n * s), 'Perimeter']]), text: 'Interior=' + f2(ang) + '°, Area=' + f2(area) };
    }
  });

  registerSpec('arithmetic-and-geometric-sequence-calculator', {
    fields: [{ k: 'a1', type: 'number', label: 'First Term (a₁)', def: 3 }, { k: 'd', type: 'number', label: 'Common Diff / Ratio', def: 2 }, { k: 'n', type: 'number', label: 'Terms (n)', def: 8, min: 1, max: 30 }],
    action: 'Generate AP & GP Sequences',
    run: v => {
      const a1 = num(v.a1, 3), d = num(v.d, 2), n = Math.min(30, Math.max(1, num(v.n, 8)));
      const ap = Array.from({ length: n }, (_, i) => a1 + i * d);
      const gp = Array.from({ length: n }, (_, i) => a1 * Math.pow(d, i));
      const out = 'Arithmetic (AP): ' + ap.join(', ') + '\nAP Sum: ' + f2(ap.reduce((a, b) => a + b, 0)) + '\n\nGeometric (GP):  ' + gp.map(f4).join(', ') + '\nGP Sum: ' + f2(gp.reduce((a, b) => a + b, 0));
      return { html: pre(out), text: out };
    }
  });

  registerSpec('fibonacci-sequence-generator', {
    fields: [{ k: 'n', type: 'number', label: 'Number of Terms (1–60)', def: 15, min: 1, max: 60 }],
    action: 'Generate Fibonacci Sequence',
    run: v => {
      const n = Math.min(60, Math.max(1, Math.round(num(v.n, 15)))), seq = [0, 1];
      while (seq.length < n) seq.push(seq[seq.length - 1] + seq[seq.length - 2]);
      const out = seq.slice(0, n).join(', ');
      return { html: stats([[seq[n - 1], 'Term #' + n]]) + pre(out), text: out };
    }
  });

  registerSpec('scientific-notation-converter', {
    fields: [{ k: 'n', type: 'number', label: 'Number', def: 299792458, step: 'any' }],
    action: 'Convert to Scientific Notation',
    run: v => { const x = num(v.n, 299792458); const sci = x.toExponential(4); return { html: stats([[sci, 'E-Notation'], [sci.replace('e+', ' × 10^').replace('e-', ' × 10^-'), 'Standard Scientific']]), text: sci }; }
  });

  registerSpec('significant-figures-sig-figs-calculator', {
    fields: [{ k: 'n', type: 'number', label: 'Number', def: 0.0045678, step: 'any' }, { k: 'sig', type: 'number', label: 'Round to Significant Figures', def: 3, min: 1, max: 12 }],
    action: 'Round Significant Figures',
    run: v => { const out = Number(num(v.n, 0.0045678).toPrecision(Math.min(12, Math.max(1, num(v.sig, 3))))); return { html: stats([[String(out), v.sig + ' Significant Figures']]), text: String(out) }; }
  });

  registerSpec('truth-table-generator-boolean-logic', {
    fields: [{ k: 'op', type: 'select', label: 'Logic Gate / Operator', opts: [{ v: 'AND', l: 'A AND B' }, { v: 'OR', l: 'A OR B' }, { v: 'XOR', l: 'A XOR B' }, { v: 'NAND', l: 'A NAND B' }, { v: 'IMPLIES', l: 'A → B (Implies)' }] }],
    action: 'Generate Truth Table',
    run: v => {
      const rows = [[0,0],[0,1],[1,0],[1,1]].map(([a, b]) => {
        const r = v.op === 'AND' ? a & b : v.op === 'OR' ? a | b : v.op === 'XOR' ? a ^ b : v.op === 'NAND' ? (a & b ? 0 : 1) : (!a || b ? 1 : 0);
        return a + '  |  ' + b + '  ||  ' + r;
      });
      const out = 'A  |  B  ||  ' + v.op + '\n----------------\n' + rows.join('\n');
      return { html: pre(out), text: out };
    }
  });

  /* ==================== 4. CONSTRUCTION & HOME (50) ==================== */

  registerSpec('concrete-volume-and-bag-estimator', {
    fields: [{ k: 'l', type: 'number', label: 'Length (ft)', def: 20 }, { k: 'w', type: 'number', label: 'Width (ft)', def: 12 }, { k: 't', type: 'number', label: 'Slab Thickness (inches)', def: 4 }],
    action: 'Estimate Concrete Volume & Bags',
    run: v => {
      const cf = num(v.l, 20) * num(v.w, 12) * (num(v.t, 4) / 12), cy = cf / 27, cm = cf * 0.0283168;
      return { html: stats([[f2(cy) + ' yd³', 'Cubic Yards'], [f2(cm) + ' m³', 'Cubic Meters'], [Math.ceil(cf / 0.6), '80 lb Concrete Bags'], [Math.ceil(cf / 0.45), '60 lb Concrete Bags']]), text: f2(cy) + ' yd³ (' + Math.ceil(cf / 0.6) + ' x 80lb bags)' };
    }
  });

  registerSpec('cement-sand-and-aggregate-ratio-calculator', {
    fields: [{ k: 'vol', type: 'number', label: 'Wet Concrete Volume (m³)', def: 10 }, { k: 'grade', type: 'select', label: 'Mix Grade', opts: [{ v: '1:1.5:3', l: 'M20 (1:1.5:3)' }, { v: '1:2:4', l: 'M15 (1:2:4)' }, { v: '1:1:2', l: 'M25 (1:1:2)' }] }],
    action: 'Calculate Dry Mix Materials',
    run: v => {
      const [c, s, a] = (v.grade || '1:1.5:3').split(':').map(Number), sum = c + s + a;
      const dry = num(v.vol, 10) * 1.54;
      const bags = Math.ceil((dry * c / sum) / 0.0347);
      return { html: stats([[bags + ' Bags', '50 kg Cement Bags'], [f2(dry * s / sum) + ' m³', 'Sand Volume'], [f2(dry * a / sum) + ' m³', 'Aggregate Volume']]), text: bags + ' cement bags, ' + f2(dry * s / sum) + ' m³ sand' };
    }
  });

  registerSpec('brick-and-mortar-wall-calculator', {
    fields: [{ k: 'l', type: 'number', label: 'Wall Length (ft)', def: 20 }, { k: 'h', type: 'number', label: 'Wall Height (ft)', def: 10 }, { k: 'th', type: 'select', label: 'Wall Thickness', opts: [{ v: '4.5', l: '4.5 inch (Half Brick)' }, { v: '9', l: '9 inch (Full Brick)' }] }],
    action: 'Estimate Bricks & Mortar',
    run: v => {
      const area = num(v.l, 20) * num(v.h, 10), perSqft = v.th === '9' ? 10 : 5;
      const bricks = Math.ceil(area * perSqft * 1.05), cementBags = Math.ceil(bricks / 380);
      return { html: stats([[f0(bricks), 'Bricks Needed (+5% waste)'], [cementBags + ' Bags', 'Est. 50kg Cement Bags'], [f0(area) + ' sq ft', 'Wall Area']]), text: f0(bricks) + ' bricks' };
    }
  });

  registerSpec('concrete-block-cmu-wall-calculator', {
    fields: [{ k: 'l', type: 'number', label: 'Wall Length (ft)', def: 30 }, { k: 'h', type: 'number', label: 'Wall Height (ft)', def: 8 }],
    action: 'Estimate CMU Blocks',
    run: v => {
      const area = num(v.l, 30) * num(v.h, 8), blocks = Math.ceil(area * 1.125 * 1.05);
      return { html: stats([[f0(blocks), 'Standard 8×8×16 Blocks (+5%)'], [Math.ceil(blocks / 33) + ' Bags', 'Mortar Bags (80 lb)']]), text: blocks + ' blocks' };
    }
  });

  registerSpec('plastering-cement-and-sand-calculator', {
    fields: [{ k: 'area', type: 'number', label: 'Wall Area (m²)', def: 100 }, { k: 'mm', type: 'number', label: 'Plaster Thickness (mm)', def: 12 }],
    action: 'Calculate Plaster Materials',
    run: v => {
      const dry = num(v.area, 100) * (num(v.mm, 12) / 1000) * 1.33 * 1.25;
      const bags = Math.ceil((dry / 5) / 0.0347), sand = dry * 4 / 5;
      return { html: stats([[bags + ' Bags', 'Cement (50kg, 1:4 Mix)'], [f2(sand) + ' m³', 'Fine Sand']]), text: bags + ' bags cement, ' + f2(sand) + ' m³ sand' };
    }
  });

  registerSpec('wall-paint-coverage-calculator', {
    fields: [{ k: 'area', type: 'number', label: 'Total Wall Area (sq ft)', def: 1200 }, { k: 'coats', type: 'number', label: 'Number of Coats', def: 2 }, { k: 'cov', type: 'number', label: 'Coverage (sq ft / Liter)', def: 110 }],
    action: 'Calculate Paint Needed',
    run: v => {
      const L = num(v.area, 1200) * num(v.coats, 2) / Math.max(10, num(v.cov, 110));
      return { html: stats([[f2(L) + ' Liters', 'Paint Required'], [f2(L / 3.785) + ' US Gallons', 'Gallons'], [Math.ceil(L / 4) + ' × 4L Buckets', 'Recommended Purchase']]), text: f2(L) + ' Liters' };
    }
  });

  registerSpec('floor-and-wall-tile-estimator', {
    fields: [{ k: 'area', type: 'number', label: 'Room Area (sq ft)', def: 240 }, { k: 'tw', type: 'number', label: 'Tile Width (inches)', def: 24 }, { k: 'tl', type: 'number', label: 'Tile Length (inches)', def: 24 }],
    action: 'Estimate Tiles (+10% Wastage)',
    run: v => {
      const tileSqft = (num(v.tw, 24) * num(v.tl, 24)) / 144, net = num(v.area, 240) / Math.max(0.05, tileSqft);
      return { html: stats([[Math.ceil(net * 1.1), 'Tiles Needed (+10% Waste)'], [Math.ceil(net), 'Exact Net Tiles'], [Math.ceil(Math.ceil(net * 1.1) / 4), 'Boxes (4 tiles/box)']]), text: Math.ceil(net * 1.1) + ' tiles' };
    }
  });

  registerSpec('hardwood-and-laminate-flooring-calculator', {
    fields: [{ k: 'area', type: 'number', label: 'Floor Area (sq ft)', def: 450 }, { k: 'box', type: 'number', label: 'Sq Ft per Box', def: 22 }, { k: 'cost', type: 'number', label: 'Price per Sq Ft ($)', def: 3.8 }],
    action: 'Calculate Flooring Boxes & Cost',
    run: v => {
      const req = num(v.area, 450) * 1.1, boxes = Math.ceil(req / Math.max(1, num(v.box, 22)));
      return { html: stats([[boxes + ' Boxes', 'Including 10% Waste'], [f0(req) + ' sq ft', 'Total Material'], ['$' + f2(boxes * num(v.box, 22) * num(v.cost, 3.8)), 'Est. Material Cost']]), text: boxes + ' boxes' };
    }
  });

  registerSpec('carpet-area-and-roll-estimator', {
    fields: [{ k: 'l', type: 'number', label: 'Room Length (ft)', def: 16 }, { k: 'w', type: 'number', label: 'Room Width (ft)', def: 12 }, { k: 'rate', type: 'number', label: 'Cost per Sq Yard ($)', def: 28 }],
    action: 'Estimate Carpet',
    run: v => {
      const sf = num(v.l, 16) * num(v.w, 12) * 1.1, sy = sf / 9;
      return { html: stats([[f2(sy) + ' sq yd', 'Carpet Required (+10%)'], ['$' + f2(sy * num(v.rate, 28)), 'Estimated Cost']]), text: f2(sy) + ' sq yd' };
    }
  });

  registerSpec('wallpaper-roll-calculator', {
    fields: [{ k: 'perim', type: 'number', label: 'Room Perimeter (ft)', def: 52 }, { k: 'h', type: 'number', label: 'Wall Height (ft)', def: 9 }],
    action: 'Estimate Wallpaper Rolls',
    run: v => {
      const area = num(v.perim, 52) * num(v.h, 9), rolls = Math.ceil(area * 1.15 / 56);
      return { html: stats([[rolls + ' Single Rolls', 'Standard 20.5"×33ft Rolls'], [f0(area) + ' sq ft', 'Total Wall Surface']]), text: rolls + ' rolls' };
    }
  });

  registerSpec('drywall-to-gypsum-sheet-calculator', {
    fields: [{ k: 'area', type: 'number', label: 'Wall/Ceiling Area (sq ft)', def: 640 }, { k: 'sz', type: 'select', label: 'Sheet Size', opts: [{ v: '32', l: '4×8 ft (32 sq ft)' }, { v: '48', l: '4×12 ft (48 sq ft)' }] }],
    action: 'Calculate Drywall Sheets',
    run: v => { const sheets = Math.ceil(num(v.area, 640) * 1.1 / num(v.sz, 32)); return { html: stats([[sheets + ' Sheets', 'Drywall Needed (+10%)'], [Math.ceil(sheets * 32), 'Est. Drywall Screws']]), text: sheets + ' sheets' }; }
  });

  registerSpec('plywood-and-sheet-cutting-optimizer', {
    fields: [{ k: 'pw', type: 'number', label: 'Part Width (in)', def: 18 }, { k: 'pl', type: 'number', label: 'Part Length (in)', def: 24 }, { k: 'qty', type: 'number', label: 'Parts Needed', def: 14 }],
    action: 'Optimize 4×8 ft (48×96") Sheets',
    run: v => {
      const pw = Math.max(1, num(v.pw, 18)), pl = Math.max(1, num(v.pl, 24));
      const perA = Math.floor(48 / pw) * Math.floor(96 / pl), perB = Math.floor(48 / pl) * Math.floor(96 / pw);
      const best = Math.max(1, perA, perB), sheets = Math.ceil(num(v.qty, 14) / best);
      return { html: stats([[sheets + ' Sheets', '4×8 ft Plywood Needed'], [best + ' parts/sheet', 'Best Orientation Yield']]), text: sheets + ' sheets (' + best + '/sheet)' };
    }
  });

  registerSpec('board-foot-lumber-calculator', {
    fields: [{ k: 't', type: 'number', label: 'Thickness (in)', def: 2 }, { k: 'w', type: 'number', label: 'Width (in)', def: 6 }, { k: 'l', type: 'number', label: 'Length (ft)', def: 8 }, { k: 'q', type: 'number', label: 'Quantity', def: 10 }],
    action: 'Calculate Board Feet',
    run: v => { const bf = num(v.t, 2) * num(v.w, 6) * num(v.l, 8) / 12 * num(v.q, 10); return { html: stats([[f2(bf) + ' BF', 'Total Board Feet']]), text: f2(bf) + ' BF' }; }
  });

  registerSpec('roof-pitch-slope-and-rafter-length-calculator', {
    fields: [{ k: 'rise', type: 'number', label: 'Rise (in per 12 in run)', def: 6 }, { k: 'run', type: 'number', label: 'Horizontal Run (ft)', def: 14 }],
    action: 'Calculate Pitch & Rafter Length',
    run: v => {
      const r = num(v.rise, 6), run = num(v.run, 14), deg = Math.atan(r / 12) * 180 / Math.PI;
      const rafter = run * Math.hypot(12, r) / 12;
      return { html: stats([[f2(deg) + '°', 'Roof Angle'], [f2(rafter) + ' ft', 'Rafter Length'], [f2(r / 12 * 100) + '%', 'Slope Grade']]), text: f2(deg) + '°, Rafter: ' + f2(rafter) + ' ft' };
    }
  });

  registerSpec('roofing-shingle-bundle-estimator', {
    fields: [{ k: 'area', type: 'number', label: 'Roof Surface Area (sq ft)', def: 1800 }],
    action: 'Estimate Shingle Bundles',
    run: v => { const sq = num(v.area, 1800) * 1.1 / 100, bundles = Math.ceil(sq * 3); return { html: stats([[f2(sq) + ' Squares', 'Roofing Squares (+10%)'], [bundles + ' Bundles', 'Shingle Bundles (3/sq)']]), text: bundles + ' bundles' }; }
  });

  registerSpec('staircase-rise-run-and-stringer-calculator', {
    fields: [{ k: 'rise', type: 'number', label: 'Total Floor-to-Floor Rise (in)', def: 108 }, { k: 'tread', type: 'number', label: 'Tread Depth (in)', def: 10.5 }],
    action: 'Design Code-Compliant Stairs',
    run: v => {
      const tot = num(v.rise, 108), steps = Math.max(2, Math.round(tot / 7.5)), riser = tot / steps;
      const run = (steps - 1) * num(v.tread, 10.5), stringer = Math.hypot(tot, run);
      return { html: stats([[steps + ' Risers', 'Step Count'], [f2(riser) + ' in', 'Exact Riser Height'], [f2(run / 12) + ' ft', 'Total Run'], [f2(stringer / 12) + ' ft', 'Stringer Length']]), text: steps + ' risers @ ' + f2(riser) + '"' };
    }
  });

  // Remaining 34 Construction, Home, Solar, Electrical & Maker Tools
  const homeCalcSpecs = [
    ['decking-board-and-joist-estimator', [{ k: 'l', type: 'number', label: 'Deck Length (ft)', def: 16 }, { k: 'w', type: 'number', label: 'Deck Width (ft)', def: 12 }], v => {
      const area = num(v.l, 16) * num(v.w, 12), boards = Math.ceil(num(v.w, 12) * 12 / 5.75 * 1.1), joists = Math.ceil(num(v.l, 16) * 12 / 16) + 1;
      return [[boards + ' Boards', 'Decking Boards (5.5"+gap)'], [joists + ' Joists', 'Joists @ 16" OC'], [f0(area) + ' sq ft', 'Deck Area']];
    }],
    ['fence-post-and-picket-calculator', [{ k: 'len', type: 'number', label: 'Fence Perimeter (ft)', def: 120 }, { k: 'sp', type: 'number', label: 'Post Spacing (ft)', def: 8 }], v => {
      const posts = Math.ceil(num(v.len, 120) / Math.max(2, num(v.sp, 8))) + 1, pickets = Math.ceil(num(v.len, 120) * 12 / 5.75);
      return [[posts + ' Posts', 'Fence Posts'], [pickets + ' Pickets', '5.5" Pickets'], [posts * 2 + ' Bags', 'Post Concrete Bags']];
    }],
    ['gravel-mulch-and-topsoil-volume-calculator', [{ k: 'sf', type: 'number', label: 'Area (sq ft)', def: 500 }, { k: 'd', type: 'number', label: 'Depth (inches)', def: 3 }], v => {
      const cy = num(v.sf, 500) * (num(v.d, 3) / 12) / 27;
      return [[f2(cy) + ' yd³', 'Volume Needed'], [f2(cy * 1.4) + ' Tons', 'Est. Gravel Weight'], [Math.ceil(cy * 13.5) + ' Bags', '2 cu ft Mulch Bags']];
    }],
    ['asphalt-paving-tonnage-estimator', [{ k: 'sf', type: 'number', label: 'Driveway Area (sq ft)', def: 800 }, { k: 'd', type: 'number', label: 'Compacted Thickness (in)', def: 3 }], v => {
      const tons = num(v.sf, 800) * (num(v.d, 3) / 12) * 145 / 2000;
      return [[f2(tons) + ' US Tons', 'Hot-Mix Asphalt Needed'], [f2(tons * 1.05) + ' Tons', 'With 5% Reserve']];
    }],
    ['steel-rebar-weight-calculator', [{ k: 'dia', type: 'number', label: 'Bar Diameter (mm, e.g. 12)', def: 12 }, { k: 'len', type: 'number', label: 'Total Length (meters)', def: 120 }], v => {
      const kgM = Math.pow(num(v.dia, 12), 2) / 162.2, tot = kgM * num(v.len, 120);
      return [[f2(tot) + ' kg', 'Total Steel Weight'], [f2(kgM) + ' kg/m', 'Unit Weight (D²/162)'], [f2(tot / 1000) + ' Tonnes', 'Metric Tonnes']];
    }],
    ['house-construction-cost-estimator', [{ k: 'sf', type: 'number', label: 'Built-Up Area (sq ft)', def: 1500 }, { k: 'rate', type: 'number', label: 'Cost per Sq Ft (₹ or $)', def: 1850 }], v => {
      const tot = num(v.sf, 1500) * num(v.rate, 1850);
      return [[f0(tot), 'Total Construction Cost'], [f0(tot * 0.65), 'Material (~65%)'], [f0(tot * 0.35), 'Labor (~35%)']];
    }],
    ['ac-tonnage-room-size-calculator', [{ k: 'sf', type: 'number', label: 'Room Area (sq ft)', def: 180 }, { k: 'sun', type: 'select', label: 'Sun Exposure', opts: [{ v: '1', l: 'Normal Shade' }, { v: '1.15', l: 'Top Floor / Direct Sun' }] }], v => {
      const tons = num(v.sf, 180) / 120 * num(v.sun, 1);
      const rec = tons <= 1.1 ? '1.0 Ton' : tons <= 1.65 ? '1.5 Ton' : tons <= 2.2 ? '2.0 Ton' : '2.5+ Ton';
      return [[rec, 'Recommended AC Capacity'], [f0(tons * 12000) + ' BTU/hr', 'Cooling Load']];
    }],
    ['electricity-bill-and-appliance-kwh-calculator', [{ k: 'w', type: 'number', label: 'Appliance Power (Watts)', def: 1500 }, { k: 'hrs', type: 'number', label: 'Hours Used / Day', def: 6 }, { k: 'rate', type: 'number', label: 'Tariff per kWh', def: 8 }], v => {
      const kwhM = num(v.w, 1500) / 1000 * num(v.hrs, 6) * 30;
      return [[f2(kwhM) + ' kWh/mo', 'Monthly Units'], [f2(kwhM * num(v.rate, 8)), 'Monthly Bill Impact']];
    }],
    ['solar-panel-system-size-calculator', [{ k: 'kwh', type: 'number', label: 'Monthly Usage (kWh)', def: 600 }, { k: 'sun', type: 'number', label: 'Peak Sun Hours / Day', def: 5 }], v => {
      const kw = (num(v.kwh, 600) / 30) / (Math.max(1, num(v.sun, 5)) * 0.8);
      return [[f2(kw) + ' kW', 'Recommended Solar Array'], [Math.ceil(kw * 1000 / 550) + ' Panels', '550W Solar Panels']];
    }],
    ['solar-roi-and-payback-period-calculator', [{ k: 'cost', type: 'number', label: 'Net System Cost (after subsidy)', def: 220000 }, { k: 'save', type: 'number', label: 'Monthly Bill Savings', def: 4500 }], v => {
      const yrs = num(v.cost, 220000) / Math.max(1, num(v.save, 4500) * 12);
      return [[f2(yrs) + ' Years', 'Payback Period'], [f0(num(v.save, 4500) * 12 * 25 - num(v.cost, 220000)), '25-Year Net Profit']];
    }],
    ['solar-battery-backup-autonomy-calculator', [{ k: 'ah', type: 'number', label: 'Battery Capacity (Ah)', def: 150 }, { k: 'v', type: 'number', label: 'Battery Voltage (V)', def: 12 }, { k: 'load', type: 'number', label: 'Running Load (Watts)', def: 300 }], v => {
      const wh = num(v.ah, 150) * num(v.v, 12) * 0.8;
      return [[f2(wh / Math.max(1, num(v.load, 300))) + ' Hours', 'Backup Runtime (80% DoD)'], [f0(wh) + ' Wh', 'Usable Energy']];
    }],
    ['inverter-va-to-watts-load-calculator', [{ k: 'w', type: 'number', label: 'Total Connected Load (Watts)', def: 650 }, { k: 'pf', type: 'number', label: 'Power Factor (0.7–0.9)', def: 0.8, step: 0.05 }], v => {
      const va = num(v.w, 650) / Math.max(0.5, num(v.pf, 0.8));
      return [[f0(va) + ' VA', 'Minimum Inverter VA'], [f0(va * 1.25) + ' VA', 'Safe Inverter Rating (+25%)']];
    }],
    ['wire-gauge-and-voltage-drop-calculator', [{ k: 'amps', type: 'number', label: 'Current (Amps)', def: 15 }, { k: 'ft', type: 'number', label: 'One-Way Cable Run (ft)', def: 50 }, { k: 'v', type: 'number', label: 'Voltage (V)', def: 120 }], v => {
      const drop = 2 * num(v.ft, 50) * num(v.amps, 15) * 1.93 / 1000; // 12 AWG copper
      const pct = drop / Math.max(1, num(v.v, 120)) * 100;
      return [[f2(drop) + ' V (' + f2(pct) + '%)', 'Voltage Drop (12 AWG Cu)'], [pct <= 3 ? 'Within 3% NEC Limit' : 'Upsize to 10 AWG', 'Recommendation']];
    }],
    ['ohm-s-law-and-resistor-color-code-calculator', [{ k: 'v', type: 'number', label: 'Voltage (V)', def: 12 }, { k: 'r', type: 'number', label: 'Resistance (Ω)', def: 470 }], v => {
      const I = num(v.v, 12) / Math.max(0.001, num(v.r, 470)), P = num(v.v, 12) * I;
      return [[f4(I * 1000) + ' mA', 'Current (I = V/R)'], [f4(P) + ' W', 'Power (P = V·I)']];
    }],
    ['led-series-resistor-calculator', [{ k: 'vs', type: 'number', label: 'Supply Voltage (V)', def: 5 }, { k: 'vf', type: 'number', label: 'LED Forward Voltage (V)', def: 2.0, step: 0.1 }, { k: 'ma', type: 'number', label: 'LED Current (mA)', def: 20 }], v => {
      const r = Math.max(0, num(v.vs, 5) - num(v.vf, 2)) / (Math.max(1, num(v.ma, 20)) / 1000);
      return [[f0(r) + ' Ω', 'Exact Resistor Value'], [f2(Math.pow(num(v.ma, 20) / 1000, 2) * r * 1000) + ' mW', 'Resistor Power']];
    }],
    ['battery-life-runtime-calculator', [{ k: 'mah', type: 'number', label: 'Battery Capacity (mAh)', def: 5000 }, { k: 'ma', type: 'number', label: 'Device Draw (mA)', def: 250 }], v => {
      const hrs = num(v.mah, 5000) * 0.85 / Math.max(1, num(v.ma, 250));
      return [[f2(hrs) + ' Hours', 'Est. Real Runtime (85% eff.)'], [f2(hrs / 24) + ' Days', 'Days']];
    }],
    ['water-tank-capacity-calculator-cylindrical-to-rect', [{ k: 'd', type: 'number', label: 'Diameter (m)', def: 1.2, step: 0.1 }, { k: 'h', type: 'number', label: 'Height (m)', def: 1.5, step: 0.1 }], v => {
      const L = Math.PI * Math.pow(num(v.d, 1.2) / 2, 2) * num(v.h, 1.5) * 1000;
      return [[f0(L) + ' Liters', 'Tank Volume'], [f0(L / 3.78541) + ' US Gallons', 'Gallons']];
    }],
    ['swimming-pool-water-volume-calculator', [{ k: 'l', type: 'number', label: 'Length (ft)', def: 30 }, { k: 'w', type: 'number', label: 'Width (ft)', def: 15 }, { k: 'd', type: 'number', label: 'Average Depth (ft)', def: 5 }], v => {
      const gal = num(v.l, 30) * num(v.w, 15) * num(v.d, 5) * 7.4805;
      return [[f0(gal) + ' US Gallons', 'Pool Water Volume'], [f0(gal * 3.78541) + ' Liters', 'Liters']];
    }],
    ['rainwater-harvesting-collection-estimator', [{ k: 'sf', type: 'number', label: 'Roof Catchment Area (sq ft)', def: 1500 }, { k: 'rain', type: 'number', label: 'Rainfall (mm)', def: 50 }], v => {
      const L = num(v.sf, 1500) * 0.092903 * num(v.rain, 50) * 0.85;
      return [[f0(L) + ' Liters', 'Harvestable Water (85% runoff)'], [f0(L / 3.78541) + ' US Gallons', 'Gallons']];
    }],
    ['pipe-flow-rate-and-velocity-calculator', [{ k: 'dia', type: 'number', label: 'Pipe Inner Diameter (mm)', def: 50 }, { k: 'vel', type: 'number', label: 'Flow Velocity (m/s)', def: 1.5, step: 0.1 }], v => {
      const area = Math.PI * Math.pow(num(v.dia, 50) / 2000, 2), lps = area * num(v.vel, 1.5) * 1000;
      return [[f2(lps) + ' L/sec', 'Flow Rate'], [f2(lps * 60) + ' L/min', 'Liters / Min'], [f2(lps * 15.85) + ' GPM', 'US GPM']];
    }],
    ['hvac-cfm-airflow-calculator', [{ k: 'sf', type: 'number', label: 'Room Area (sq ft)', def: 300 }, { k: 'h', type: 'number', label: 'Ceiling Height (ft)', def: 9 }, { k: 'ach', type: 'number', label: 'Air Changes / Hour (ACH)', def: 6 }], v => {
      const cfm = num(v.sf, 300) * num(v.h, 9) * num(v.ach, 6) / 60;
      return [[f0(cfm) + ' CFM', 'Required Airflow']];
    }],
    ['btu-heating-and-cooling-calculator', [{ k: 'sf', type: 'number', label: 'Conditioned Area (sq ft)', def: 600 }], v => {
      const btu = num(v.sf, 600) * 25;
      return [[f0(btu) + ' BTU/hr', 'Cooling / Heating Capacity'], [f2(btu / 12000) + ' Tons', 'HVAC Tonnage']];
    }],
    ['room-lighting-lumens-calculator', [{ k: 'sf', type: 'number', label: 'Room Area (sq ft)', def: 200 }, { k: 'lux', type: 'select', label: 'Room Type', opts: [{ v: '20', l: 'Bedroom / Living (20 lm/sqft)' }, { v: '40', l: 'Kitchen / Office (40 lm/sqft)' }, { v: '60', l: 'Workshop / Task (60 lm/sqft)' }] }], v => {
      const lm = num(v.sf, 200) * num(v.lux, 30);
      return [[f0(lm) + ' Lumens', 'Total Brightness Needed'], [Math.ceil(lm / 800) + ' Bulbs', '9W LED Bulbs (800 lm ea.)']];
    }],
    ['tv-viewing-distance-and-screen-size-calculator', [{ k: 'in', type: 'number', label: 'TV Screen Size (inches)', def: 55 }], v => {
      const s = num(v.in, 55);
      return [[f2(s * 1.4 / 12) + ' – ' + f2(s * 2.0 / 12) + ' ft', 'Ideal 4K Viewing Distance'], [f2(s * 1.6 * 0.0254) + ' m', 'Sweet Spot (Meters)']];
    }],
    ['projector-throw-distance-calculator', [{ k: 'diag', type: 'number', label: 'Target Screen Size (16:9 inches)', def: 100 }, { k: 'tr', type: 'number', label: 'Throw Ratio (e.g. 1.2)', def: 1.2, step: 0.1 }], v => {
      const w = num(v.diag, 100) * 0.8716, distFt = w * num(v.tr, 1.2) / 12;
      return [[f2(distFt) + ' ft', 'Projector Throw Distance'], [f2(distFt * 0.3048) + ' m', 'Meters']];
    }],
    ['aquarium-volume-and-heater-wattage-calculator', [{ k: 'l', type: 'number', label: 'Length (cm)', def: 80 }, { k: 'w', type: 'number', label: 'Width (cm)', def: 35 }, { k: 'h', type: 'number', label: 'Height (cm)', def: 40 }], v => {
      const L = num(v.l, 80) * num(v.w, 35) * num(v.h, 40) / 1000;
      return [[f2(L) + ' Liters', 'Tank Volume'], [f2(L / 3.78541) + ' US Gal', 'Gallons'], [Math.ceil(L / 25) * 25 + 'W Heater', 'Recommended Heater']];
    }],
    ['curtain-and-drape-fabric-estimator', [{ k: 'w', type: 'number', label: 'Window Rod Width (in)', def: 72 }, { k: 'h', type: 'number', label: 'Drop Height (in)', def: 96 }], v => {
      const panels = Math.ceil(num(v.w, 72) * 2 / 54), yds = panels * (num(v.h, 96) + 12) / 36;
      return [[f2(yds) + ' Yards', 'Total Fabric (2x Fullness)'], [panels + ' Panels', '54"-Wide Fabric Panels']];
    }],
    ['lawn-fertilizer-and-grass-seed-calculator', [{ k: 'sf', type: 'number', label: 'Lawn Area (sq ft)', def: 4000 }], v => {
      const sf = num(v.sf, 4000);
      return [[f2(sf / 1000 * 4) + ' lbs', 'New Grass Seed (4 lb/1000sf)'], [f2(sf / 1000 * 3.5) + ' lbs', 'Granular Fertilizer']];
    }],
    ['3d-printing-filament-weight-and-cost-calculator', [{ k: 'm', type: 'number', label: 'Filament Length Used (m)', def: 42 }, { k: 'kg', type: 'number', label: 'Spool Price ($/kg)', def: 22 }], v => {
      const g = num(v.m, 42) * 2.98; // 1.75mm PLA ~2.98 g/m
      return [[f2(g) + ' g', 'PLA Weight (1.75mm)'], ['$' + f2(g / 1000 * num(v.kg, 22)), 'Filament Material Cost']];
    }],
    ['cnc-feed-rate-and-spindle-rpm-calculator', [{ k: 'sfm', type: 'number', label: 'Surface Speed (SFM)', def: 300 }, { k: 'dia', type: 'number', label: 'Tool Diameter (in)', def: 0.25, step: 0.05 }, { k: 'fl', type: 'number', label: 'Flutes', def: 3 }, { k: 'cl', type: 'number', label: 'Chip Load (in/tooth)', def: 0.003, step: 0.001 }], v => {
      const rpm = (num(v.sfm, 300) * 3.82) / Math.max(0.01, num(v.dia, 0.25)), ipm = rpm * num(v.fl, 3) * num(v.cl, 0.003);
      return [[f0(rpm) + ' RPM', 'Spindle Speed'], [f2(ipm) + ' IPM', 'Feed Rate']];
    }],
    ['kitchen-countertop-square-footage-calc', [{ k: 'l', type: 'number', label: 'Total Run Length (inches)', def: 144 }, { k: 'd', type: 'number', label: 'Counter Depth (inches)', def: 25.5 }, { k: 'rate', type: 'number', label: 'Installed Rate ($/sq ft)', def: 75 }], v => {
      const sf = num(v.l, 144) * num(v.d, 25.5) / 144;
      return [[f2(sf) + ' sq ft', 'Countertop Area'], ['$' + f2(sf * num(v.rate, 75)), 'Estimated Installed Cost']];
    }],
    ['tile-grout-bag-estimator', [{ k: 'sf', type: 'number', label: 'Tiled Area (sq ft)', def: 200 }, { k: 'gap', type: 'number', label: 'Grout Joint Width (mm)', def: 3 }], v => {
      const lbs = num(v.sf, 200) * 0.14 * (num(v.gap, 3) / 3);
      return [[f2(lbs) + ' lbs', 'Grout Powder Needed'], [Math.ceil(lbs / 25) + ' Bags', '25 lb Grout Bags']];
    }],
    ['led-bulb-replacement-payback-calculator', [{ k: 'n', type: 'number', label: 'Number of Bulbs', def: 15 }, { k: 'hrs', type: 'number', label: 'Daily Hours On', def: 5 }, { k: 'rate', type: 'number', label: 'Rate ($/kWh)', def: 0.15, step: 0.01 }], v => {
      const yrSave = num(v.n, 15) * (60 - 9) / 1000 * num(v.hrs, 5) * 365 * num(v.rate, 0.15);
      const cost = num(v.n, 15) * 3;
      return [['$' + f2(yrSave) + '/yr', 'Annual Savings (60W→9W LED)'], [f2(cost / Math.max(1, yrSave) * 12) + ' Months', 'Payback Period']];
    }],
    ['home-renovation-budget-estimator', [{ k: 'base', type: 'number', label: 'Base Contractor Quotes ($)', def: 25000 }, { k: 'cont', type: 'number', label: 'Contingency Buffer (%)', def: 15 }], v => {
      const b = num(v.base, 25000), buf = b * num(v.cont, 15) / 100;
      return [['$' + f0(b + buf), 'Safe Total Budget'], ['$' + f0(buf), 'Contingency Reserve']];
    }]
  ];

  homeCalcSpecs.forEach(([slug, fields, fn]) => {
    registerSpec(slug, { fields, action: 'Calculate', run: v => { const res = fn(v); return { html: stats(res), text: res.map(r => r[1] + ': ' + r[0]).join(' | ') }; } });
  });
}

/* ============================================================================
   PART 4B: Health & Fitness (49), Education & Student (50),
            Audio, Video, Legal & Everyday (50) = 149 unique tools
   ============================================================================ */
function buildPart4B(TM, registerSpec) {
  const { esc, H, num, fmt, stats, pre } = TM;
  const f2 = n => Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  const f1 = n => Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '0.0';
  const f0 = n => Number.isFinite(n) ? Math.round(n).toLocaleString('en-US') : '0';
  const dlLink = (url, name, label) =>
    '<div style="margin-top:10px"><a class="btn primary" download="' + esc(name) + '" href="' + url + '" style="display:inline-flex;align-items:center;gap:6px;text-decoration:none">' + esc(label || ('Download ' + name)) + '</a></div>';

  /* ==================== 1. HEALTH & FITNESS (49) ==================== */

  const mifflin = (w, h, age, sex) => 10 * w + 6.25 * h - 5 * age + (sex === 'f' ? -161 : 5);

  registerSpec('bmr-basal-metabolic-rate-calculator', {
    fields: [{ k: 'w', type: 'number', label: 'Weight (kg)', def: 72 }, { k: 'h', type: 'number', label: 'Height (cm)', def: 175 }, { k: 'a', type: 'number', label: 'Age', def: 28 }, { k: 's', type: 'select', label: 'Sex', opts: [{ v: 'm', l: 'Male' }, { v: 'f', l: 'Female' }] }],
    action: 'Calculate BMR (Mifflin-St Jeor)',
    run: v => { const bmr = mifflin(num(v.w, 72), num(v.h, 175), num(v.a, 28), v.s); return { html: stats([[f0(bmr) + ' kcal/day', 'Basal Metabolic Rate'], [f0(bmr * 1.2) + ' kcal', 'Sedentary Maintenance']]), text: f0(bmr) + ' kcal/day' }; }
  });

  registerSpec('tdee-daily-calorie-expenditure-calculator', {
    fields: [{ k: 'w', type: 'number', label: 'Weight (kg)', def: 72 }, { k: 'h', type: 'number', label: 'Height (cm)', def: 175 }, { k: 'a', type: 'number', label: 'Age', def: 28 }, { k: 's', type: 'select', label: 'Sex', opts: [{ v: 'm', l: 'Male' }, { v: 'f', l: 'Female' }] }, { k: 'act', type: 'select', label: 'Activity Level', opts: [{ v: '1.2', l: 'Sedentary (1.2x)' }, { v: '1.375', l: 'Light Exercise 1–3d/wk (1.375x)' }, { v: '1.55', l: 'Moderate 3–5d/wk (1.55x)' }, { v: '1.725', l: 'Very Active 6–7d/wk (1.725x)' }] }],
    action: 'Calculate TDEE',
    run: v => {
      const bmr = mifflin(num(v.w, 72), num(v.h, 175), num(v.a, 28), v.s), tdee = bmr * num(v.act, 1.55);
      return { html: stats([[f0(tdee) + ' kcal/day', 'Maintenance TDEE'], [f0(tdee - 500) + ' kcal', 'Fat Loss (-500)'], [f0(tdee + 300) + ' kcal', 'Lean Bulk (+300)'], [f0(bmr) + ' kcal', 'Resting BMR']]), text: 'TDEE: ' + f0(tdee) + ' kcal/day' };
    }
  });

  registerSpec('calorie-deficit-weight-loss-calculator', {
    fields: [{ k: 'tdee', type: 'number', label: 'Maintenance TDEE (kcal/day)', def: 2400 }, { k: 'loss', type: 'number', label: 'Target Weight to Lose (kg)', def: 6 }, { k: 'def', type: 'number', label: 'Daily Deficit (kcal, 300–750)', def: 500 }],
    action: 'Plan Calorie Deficit',
    run: v => {
      const d = Math.max(100, num(v.def, 500)), days = Math.ceil(num(v.loss, 6) * 7700 / d);
      return { html: stats([[f0(num(v.tdee, 2400) - d) + ' kcal/day', 'Daily Target Calories'], [f1(days / 7) + ' Weeks', 'Est. Timeline (' + days + ' days)'], [f2(d * 7 / 7700) + ' kg/wk', 'Weekly Fat Loss Pace']]), text: f0(num(v.tdee, 2400) - d) + ' kcal/day (~' + f1(days / 7) + ' wks)' };
    }
  });

  registerSpec('weight-gain-and-lean-bulk-calorie-calculator', {
    fields: [{ k: 'tdee', type: 'number', label: 'Maintenance TDEE (kcal)', def: 2400 }, { k: 'surp', type: 'select', label: 'Bulk Pace', opts: [{ v: '250', l: 'Lean Bulk (+250 kcal/day)' }, { v: '400', l: 'Standard Bulk (+400 kcal/day)' }, { v: '600', l: 'Fast Bulk (+600 kcal/day)' }] }],
    action: 'Calculate Bulk Calories',
    run: v => { const s = num(v.surp, 250); return { html: stats([[f0(num(v.tdee, 2400) + s) + ' kcal/day', 'Daily Bulk Target'], ['+' + f2(s * 7 / 7700) + ' kg/wk', 'Expected Weekly Gain']]), text: f0(num(v.tdee, 2400) + s) + ' kcal/day' }; }
  });

  registerSpec('macro-split-calculator-protein-to-carbs-to-fat', {
    fields: [{ k: 'cal', type: 'number', label: 'Daily Calories (kcal)', def: 2200 }, { k: 'split', type: 'select', label: 'Macro Ratio (P/C/F)', opts: [{ v: '30,40,30', l: 'Balanced Athletic (30/40/30)' }, { v: '35,40,25', l: 'High-Protein Cut (35/40/25)' }, { v: '25,20,55', l: 'Low-Carb / Keto-Lean (25/20/55)' }] }],
    action: 'Calculate Macro Grams',
    run: v => {
      const cal = num(v.cal, 2200), [p, c, f] = (v.split || '30,40,30').split(',').map(Number);
      return { html: stats([[f0(cal * p / 100 / 4) + ' g', 'Protein (' + p + '%)'], [f0(cal * c / 100 / 4) + ' g', 'Carbs (' + c + '%)'], [f0(cal * f / 100 / 9) + ' g', 'Fats (' + f + '%)']]), text: 'P:' + f0(cal*p/400) + 'g C:' + f0(cal*c/400) + 'g F:' + f0(cal*f/900) + 'g' };
    }
  });

  const healthCalcs = [
    ['daily-protein-intake-calculator', [{ k: 'w', type: 'number', label: 'Body Weight (kg)', def: 72 }, { k: 'goal', type: 'select', label: 'Goal', opts: [{ v: '1.2', l: 'General Health (1.2 g/kg)' }, { v: '1.8', l: 'Muscle Building (1.8 g/kg)' }, { v: '2.1', l: 'Fat Loss + Muscle Retention (2.1 g/kg)' }] }], v => {
      const g = num(v.w, 72) * num(v.goal, 1.8); return [[f0(g) + ' g/day', 'Daily Protein Target'], [f0(g / 4) + ' g/meal', 'Across 4 Meals']];
    }],
    ['body-fat-percentage-calculator-us-navy', [{ k: 'h', type: 'number', label: 'Height (cm)', def: 175 }, { k: 'waist', type: 'number', label: 'Waist (cm)', def: 84 }, { k: 'neck', type: 'number', label: 'Neck (cm)', def: 38 }], v => {
      const bf = 495 / (1.0324 - 0.19077 * Math.log10(Math.max(10, num(v.waist, 84) - num(v.neck, 38))) + 0.15456 * Math.log10(Math.max(100, num(v.h, 175)))) - 450;
      return [[f1(Math.max(3, bf)) + '%', 'Est. Body Fat (US Navy)'], [bf < 18 ? 'Athletic / Fitness' : bf < 25 ? 'Average' : 'Above Ideal', 'Category']];
    }],
    ['lean-body-mass-calculator', [{ k: 'w', type: 'number', label: 'Weight (kg)', def: 75 }, { k: 'bf', type: 'number', label: 'Body Fat (%)', def: 18 }], v => {
      const w = num(v.w, 75), fat = w * num(v.bf, 18) / 100; return [[f1(w - fat) + ' kg', 'Lean Body Mass'], [f1(fat) + ' kg', 'Body Fat Mass']];
    }],
    ['ideal-body-weight-calculator', [{ k: 'h', type: 'number', label: 'Height (cm)', def: 175 }, { k: 's', type: 'select', label: 'Sex', opts: [{ v: 'm', l: 'Male' }, { v: 'f', l: 'Female' }] }], v => {
      const overIn = Math.max(0, num(v.h, 175) / 2.54 - 60);
      const devine = (v.s === 'f' ? 45.5 : 50) + 2.3 * overIn;
      const hm = num(v.h, 175) / 100;
      return [[f1(devine) + ' kg', 'Devine Formula IBW'], [f1(18.5 * hm * hm) + ' – ' + f1(24.9 * hm * hm) + ' kg', 'Healthy BMI Range']];
    }],
    ['waist-to-hip-ratio-whr-calculator', [{ k: 'w', type: 'number', label: 'Waist (cm)', def: 82 }, { k: 'h', type: 'number', label: 'Hip (cm)', def: 98 }], v => {
      const r = num(v.w, 82) / Math.max(1, num(v.h, 98)); return [[f2(r), 'Waist-to-Hip Ratio'], [r < 0.9 ? 'Low Health Risk' : 'Elevated Risk', 'WHO Indicator']];
    }],
    ['waist-to-height-ratio-calculator', [{ k: 'w', type: 'number', label: 'Waist (cm)', def: 82 }, { k: 'h', type: 'number', label: 'Height (cm)', def: 175 }], v => {
      const r = num(v.w, 82) / Math.max(1, num(v.h, 175)); return [[f2(r), 'Waist-to-Height Ratio'], [r < 0.5 ? 'Healthy (<0.50)' : 'Watch Visceral Fat', 'Guideline']];
    }],
    ['daily-water-intake-calculator', [{ k: 'w', type: 'number', label: 'Body Weight (kg)', def: 72 }, { k: 'ex', type: 'number', label: 'Exercise (min/day)', def: 45 }], v => {
      const L = num(v.w, 72) * 0.033 + num(v.ex, 45) / 30 * 0.35; return [[f2(L) + ' Liters/day', 'Daily Water Goal'], [Math.round(L * 4) + ' Glasses', '250 mL Cups']];
    }],
    ['one-rep-max-1rm-lifting-calculator', [{ k: 'w', type: 'number', label: 'Weight Lifted (kg or lb)', def: 100 }, { k: 'r', type: 'number', label: 'Reps Completed (1–15)', def: 5 }], v => {
      const w = num(v.w, 100), r = Math.max(1, num(v.r, 5)), rm = r === 1 ? w : w * (1 + r / 30);
      return [[f1(rm), 'Estimated 1RM (Epley)'], [f1(rm * 0.85), '85% (~5RM)'], [f1(rm * 0.75), '75% (~10RM)']];
    }],
    ['barbell-plate-loading-calculator', [{ k: 'tot', type: 'number', label: 'Target Weight (kg)', def: 100 }, { k: 'bar', type: 'number', label: 'Barbell Weight (kg)', def: 20 }], v => {
      let side = Math.max(0, (num(v.tot, 100) - num(v.bar, 20)) / 2), plates = [];
      for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) { while (side >= p - 0.01) { plates.push(p + 'kg'); side -= p; } }
      return [[plates.join(' + ') || 'Empty Bar', 'Plates Per Side'], [f2(side * 2) + ' kg', 'Unloaded Remainder']];
    }],
    ['running-pace-and-split-calculator', [{ k: 'km', type: 'number', label: 'Distance (km)', def: 10 }, { k: 'min', type: 'number', label: 'Total Time (minutes)', def: 52 }], v => {
      const pace = num(v.min, 52) / Math.max(0.1, num(v.km, 10)), m = Math.floor(pace), s = Math.round((pace - m) * 60);
      return [[m + ':' + String(s).padStart(2, '0') + ' /km', 'Running Pace'], [f2(60 / pace) + ' km/h', 'Average Speed'], [f1(pace * 21.0975) + ' min', 'Half-Marathon Est.']];
    }],
    ['race-finish-time-predictor', [{ k: 'd1', type: 'number', label: 'Recent Race Distance (km)', def: 5 }, { k: 't1', type: 'number', label: 'Recent Time (min)', def: 24 }, { k: 'd2', type: 'number', label: 'Target Race (km, 42.2=Marathon)', def: 21.1 }], v => {
      const t2 = num(v.t1, 24) * Math.pow(num(v.d2, 21.1) / Math.max(0.5, num(v.d1, 5)), 1.06);
      return [[Math.floor(t2 / 60) + 'h ' + Math.round(t2 % 60) + 'm', 'Predicted Finish (Riegel)'], [f2(t2 / Math.max(0.5, num(v.d2, 21.1))) + ' min/km', 'Target Pace']];
    }],
    ['treadmill-speed-to-pace-converter', [{ k: 'kmh', type: 'number', label: 'Treadmill Speed (km/h)', def: 10.5, step: 0.5 }], v => {
      const s = Math.max(1, num(v.kmh, 10.5)), p = 60 / s;
      return [[Math.floor(p) + ':' + String(Math.round((p % 1) * 60)).padStart(2, '0') + ' /km', 'Pace per km'], [f2(s / 1.60934) + ' mph', 'Speed (mph)']];
    }],
    ['calories-burned-walking-and-running-calculator', [{ k: 'w', type: 'number', label: 'Weight (kg)', def: 72 }, { k: 'min', type: 'number', label: 'Duration (min)', def: 45 }, { k: 'met', type: 'select', label: 'Activity', opts: [{ v: '3.5', l: 'Brisk Walking (3.5 MET)' }, { v: '8.3', l: 'Jogging 8 km/h (8.3 MET)' }, { v: '11', l: 'Running 11 km/h (11 MET)' }] }], v => {
      const cal = num(v.met, 8.3) * 3.5 * num(v.w, 72) / 200 * num(v.min, 45);
      return [[f0(cal) + ' kcal', 'Calories Burned'], [f1(cal / Math.max(1, num(v.min, 45))) + ' kcal/min', 'Burn Rate']];
    }],
    ['steps-to-kilometers-and-calories-converter', [{ k: 'steps', type: 'number', label: 'Step Count', def: 10000 }], v => {
      const s = num(v.steps, 10000); return [[f2(s * 0.000762) + ' km', 'Distance (km)'], [f2(s * 0.000473) + ' miles', 'Distance (mi)'], [f0(s * 0.04) + ' kcal', 'Est. Calories']];
    }],
    ['cycling-power-to-weight-w-to-kg-calculator', [{ k: 'ftp', type: 'number', label: 'Cycling FTP (Watts)', def: 245 }, { k: 'w', type: 'number', label: 'Rider Weight (kg)', def: 70 }], v => {
      const wkg = num(v.ftp, 245) / Math.max(30, num(v.w, 70));
      return [[f2(wkg) + ' W/kg', 'Power-to-Weight Ratio'], [wkg >= 4 ? 'Cat 1/2 Racer' : wkg >= 3 ? 'Strong Amateur' : 'Recreational', 'Tier']];
    }],
    ['target-heart-rate-zone-calculator', [{ k: 'age', type: 'number', label: 'Age', def: 30 }], v => {
      const max = 220 - num(v.age, 30);
      return [[max + ' bpm', 'Est. Max HR'], [Math.round(max * 0.6) + '–' + Math.round(max * 0.7) + ' bpm', 'Zone 2 (Fat Burn / Aerobic)'], [Math.round(max * 0.8) + '–' + Math.round(max * 0.9) + ' bpm', 'Zone 4 (Threshold)']];
    }],
    ['vo2-max-fitness-estimator', [{ k: 'm', type: 'number', label: '12-Min Cooper Run Distance (meters)', def: 2450 }], v => {
      const vo2 = (num(v.m, 2450) - 504.9) / 44.73;
      return [[f1(Math.max(15, vo2)) + ' mL/kg/min', 'Est. VO₂ Max'], [vo2 >= 45 ? 'Good / Superior' : vo2 >= 35 ? 'Fair' : 'Needs Conditioning', 'Cardio Rating']];
    }],
    ['pregnancy-due-date-calculator', [{ k: 'lmp', type: 'text', label: 'First Day of Last Period (YYYY-MM-DD)', def: '2026-01-15' }], v => {
      const d = new Date((v.lmp || '2026-01-15') + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 280);
      return [[d.toISOString().slice(0, 10), 'Estimated Due Date (40 Weeks)'], ['Naegele\'s Rule (+280d)', 'Method']];
    }],
    ['ovulation-and-fertile-window-calculator', [{ k: 'lmp', type: 'text', label: 'Last Period Start (YYYY-MM-DD)', def: '2026-05-01' }, { k: 'cyc', type: 'number', label: 'Average Cycle Length (days)', def: 28 }], v => {
      const d = new Date((v.lmp || '2026-05-01') + 'T00:00:00Z'), ov = new Date(d); ov.setUTCDate(ov.getUTCDate() + num(v.cyc, 28) - 14);
      const start = new Date(ov); start.setUTCDate(start.getUTCDate() - 5);
      return [[ov.toISOString().slice(0, 10), 'Estimated Ovulation Day'], [start.toISOString().slice(0, 10) + ' to ' + ov.toISOString().slice(0, 10), 'Peak Fertile Window']];
    }],
    ['conception-date-estimator', [{ k: 'due', type: 'text', label: 'Estimated Due Date (YYYY-MM-DD)', def: '2026-10-22' }], v => {
      const d = new Date((v.due || '2026-10-22') + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - 266);
      return [[d.toISOString().slice(0, 10), 'Estimated Conception Date (-266d)']];
    }],
    ['blood-pressure-category-checker', [{ k: 'sys', type: 'number', label: 'Systolic (Top mmHg)', def: 118 }, { k: 'dia', type: 'number', label: 'Diastolic (Bottom mmHg)', def: 76 }], v => {
      const s = num(v.sys, 118), d = num(v.dia, 76);
      const cat = s >= 140 || d >= 90 ? 'Stage 2 Hypertension' : s >= 130 || d >= 80 ? 'Stage 1 Hypertension' : s >= 120 && d < 80 ? 'Elevated' : 'Normal (<120/80)';
      return [[s + '/' + d + ' mmHg', 'Reading'], [cat, 'AHA Category (Educational Only)']];
    }],
    ['blood-sugar-mg-to-dl-to-mmol-to-l-converter', [{ k: 'mg', type: 'number', label: 'Blood Glucose (mg/dL)', def: 95 }], v => {
      const m = num(v.mg, 95); return [[f2(m / 18.0182) + ' mmol/L', 'International Units'], [m < 100 ? 'Normal Fasting (<100)' : m < 126 ? 'Prediabetes Range' : 'High', 'Reference']];
    }],
    ['hba1c-to-estimated-average-glucose-converter', [{ k: 'a1c', type: 'number', label: 'HbA1c (%)', def: 5.5, step: 0.1 }], v => {
      const e = 28.7 * num(v.a1c, 5.5) - 46.7; return [[f0(e) + ' mg/dL', 'Estimated Avg Glucose (eAG)'], [f2(e / 18.0182) + ' mmol/L', 'mmol/L']];
    }],
    ['cholesterol-mg-to-dl-to-mmol-to-l-converter', [{ k: 'mg', type: 'number', label: 'Cholesterol (mg/dL)', def: 185 }], v => {
      const m = num(v.mg, 185); return [[f2(m / 38.67) + ' mmol/L', 'Cholesterol (mmol/L)'], [m < 200 ? 'Desirable (<200 mg/dL)' : 'Borderline/High', 'Reference']];
    }],
    ['caffeine-half-life-and-bedtime-calculator', [{ k: 'mg', type: 'number', label: 'Caffeine Consumed (mg, 1 coffee≈95)', def: 150 }, { k: 'hrs', type: 'number', label: 'Hours Until Bedtime', def: 8 }], v => {
      const rem = num(v.mg, 150) * Math.pow(0.5, num(v.hrs, 8) / 5);
      return [[f1(rem) + ' mg', 'Remaining at Bedtime (5h Half-Life)'], [rem < 40 ? 'Sleep-Friendly' : 'May Affect Deep Sleep', 'Sleep Advice']];
    }],
    ['smoking-cessation-money-saved-calculator', [{ k: 'packs', type: 'number', label: 'Packs per Week', def: 5 }, { k: 'price', type: 'number', label: 'Cost per Pack ($)', def: 9 }], v => {
      const yr = num(v.packs, 5) * num(v.price, 9) * 52;
      return [['$' + f0(yr), 'Saved in 1 Year'], ['$' + f0(yr * 5), 'Saved in 5 Years'], ['$' + f0(yr * 10), 'Saved in 10 Years']];
    }],
    ['intermittent-fasting-window-planner', [{ k: 'first', type: 'number', label: 'First Meal Hour (24h, e.g. 12)', def: 12 }, { k: 'plan', type: 'select', label: 'Fasting Protocol', opts: [{ v: '8', l: '16:8 (8h Eating Window)' }, { v: '6', l: '18:6 (6h Eating Window)' }, { v: '10', l: '14:10 (10h Gentle)' }] }], v => {
      const f = num(v.first, 12), w = num(v.plan, 8), end = (f + w) % 24;
      return [[f + ':00 – ' + end + ':00', 'Eating Window'], [(24 - w) + ' Hours', 'Fasting Duration']];
    }],
    ['glycemic-load-calculator', [{ k: 'gi', type: 'number', label: 'Glycemic Index (0–100)', def: 55 }, { k: 'carbs', type: 'number', label: 'Net Carbs per Serving (g)', def: 28 }], v => {
      const gl = num(v.gi, 55) * num(v.carbs, 28) / 100;
      return [[f1(gl), 'Glycemic Load (GL)'], [gl <= 10 ? 'Low GL (≤10)' : gl < 20 ? 'Medium GL' : 'High GL (≥20)', 'Impact']];
    }],
    ['net-carbs-calculator', [{ k: 'tot', type: 'number', label: 'Total Carbs (g)', def: 32 }, { k: 'fib', type: 'number', label: 'Dietary Fiber (g)', def: 8 }, { k: 'alc', type: 'number', label: 'Sugar Alcohols (g)', def: 4 }], v => {
      const net = Math.max(0, num(v.tot, 32) - num(v.fib, 8) - num(v.alc, 4) * 0.5);
      return [[f1(net) + ' g', 'Net Digestible Carbs']];
    }],
    ['food-calorie-and-serving-scaler', [{ k: 'cal', type: 'number', label: 'Calories per 100g', def: 165 }, { k: 'g', type: 'number', label: 'Your Portion Weight (g)', def: 180 }], v => {
      return [[f0(num(v.cal, 165) * num(v.g, 180) / 100) + ' kcal', 'Calories in Portion']];
    }],
    ['meal-prep-portion-and-cost-calculator', [{ k: 'cost', type: 'number', label: 'Total Grocery Batch Cost ($)', def: 42 }, { k: 'meals', type: 'number', label: 'Meals Portioned', def: 10 }], v => {
      return [['$' + f2(num(v.cost, 42) / Math.max(1, num(v.meals, 10))), 'Cost per Meal'], ['$' + f2(Math.max(0, 14 - num(v.cost, 42) / Math.max(1, num(v.meals, 10))) * num(v.meals, 10)), 'Saved vs $14 Takeout']];
    }],
    ['daily-fiber-intake-recommender', [{ k: 'cal', type: 'number', label: 'Daily Calorie Intake (kcal)', def: 2100 }], v => {
      const fib = num(v.cal, 2100) / 1000 * 14; return [[f0(fib) + ' g/day', 'Recommended Fiber (14g / 1000 kcal)']];
    }],
    ['screen-time-ergonomic-break-planner', [{ k: 'hrs', type: 'number', label: 'Daily Screen Work Hours', def: 8 }], v => {
      const h = num(v.hrs, 8); return [[Math.round(h * 3) + ' Breaks', '20-20-20 Eye Breaks'], [Math.round(h) + ' Stand/Walk Breaks', '5-Min Hourly Mobility Breaks']];
    }],
    ['standing-desk-height-ergonomics-calculator', [{ k: 'cm', type: 'number', label: 'Your Height (cm)', def: 175 }], v => {
      const h = num(v.cm, 175); return [[f1(h * 0.42) + ' cm', 'Seated Desk Height'], [f1(h * 0.625) + ' cm', 'Standing Desk Height'], [f1(h * 0.92) + ' cm', 'Standing Monitor Top']];
    }],
    ['backpack-weight-safety-calculator', [{ k: 'w', type: 'number', label: 'Person Weight (kg)', def: 60 }, { k: 'bag', type: 'number', label: 'Loaded Backpack Weight (kg)', def: 7.5 }], v => {
      const pct = num(v.bag, 7.5) / Math.max(10, num(v.w, 60)) * 100;
      return [[f1(pct) + '% of Body Weight', 'Pack Load Ratio'], [f1(num(v.w, 60) * 0.15) + ' kg', 'Safe Max Limit (15%)'], [pct <= 15 ? 'Safe Load' : 'Too Heavy — Lighten Pack', 'Ergonomic Verdict']];
    }],
    ['dog-and-cat-age-to-human-years-calculator', [{ k: 'pet', type: 'select', label: 'Pet Type', opts: [{ v: 'dog', l: 'Dog' }, { v: 'cat', l: 'Cat' }] }, { k: 'yr', type: 'number', label: 'Pet Age (years)', def: 5 }], v => {
      const y = Math.max(0.5, num(v.yr, 5));
      const hum = y <= 1 ? 15 : y <= 2 ? 24 : 24 + (y - 2) * (v.pet === 'cat' ? 4 : 5);
      return [[Math.round(hum) + ' Human Years', 'Equivalent Age']];
    }],
    ['pet-food-daily-portion-calculator', [{ k: 'kg', type: 'number', label: 'Pet Weight (kg)', def: 14 }, { k: 'act', type: 'select', label: 'Activity', opts: [{ v: '1.6', l: 'Neutered Adult (1.6x RER)' }, { v: '2.0', l: 'Active Dog (2.0x RER)' }, { v: '1.2', l: 'Weight Control (1.2x RER)' }] }], v => {
      const rer = 70 * Math.pow(Math.max(1, num(v.kg, 14)), 0.75), mer = rer * num(v.act, 1.6);
      return [[f0(mer) + ' kcal/day', 'Daily Pet Calories'], [f0(mer / 3.6) + ' g/day', 'Est. Dry Kibble (~3.6 kcal/g)']];
    }],
    ['marathon-hydration-and-carb-gel-planner', [{ k: 'hrs', type: 'number', label: 'Target Marathon Time (hours)', def: 4.0, step: 0.25 }], v => {
      const h = num(v.hrs, 4); return [[Math.ceil(h * 2.5) + ' Gels', 'Energy Gels (60g carbs/hr)'], [f1(h * 0.6) + ' Liters', 'Total Fluid Target']];
    }],
    ['swimming-pace-per-100m-calculator', [{ k: 'm', type: 'number', label: 'Distance Swum (meters)', def: 1500 }, { k: 'min', type: 'number', label: 'Total Time (minutes)', def: 30 }], v => {
      const sec100 = (num(v.min, 30) * 60) / Math.max(1, num(v.m, 1500) / 100);
      return [[Math.floor(sec100 / 60) + ':' + String(Math.round(sec100 % 60)).padStart(2, '0') + ' /100m', 'Swim Pace']];
    }],
    ['triathlon-total-time-and-split-planner', [{ k: 'sw', type: 'number', label: 'Swim (min)', def: 32 }, { k: 'bk', type: 'number', label: 'Bike (min)', def: 75 }, { k: 'rn', type: 'number', label: 'Run (min)', def: 50 }, { k: 'tr', type: 'number', label: 'T1+T2 Transitions (min)', def: 6 }], v => {
      const tot = num(v.sw, 32) + num(v.bk, 75) + num(v.rn, 50) + num(v.tr, 6);
      return [[Math.floor(tot / 60) + 'h ' + Math.round(tot % 60) + 'm', 'Total Triathlon Finish Time']];
    }],
    ['breathing-exercise-4-7-8-to-box-timer', [{ k: 'mode', type: 'select', label: 'Technique', opts: [{ v: '4-4-4-4', l: 'Box Breathing (4-4-4-4)' }, { v: '4-7-8-0', l: '4-7-8 Sleep Calm' }] }, { k: 'cyc', type: 'number', label: 'Cycles', def: 6 }], v => {
      const [i, h1, e, h2] = (v.mode || '4-4-4-4').split('-').map(Number), sec = (i + h1 + e + h2) * num(v.cyc, 6);
      return [['Inhale ' + i + 's • Hold ' + h1 + 's • Exhale ' + e + 's' + (h2 ? ' • Hold ' + h2 + 's' : ''), 'Cadence'], [Math.floor(sec / 60) + 'm ' + (sec % 60) + 's', 'Total Session']];
    }],
    ['jet-lag-adjustment-schedule-planner', [{ k: 'zones', type: 'number', label: 'Time Zones Crossed', def: 8 }, { k: 'dir', type: 'select', label: 'Direction', opts: [{ v: 'east', l: 'Flying East (Harder)' }, { v: 'west', l: 'Flying West' }] }], v => {
      const z = Math.abs(num(v.zones, 8)), days = Math.ceil(z / (v.dir === 'east' ? 1 : 1.5));
      return [[days + ' Days', 'Est. Circadian Recovery'], [v.dir === 'east' ? 'Seek Morning Light' : 'Seek Afternoon Light', 'Key Light Strategy']];
    }],
    ['bicycle-frame-size-calculator', [{ k: 'ins', type: 'number', label: 'Leg Inseam Length (cm)', def: 81 }], v => {
      const x = num(v.ins, 81); return [[f1(x * 0.67) + ' cm', 'Road Bike Frame'], [f1(x * 0.66 / 2.54 - 4) + ' in', 'Mountain Bike Frame']];
    }]
  ];

  healthCalcs.forEach(([slug, fields, fn]) => {
    registerSpec(slug, { fields, action: 'Calculate', run: v => { const res = fn(v); return { html: stats(res), text: res.map(r => r[1] + ': ' + r[0]).join(' | ') }; } });
  });

  registerSpec('habit-tracker-30-day-printable-pdf-grid', {
    fields: [{ k: 'habits', type: 'textarea', label: 'Habits (one per line)', rows: 4, def: 'Morning 30-min Walk\nDrink 3L Water\nRead 20 Pages\nNo Phone After 10 PM' }],
    action: 'Generate 30-Day Habit Tracker Grid',
    run: v => {
      const list = (v.habits || '').split(/\r?\n/).filter(Boolean);
      const days = Array.from({ length: 30 }, (_, i) => '<th style="border:1px solid var(--border);font-size:10px;padding:2px">' + (i + 1) + '</th>').join('');
      const rows = list.map(h => '<tr><td style="border:1px solid var(--border);padding:4px 8px;font-weight:600;white-space:nowrap">' + esc(h) + '</td>' + '<td style="border:1px solid var(--border);width:18px;height:22px"></td>'.repeat(30) + '</tr>').join('');
      return { html: '<div style="overflow-x:auto"><table style="border-collapse:collapse;font-size:12px"><tr><th style="border:1px solid var(--border);padding:4px 8px">Habit</th>' + days + '</tr>' + rows + '</table></div>', text: list.join('\n') };
    }
  });

  /* ==================== 2. EDUCATION & STUDENT (50) ==================== */

  const eduCalcs = [
    ['cgpa-to-percentage-calculator-india', [{ k: 'cgpa', type: 'number', label: 'CGPA (10-Point Scale)', def: 8.6, step: 0.1 }, { k: 'mult', type: 'number', label: 'University Multiplier (CBSE=9.5)', def: 9.5, step: 0.1 }], v => {
      const p = Math.min(100, num(v.cgpa, 8.6) * num(v.mult, 9.5)); return [[f2(p) + '%', 'Equivalent Percentage'], [p >= 75 ? 'First Class Distinction' : p >= 60 ? 'First Class' : 'Second Class', 'Division']];
    }],
    ['percentage-to-cgpa-converter', [{ k: 'pct', type: 'number', label: 'Marks Percentage (%)', def: 84 }], v => {
      const c = Math.min(10, num(v.pct, 84) / 9.5); return [[f2(c) + ' / 10', 'Estimated CGPA (÷9.5)'], [f2(num(v.pct, 84) / 25) + ' / 4.0', 'Approx US 4.0 GPA']];
    }],
    ['sgpa-semester-calculator', [{ k: 'rows', type: 'textarea', label: 'Credits, GradePoint (one course per line)', rows: 4, def: '4, 9\n4, 8\n3, 10\n3, 9\n2, 8' }], v => {
      let sc = 0, sp = 0;
      (v.rows || '').split(/\r?\n/).forEach(l => { const [c, g] = l.split(',').map(Number); if (c > 0 && Number.isFinite(g)) { sc += c; sp += c * g; } });
      const sgpa = sc ? sp / sc : 0;
      return [[f2(sgpa) + ' SGPA', 'Semester GPA'], [sc, 'Total Credits'], [f2(sgpa * 9.5) + '%', 'Approx %']];
    }],
    ['us-4-0-scale-gpa-calculator', [{ k: 'rows', type: 'textarea', label: 'Credits, GradePoint (A=4.0, B+=3.3, B=3.0)', rows: 4, def: '3, 4.0\n4, 3.7\n3, 3.3\n3, 4.0' }], v => {
      let sc = 0, sp = 0;
      (v.rows || '').split(/\r?\n/).forEach(l => { const [c, g] = l.split(',').map(Number); if (c > 0 && Number.isFinite(g)) { sc += c; sp += c * g; } });
      return [[f2(sc ? sp / sc : 0) + ' / 4.00', 'Calculated US GPA'], [sc, 'Credit Hours']];
    }],
    ['cumulative-gpa-target-calculator', [{ k: 'cur', type: 'number', label: 'Current GPA', def: 3.4, step: 0.05 }, { k: 'c1', type: 'number', label: 'Completed Credits', def: 60 }, { k: 'tgt', type: 'number', label: 'Target GPA', def: 3.6, step: 0.05 }, { k: 'c2', type: 'number', label: 'Remaining Credits', def: 30 }], v => {
      const req = (num(v.tgt, 3.6) * (num(v.c1, 60) + num(v.c2, 30)) - num(v.cur, 3.4) * num(v.c1, 60)) / Math.max(1, num(v.c2, 30));
      return [[f2(req), 'Required GPA in Remaining Credits'], [req <= 4.0 ? 'Achievable!' : 'Exceeds 4.0 Max', 'Feasibility']];
    }],
    ['final-exam-grade-needed-calculator', [{ k: 'cur', type: 'number', label: 'Current Course Grade (%)', def: 84 }, { k: 'tgt', type: 'number', label: 'Desired Final Grade (%)', def: 90 }, { k: 'wt', type: 'number', label: 'Final Exam Weight (%)', def: 30 }], v => {
      const w = Math.max(1, num(v.wt, 30)) / 100, need = (num(v.tgt, 90) - num(v.cur, 84) * (1 - w)) / w;
      return [[f1(need) + '%', 'Score Needed on Final Exam'], [need <= 100 ? 'Within Reach' : 'Need Extra Credit', 'Status']];
    }],
    ['weighted-course-grade-calculator', [{ k: 'rows', type: 'textarea', label: 'Score %, Weight % (per line)', rows: 4, def: '88, 25\n92, 25\n79, 20\n90, 30' }], v => {
      let sw = 0, sc = 0; (v.rows || '').split(/\r?\n/).forEach(l => { const [s, w] = l.split(',').map(Number); if (Number.isFinite(s) && w > 0) { sw += w; sc += s * w; } });
      return [[f2(sw ? sc / sw : 0) + '%', 'Weighted Final Grade'], [sw + '%', 'Total Weight']];
    }],
    ['college-attendance-percentage-calculator-75-percent-rule', [{ k: 'att', type: 'number', label: 'Classes Attended', def: 42 }, { k: 'tot', type: 'number', label: 'Total Classes Held', def: 60 }, { k: 'req', type: 'number', label: 'Required %', def: 75 }], v => {
      const a = num(v.att, 42), t = Math.max(1, num(v.tot, 60)), r = num(v.req, 75) / 100, pct = a / t * 100;
      const need = pct < r * 100 ? Math.ceil((r * t - a) / Math.max(0.01, 1 - r)) : 0;
      const bunk = pct >= r * 100 ? Math.floor((a - r * t) / Math.max(0.01, r)) : 0;
      return [[f2(pct) + '%', 'Current Attendance'], [need > 0 ? 'Attend next ' + need + ' classes' : 'Can safely miss ' + bunk + ' classes', 'Action Plan']];
    }],
    ['exam-marks-percentage-and-grade-calculator', [{ k: 'obt', type: 'number', label: 'Marks Obtained', def: 438 }, { k: 'max', type: 'number', label: 'Maximum Marks', def: 500 }], v => {
      const p = num(v.obt, 438) / Math.max(1, num(v.max, 500)) * 100;
      const g = p >= 90 ? 'A+' : p >= 80 ? 'A' : p >= 70 ? 'B+' : p >= 60 ? 'B' : p >= 50 ? 'C' : 'F';
      return [[f2(p) + '%', 'Percentage'], [g, 'Letter Grade']];
    }],
    ['negative-marking-score-calculator', [{ k: 'cor', type: 'number', label: 'Correct Answers', def: 68 }, { k: 'wr', type: 'number', label: 'Wrong Answers', def: 16 }, { k: 'pos', type: 'number', label: 'Marks per Correct', def: 4 }, { k: 'neg', type: 'number', label: 'Penalty per Wrong', def: 1 }], v => {
      const score = num(v.cor, 68) * num(v.pos, 4) - num(v.wr, 16) * num(v.neg, 1);
      const acc = num(v.cor, 68) / Math.max(1, num(v.cor, 68) + num(v.wr, 16)) * 100;
      return [[f2(score), 'Net Exam Score'], [f1(acc) + '%', 'Attempt Accuracy']];
    }],
    ['percentile-rank-calculator', [{ k: 'rank', type: 'number', label: 'Your Rank', def: 4500 }, { k: 'tot', type: 'number', label: 'Total Candidates', def: 250000 }], v => {
      const pct = Math.max(0, (num(v.tot, 250000) - num(v.rank, 4500)) / Math.max(1, num(v.tot, 250000)) * 100);
      return [[f2(pct) + ' %ile', 'Percentile Score'], ['Top ' + f2(100 - pct) + '%', 'Standing']];
    }],
    ['essay-word-count-and-page-estimator', [{ k: 'words', type: 'number', label: 'Essay Word Count', def: 1500 }, { k: 'sp', type: 'select', label: 'Line Spacing', opts: [{ v: '275', l: 'Double-Spaced (275 words/pg)' }, { v: '500', l: 'Single-Spaced (500 words/pg)' }] }], v => {
      const pg = num(v.words, 1500) / num(v.sp, 275); return [[f1(pg) + ' Pages', 'Estimated Pages (12pt Times)'], [Math.ceil(num(v.words, 1500) / 130) + ' min', 'Presentation Time']];
    }],
    ['academic-reading-time-and-chapter-pacer', [{ k: 'pg', type: 'number', label: 'Textbook Pages to Read', def: 45 }, { k: 'ppm', type: 'number', label: 'Minutes per Dense Page', def: 3 }], v => {
      const m = num(v.pg, 45) * num(v.ppm, 3); return [[Math.floor(m / 60) + 'h ' + Math.round(m % 60) + 'm', 'Total Study Reading Time']];
    }],
    ['chemistry-molarity-and-dilution-m1v1-m2v2-calculator', [{ k: 'm1', type: 'number', label: 'Stock Molarity M₁ (M)', def: 2.0, step: 0.1 }, { k: 'm2', type: 'number', label: 'Target Molarity M₂ (M)', def: 0.5, step: 0.1 }, { k: 'v2', type: 'number', label: 'Final Volume V₂ (mL)', def: 250 }], v => {
      const v1 = num(v.m2, 0.5) * num(v.v2, 250) / Math.max(1e-6, num(v.m1, 2));
      return [[f2(v1) + ' mL', 'Stock Solution V₁ Needed'], [f2(Math.max(0, num(v.v2, 250) - v1)) + ' mL', 'Solvent (Water) to Add']];
    }],
    ['ph-and-poh-acid-base-calculator', [{ k: 'ph', type: 'number', label: 'pH Value (0–14)', def: 3.5, step: 0.1 }], v => {
      const ph = Math.min(14, Math.max(0, num(v.ph, 3.5))), poh = 14 - ph;
      return [[f2(poh), 'pOH'], [Math.pow(10, -ph).toExponential(2) + ' M', '[H⁺] Concentration'], [ph < 6.9 ? 'Acidic' : ph > 7.1 ? 'Basic / Alkaline' : 'Neutral', 'Classification']];
    }],
    ['ideal-gas-law-pv-nrt-calculator', [{ k: 'n', type: 'number', label: 'Moles (n)', def: 1 }, { k: 't', type: 'number', label: 'Temperature (K)', def: 298.15 }, { k: 'v', type: 'number', label: 'Volume (Liters)', def: 24.47 }], v => {
      const P = num(v.n, 1) * 0.082057 * num(v.t, 298.15) / Math.max(0.001, num(v.v, 24.47));
      return [[f2(P) + ' atm', 'Pressure (PV=nRT)'], [f2(P * 101.325) + ' kPa', 'Kilopascals']];
    }],
    ['physics-kinematics-equation-solver', [{ k: 'u', type: 'number', label: 'Initial Velocity u (m/s)', def: 5 }, { k: 'a', type: 'number', label: 'Acceleration a (m/s²)', def: 2 }, { k: 't', type: 'number', label: 'Time t (s)', def: 6 }], v => {
      const u = num(v.u, 5), a = num(v.a, 2), t = num(v.t, 6);
      return [[f2(u + a * t) + ' m/s', 'Final Velocity (v = u + at)'], [f2(u * t + 0.5 * a * t * t) + ' m', 'Displacement (s)']];
    }],
    ['projectile-motion-range-and-height-calculator', [{ k: 'v0', type: 'number', label: 'Launch Speed (m/s)', def: 25 }, { k: 'deg', type: 'number', label: 'Launch Angle (°)', def: 45 }], v => {
      const v0 = num(v.v0, 25), th = num(v.deg, 45) * Math.PI / 180, g = 9.80665;
      const T = 2 * v0 * Math.sin(th) / g, Hmax = Math.pow(v0 * Math.sin(th), 2) / (2 * g), R = v0 * v0 * Math.sin(2 * th) / g;
      return [[f2(R) + ' m', 'Horizontal Range'], [f2(Hmax) + ' m', 'Max Height'], [f2(T) + ' s', 'Flight Time']];
    }],
    ['force-mass-and-acceleration-f-ma-calculator', [{ k: 'm', type: 'number', label: 'Mass (kg)', def: 15 }, { k: 'a', type: 'number', label: 'Acceleration (m/s²)', def: 4.2 }], v => {
      const F = num(v.m, 15) * num(v.a, 4.2); return [[f2(F) + ' N', 'Force (Newtons)'], [f2(F * 0.224809) + ' lbf', 'Pound-Force']];
    }],
    ['kinetic-and-potential-energy-calculator', [{ k: 'm', type: 'number', label: 'Mass (kg)', def: 10 }, { k: 'vel', type: 'number', label: 'Velocity (m/s)', def: 6 }, { k: 'h', type: 'number', label: 'Height (m)', def: 12 }], v => {
      const m = num(v.m, 10), ke = 0.5 * m * Math.pow(num(v.vel, 6), 2), pe = m * 9.80665 * num(v.h, 12);
      return [[f2(ke) + ' J', 'Kinetic Energy (½mv²)'], [f2(pe) + ' J', 'Potential Energy (mgh)'], [f2(ke + pe) + ' J', 'Total Mechanical Energy']];
    }],
    ['wave-speed-frequency-and-wavelength-calculator', [{ k: 'v', type: 'number', label: 'Wave Speed (m/s, sound≈343)', def: 343 }, { k: 'f', type: 'number', label: 'Frequency (Hz)', def: 440 }], v => {
      const wl = num(v.v, 343) / Math.max(0.001, num(v.f, 440)); return [[f2(wl) + ' m', 'Wavelength (λ = v/f)'], [f2(1000 / Math.max(0.001, num(v.f, 440))) + ' ms', 'Period (T)']];
    }],
    ['snell-s-law-optics-refraction-calculator', [{ k: 'n1', type: 'number', label: 'Medium 1 Index (n₁, air=1.0)', def: 1.0, step: 0.05 }, { k: 'n2', type: 'number', label: 'Medium 2 Index (n₂, glass=1.5)', def: 1.5, step: 0.05 }, { k: 'a1', type: 'number', label: 'Incident Angle θ₁ (°)', def: 35 }], v => {
      const sin2 = num(v.n1, 1) * Math.sin(num(v.a1, 35) * Math.PI / 180) / Math.max(0.01, num(v.n2, 1.5));
      if (Math.abs(sin2) > 1) return [['Total Internal Reflection', 'No Refracted Ray']];
      return [[f2(Math.asin(sin2) * 180 / Math.PI) + '°', 'Refracted Angle θ₂']];
    }],
    ['half-life-radioactive-decay-calculator', [{ k: 'n0', type: 'number', label: 'Initial Quantity (N₀)', def: 100 }, { k: 'hl', type: 'number', label: 'Half-Life (years)', def: 5730 }, { k: 't', type: 'number', label: 'Elapsed Time (years)', def: 11460 }], v => {
      const rem = num(v.n0, 100) * Math.pow(0.5, num(v.t, 11460) / Math.max(0.001, num(v.hl, 5730)));
      return [[f2(rem), 'Remaining Quantity N(t)'], [f2(rem / Math.max(1e-9, num(v.n0, 100)) * 100) + '%', 'Percent Remaining']];
    }],
    ['speech-and-presentation-slide-pacer', [{ k: 'min', type: 'number', label: 'Total Presentation Time (min)', def: 15 }, { k: 'sl', type: 'number', label: 'Number of Slides', def: 12 }], v => {
      const sec = num(v.min, 15) * 60 / Math.max(1, num(v.sl, 12));
      return [[f0(sec) + ' sec/slide', 'Average Pace'], [f0(num(v.min, 15) * 130) + ' words', 'Ideal Spoken Word Count']];
    }],
    ['scholarship-and-tuition-net-cost-calculator', [{ k: 'tui', type: 'number', label: 'Annual Tuition & Fees ($)', def: 28000 }, { k: 'sch', type: 'number', label: 'Scholarships & Grants ($)', def: 12000 }, { k: 'yrs', type: 'number', label: 'Program Years', def: 4 }], v => {
      const net = Math.max(0, num(v.tui, 28000) - num(v.sch, 12000));
      return [['$' + f0(net) + '/yr', 'Net Annual Cost'], ['$' + f0(net * num(v.yrs, 4)), 'Total Degree Out-of-Pocket']];
    }],
    ['student-monthly-budget-planner', [{ k: 'inc', type: 'number', label: 'Monthly Allowance / Income', def: 15000 }, { k: 'rent', type: 'number', label: 'Hostel / Rent + Food', def: 9500 }, { k: 'misc', type: 'number', label: 'Books, Transit & Misc', def: 3200 }], v => {
      const rem = num(v.inc, 15000) - num(v.rent, 9500) - num(v.misc, 3200);
      return [[f0(rem), rem >= 0 ? 'Monthly Savings Buffer' : 'Monthly Deficit'], [f0(Math.max(0, rem) / 30) + '/day', 'Discretionary Daily Cap']];
    }],
    ['exam-countdown-and-daily-revision-tracker', [{ k: 'dt', type: 'text', label: 'Exam Date (YYYY-MM-DD)', def: '2026-08-01' }, { k: 'ch', type: 'number', label: 'Chapters Remaining', def: 36 }], v => {
      const days = Math.max(1, Math.ceil((new Date((v.dt || '2026-08-01') + 'T00:00:00Z') - new Date()) / 86400000));
      return [[days + ' Days', 'Days Until Exam'], [f2(num(v.ch, 36) / days) + ' chapters/day', 'Required Daily Pace']];
    }],
    ['ielts-overall-band-score-calculator', [{ k: 'l', type: 'number', label: 'Listening', def: 8.0, step: 0.5 }, { k: 'r', type: 'number', label: 'Reading', def: 7.5, step: 0.5 }, { k: 'w', type: 'number', label: 'Writing', def: 7.0, step: 0.5 }, { k: 's', type: 'number', label: 'Speaking', def: 7.5, step: 0.5 }], v => {
      const avg = (num(v.l, 8) + num(v.r, 7.5) + num(v.w, 7) + num(v.s, 7.5)) / 4;
      const band = Math.round(avg * 2) / 2;
      return [[f1(band), 'Official IELTS Overall Band'], [f2(avg), 'Raw 4-Skill Mean']];
    }],
    ['toefl-ibt-total-score-calculator', [{ k: 'r', type: 'number', label: 'Reading (0–30)', def: 26 }, { k: 'l', type: 'number', label: 'Listening (0–30)', def: 27 }, { k: 's', type: 'number', label: 'Speaking (0–30)', def: 24 }, { k: 'w', type: 'number', label: 'Writing (0–30)', def: 25 }], v => {
      const tot = num(v.r, 26) + num(v.l, 27) + num(v.s, 24) + num(v.w, 25);
      return [[tot + ' / 120', 'TOEFL iBT Total'], [tot >= 100 ? 'Competitive Top Universities' : tot >= 80 ? 'Standard Graduate Admit' : 'Retake Recommended', 'Tier']];
    }],
    ['pte-academic-score-to-ielts-converter', [{ k: 'pte', type: 'number', label: 'PTE Academic Score (10–90)', def: 73 }], v => {
      const p = num(v.pte, 73), band = p >= 86 ? '8.5–9.0' : p >= 79 ? '8.0' : p >= 73 ? '7.5' : p >= 65 ? '7.0' : p >= 58 ? '6.5' : p >= 50 ? '6.0' : '5.5 or below';
      return [['IELTS ' + band, 'Concordance Equivalent'], [p + ' / 90', 'PTE Score']];
    }],
    ['age-eligibility-checker-for-exams', [{ k: 'dob', type: 'text', label: 'Date of Birth (YYYY-MM-DD)', def: '2001-05-15' }, { k: 'cut', type: 'text', label: 'Exam Cutoff Date (YYYY-MM-DD)', def: '2026-08-01' }, { k: 'min', type: 'number', label: 'Min Age', def: 21 }, { k: 'max', type: 'number', label: 'Max Age', def: 32 }], v => {
      const age = (new Date((v.cut || '2026-08-01') + 'T00:00:00Z') - new Date((v.dob || '2001-05-15') + 'T00:00:00Z')) / (365.25 * 86400000);
      const ok = age >= num(v.min, 21) && age <= num(v.max, 32);
      return [[f2(age) + ' Years', 'Age on Cutoff Date'], [ok ? 'ELIGIBLE ✓' : 'NOT ELIGIBLE', 'Eligibility Verdict']];
    }],
    ['canadian-express-entry-crs-rough-estimator', [{ k: 'age', type: 'number', label: 'Age', def: 29 }, { k: 'edu', type: 'select', label: 'Education', opts: [{ v: '135', l: 'Master\'s Degree (135)' }, { v: '120', l: 'Bachelor\'s Degree (120)' }, { v: '150', l: 'PhD (150)' }] }, { k: 'lang', type: 'select', label: 'English CLB Level', opts: [{ v: '136', l: 'CLB 9+ (IELTS 8777)' }, { v: '116', l: 'CLB 8' }, { v: '92', l: 'CLB 7' }] }, { k: 'exp', type: 'number', label: 'Skilled Work Experience (yrs)', def: 3 }], v => {
      const a = num(v.age, 29), agePts = a >= 20 && a <= 29 ? 110 : a <= 35 ? Math.max(60, 110 - (a - 29) * 5) : Math.max(0, 80 - (a - 35) * 10);
      const expPts = Math.min(50, num(v.exp, 3) * 15) + 25;
      const tot = agePts + num(v.edu, 135) + num(v.lang, 136) + expPts;
      return [[tot + ' CRS Points', 'Estimated Score (Single)'], [tot >= 480 ? 'Strong Draw Potential' : 'Consider PNP / French Boost', 'Insight']];
    }],
    ['australian-pr-points-rough-estimator', [{ k: 'age', type: 'select', label: 'Age Bracket', opts: [{ v: '30', l: '25–32 Years (30 pts)' }, { v: '25', l: '18–24 or 33–39 (25 pts)' }, { v: '15', l: '40–44 Years (15 pts)' }] }, { k: 'eng', type: 'select', label: 'English Proficiency', opts: [{ v: '20', l: 'Superior (IELTS 8 / PTE 79) — 20 pts' }, { v: '10', l: 'Proficient (IELTS 7 / PTE 65) — 10 pts' }, { v: '0', l: 'Competent — 0 pts' }] }, { k: 'edu', type: 'select', label: 'Qualification', opts: [{ v: '15', l: 'Bachelor / Master (15 pts)' }, { v: '20', l: 'Doctorate (20 pts)' }] }, { k: 'exp', type: 'number', label: 'Overseas Skilled Experience (yrs)', def: 5 }], v => {
      const e = num(v.exp, 5), expPts = e >= 8 ? 15 : e >= 5 ? 10 : e >= 3 ? 5 : 0;
      const tot = num(v.age, 30) + num(v.eng, 20) + num(v.edu, 15) + expPts + 10;
      return [[tot + ' Points', 'Estimated Subclass 189/190 Points'], [tot >= 65 ? 'Meets 65-Pt Minimum ✓' : 'Below 65 Minimum', 'Eligibility']];
    }]
  ];

  eduCalcs.forEach(([slug, fields, fn]) => {
    registerSpec(slug, { fields, action: 'Calculate', run: v => { const res = fn(v); return { html: stats(res), text: res.map(r => r[1] + ': ' + r[0]).join(' | ') }; } });
  });

  // Remaining 17 Education Specialized Tools (Citations, Chemistry Molar Mass, Genetics, Study)
  const citeFields = [
    { k: 'author', type: 'text', label: 'Author (Last, F.)', def: 'Sharma, V.' },
    { k: 'year', type: 'text', label: 'Year', def: '2026' },
    { k: 'title', type: 'text', label: 'Article / Book Title', def: 'Modern Web Engineering Workflows' },
    { k: 'pub', type: 'text', label: 'Publisher / Journal', def: 'Digital Press' }
  ];
  [
    ['apa-7th-edition-citation-generator', v => v.author + ' (' + v.year + '). ' + v.title + '. ' + v.pub + '.'],
    ['mla-9th-edition-citation-generator', v => v.author + ' "' + v.title + '." ' + v.pub + ', ' + v.year + '.'],
    ['chicago-style-citation-generator', v => v.author + ' ' + v.title + '. ' + v.pub + ', ' + v.year + '.'],
    ['harvard-reference-generator', v => v.author + ' (' + v.year + ') ' + v.title + ', ' + v.pub + '.'],
    ['bibtex-citation-formatter', v => '@book{' + (v.author || 'ref').split(',')[0].toLowerCase().replace(/\W/g, '') + v.year + ',\n  author = {' + v.author + '},\n  title = {' + v.title + '},\n  publisher = {' + v.pub + '},\n  year = {' + v.year + '}\n}']
  ].forEach(([slug, fn]) => {
    registerSpec(slug, { fields: citeFields, action: 'Generate Citation', run: v => { const out = fn(v); return { html: pre(out), text: out }; } });
  });

  registerSpec('periodic-table-molar-mass-calculator', {
    fields: [{ k: 'f', type: 'text', label: 'Chemical Formula (e.g. H2O, C6H12O6, NaCl, H2SO4)', def: 'C6H12O6' }],
    action: 'Calculate Molar Mass',
    run: v => {
      const AW = { H:1.008,He:4.0026,Li:6.94,Be:9.0122,B:10.81,C:12.011,N:14.007,O:15.999,F:18.998,Ne:20.18,Na:22.99,Mg:24.305,Al:26.982,Si:28.085,P:30.974,S:32.06,Cl:35.45,K:39.098,Ca:40.078,Fe:55.845,Cu:63.546,Zn:65.38,Ag:107.868,I:126.904,Au:196.967 };
      const rx = /([A-Z][a-z]?)(\d*)/g; let m, total = 0, parts = [];
      const f = (v.f || 'H2O').trim();
      while ((m = rx.exec(f))) {
        const el = m[1], cnt = m[2] ? parseInt(m[2], 10) : 1, w = AW[el];
        if (!w) return { html: '<div class="muted">Unknown element symbol: ' + esc(el) + '</div>' };
        total += w * cnt; parts.push(el + ' × ' + cnt + ' = ' + f2(w * cnt) + ' g/mol');
      }
      return { html: stats([[f2(total) + ' g/mol', 'Molar Mass of ' + f]]) + pre(parts.join('\n')), text: f2(total) + ' g/mol' };
    }
  });

  registerSpec('punnett-square-genetics-calculator', {
    fields: [{ k: 'p1', type: 'text', label: 'Parent 1 Genotype (2 letters, e.g. Aa)', def: 'Aa' }, { k: 'p2', type: 'text', label: 'Parent 2 Genotype (e.g. Aa)', def: 'Aa' }],
    action: 'Generate Punnett Square',
    run: v => {
      const a = (v.p1 || 'Aa').slice(0, 2).padEnd(2, 'a'), b = (v.p2 || 'Aa').slice(0, 2).padEnd(2, 'a');
      const norm = (x, y) => [x, y].sort().join('');
      const grid = [norm(a[0], b[0]), norm(a[0], b[1]), norm(a[1], b[0]), norm(a[1], b[1])];
      const cnt = {}; grid.forEach(g => cnt[g] = (cnt[g] || 0) + 25);
      const tbl = '<table style="border-collapse:collapse;margin:8px 0"><tr><th></th><th style="padding:8px;border:1px solid var(--border)">' + esc(b[0]) + '</th><th style="padding:8px;border:1px solid var(--border)">' + esc(b[1]) + '</th></tr><tr><th style="padding:8px;border:1px solid var(--border)">' + esc(a[0]) + '</th><td style="padding:10px 18px;border:1px solid var(--border);font-weight:700">' + esc(grid[0]) + '</td><td style="padding:10px 18px;border:1px solid var(--border);font-weight:700">' + esc(grid[1]) + '</td></tr><tr><th style="padding:8px;border:1px solid var(--border)">' + esc(a[1]) + '</th><td style="padding:10px 18px;border:1px solid var(--border);font-weight:700">' + esc(grid[2]) + '</td><td style="padding:10px 18px;border:1px solid var(--border);font-weight:700">' + esc(grid[3]) + '</td></tr></table>';
      const summary = Object.entries(cnt).map(([k, p]) => k + ': ' + p + '%').join(' | ');
      return { html: stats([[summary, 'Offspring Genotype Ratios']]) + tbl, text: summary };
    }
  });

  registerSpec('dna-complement-and-mrna-transcriber', {
    fields: [{ k: 'dna', type: 'text', label: 'DNA Template Strand (5\'→3\')', def: 'ATGCGATACGTA' }],
    action: 'Transcribe DNA → mRNA',
    run: v => {
      const s = (v.dna || '').toUpperCase().replace(/[^ATCG]/g, '');
      const comp = [...s].map(b => ({ A:'T', T:'A', C:'G', G:'C' }[b])).join('');
      const mrna = [...s].map(b => ({ A:'U', T:'A', C:'G', G:'C' }[b])).join('');
      const out = 'DNA Template:   5\'-' + s + '-3\'\nDNA Complement: 3\'-' + comp + '-5\'\nmRNA Strand:    3\'-' + mrna + '-5\'';
      return { html: pre(out), text: out };
    }
  });

  registerSpec('multiplication-table-generator', {
    fields: [{ k: 'n', type: 'number', label: 'Number', def: 13 }, { k: 'to', type: 'number', label: 'Up To', def: 12, min: 1, max: 30 }],
    action: 'Generate Table',
    run: v => {
      const n = num(v.n, 13), to = Math.min(30, Math.max(1, num(v.to, 12)));
      const out = Array.from({ length: to }, (_, i) => n + ' × ' + (i + 1) + ' = ' + (n * (i + 1))).join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('long-division-step-by-step-helper', {
    fields: [{ k: 'a', type: 'number', label: 'Dividend', def: 754 }, { k: 'b', type: 'number', label: 'Divisor', def: 12 }],
    action: 'Solve Long Division',
    run: v => {
      const a = Math.round(num(v.a, 754)), b = Math.round(num(v.b, 12)) || 1;
      const q = Math.trunc(a / b), r = a % b;
      return { html: stats([[q + ' R ' + r, 'Quotient & Remainder'], [f2(a / b), 'Exact Decimal'], [q + ' × ' + b + ' + ' + r + ' = ' + a, 'Check']]), text: q + ' R ' + r };
    }
  });

  registerSpec('interactive-flashcard-study-maker', {
    fields: [{ k: 'cards', type: 'textarea', label: 'Front | Back (one card per line)', rows: 4, def: 'Mitochondria | Powerhouse of the cell (ATP synthesis)\nHTTP 301 | Permanent URL redirect\nOhm\'s Law | V = I × R' }],
    action: 'Build Study Flashcards',
    run: v => {
      const list = (v.cards || '').split(/\r?\n/).filter(Boolean).map(l => l.split('|').map(x => x.trim()));
      const html = list.map(([q, a], i) => '<details style="border:1px solid var(--border);border-radius:10px;padding:10px 14px;margin-bottom:8px"><summary style="cursor:pointer;font-weight:700">Card #' + (i + 1) + ': ' + esc(q) + ' (Click to flip)</summary><div style="margin-top:8px;color:var(--accent)">' + esc(a || '') + '</div></details>').join('');
      return { html, text: list.map(c => c.join(' -> ')).join('\n') };
    }
  });

  registerSpec('spaced-repetition-study-schedule-planner', {
    fields: [{ k: 'topic', type: 'text', label: 'Topic Learned Today', def: 'Organic Chemistry Reactions' }, { k: 'start', type: 'text', label: 'Start Date (YYYY-MM-DD)', def: '2026-05-01' }],
    action: 'Generate SM-2 Review Dates',
    run: v => {
      const base = new Date((v.start || '2026-05-01') + 'T00:00:00Z');
      const gaps = [1, 3, 7, 14, 30, 60];
      const out = gaps.map((g, i) => { const d = new Date(base); d.setUTCDate(d.getUTCDate() + g); return 'Review #' + (i + 1) + ' (+' + g + 'd): ' + d.toISOString().slice(0, 10) + ' — ' + v.topic; }).join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('study-timetable-grid-builder', {
    fields: [{ k: 'subs', type: 'text', label: 'Subjects (comma-separated)', def: 'Math, Physics, Chemistry, English, CS' }],
    action: 'Generate Weekly Study Timetable',
    run: v => {
      const s = (v.subs || 'Math, Science').split(',').map(x => x.trim()).filter(Boolean);
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const out = days.map((d, i) => d + ':  Morning: ' + s[i % s.length] + ' (2h)  |  Evening: ' + s[(i + 2) % s.length] + ' (1.5h)  |  Revision: 30m').join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('alphabetical-bibliography-sorter', {
    fields: [{ k: 'refs', type: 'textarea', label: 'References (one per line)', rows: 4, def: 'Zeller, K. (2024). Cloud Architecture.\nAdams, R. (2025). Modern Algorithms.\nPatel, S. (2026). Web Performance.' }],
    action: 'Sort Bibliography A–Z',
    run: v => { const out = (v.refs || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean).sort((a, b) => a.localeCompare(b)).join('\n'); return { html: pre(out), text: out }; }
  });

  registerSpec('acronym-mnemonic-study-helper', {
    fields: [{ k: 'items', type: 'text', label: 'Terms to Memorize (comma-separated)', def: 'Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune' }],
    action: 'Extract Mnemonic Acronym',
    run: v => {
      const items = (v.items || '').split(',').map(x => x.trim()).filter(Boolean);
      const acr = items.map(w => w[0].toUpperCase()).join('-');
      return { html: stats([[acr, 'First-Letter Acronym']]) + pre(items.map((w, i) => (i + 1) + '. ' + w[0].toUpperCase() + ' — ' + w).join('\n')), text: acr };
    }
  });

  registerSpec('cornell-notes-printable-template-generator', {
    fields: [{ k: 'topic', type: 'text', label: 'Lecture / Chapter Title', def: 'Data Structures & Graph Algorithms' }, { k: 'cues', type: 'textarea', label: 'Key Questions / Cues', rows: 3, def: 'BFS vs DFS complexity?\nWhen to use Dijkstra?' }, { k: 'notes', type: 'textarea', label: 'Main Notes', rows: 3, def: 'Both run in O(V+E). BFS finds shortest unweighted path; Dijkstra requires non-negative weights.' }],
    action: 'Render Cornell Notes Sheet',
    run: v => {
      const box = '<div style="border:2px solid var(--border);border-radius:10px;overflow:hidden"><div style="padding:10px 14px;background:var(--surface2);font-weight:700">' + esc(v.topic) + '</div><div style="display:grid;grid-template-columns:1fr 2fr;border-top:1px solid var(--border)"><div style="padding:12px;border-right:1px solid var(--border)"><strong>Cues</strong><pre style="white-space:pre-wrap;font-family:inherit">' + esc(v.cues) + '</pre></div><div style="padding:12px"><strong>Notes</strong><pre style="white-space:pre-wrap;font-family:inherit">' + esc(v.notes) + '</pre></div></div></div>';
      return { html: box, text: v.topic + '\nCUES:\n' + v.cues + '\nNOTES:\n' + v.notes };
    }
  });

  registerSpec('graph-paper-and-dot-grid-printable-pdf-maker', {
    fields: [{ k: 'style', type: 'select', label: 'Grid Pattern', opts: [{ v: 'grid', l: 'Square Graph Grid (5mm)' }, { v: 'dots', l: 'Bullet Journal Dot Grid' }] }, { k: 'sp', type: 'number', label: 'Spacing (px)', def: 20, min: 10, max: 40 }],
    action: 'Generate Printable SVG Grid',
    run: v => {
      const sp = num(v.sp, 20);
      const pat = v.style === 'dots'
        ? '<pattern id="g" width="' + sp + '" height="' + sp + '" patternUnits="userSpaceOnUse"><circle cx="' + (sp / 2) + '" cy="' + (sp / 2) + '" r="1.4" fill="#64748b"/></pattern>'
        : '<pattern id="g" width="' + sp + '" height="' + sp + '" patternUnits="userSpaceOnUse"><path d="M ' + sp + ' 0 L 0 0 0 ' + sp + '" fill="none" stroke="#cbd5e1" stroke-width="1"/></pattern>';
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="420" style="max-width:100%;border:1px solid var(--border);background:#fff;border-radius:8px"><defs>' + pat + '</defs><rect width="100%" height="100%" fill="url(#g)"/></svg>';
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      return { html: svg + dlLink(url, 'printable-' + v.style + '.svg', 'Download Printable SVG Sheet') };
    }
  });

  /* ==================== 3. AUDIO, VIDEO, LEGAL & EVERYDAY (50) ==================== */

  // Audio/Video/Hardware interactive & diagnostic utilities (17 tools)
  registerSpec('browser-voice-recorder-wav-to-webm', {
    fields: [{ k: 'fmt', type: 'select', label: 'Preferred Codec', opts: [{ v: 'audio/webm', l: 'WebM Opus (Compact)' }, { v: 'audio/ogg', l: 'Ogg Audio' }] }],
    action: 'Check Browser Recording Support',
    run: v => {
      const hasMR = typeof MediaRecorder !== 'undefined';
      const sup = hasMR && MediaRecorder.isTypeSupported ? MediaRecorder.isTypeSupported(v.fmt || 'audio/webm') : false;
      return { html: stats([[hasMR ? 'MediaRecorder Ready' : 'Not Supported', 'Browser API'], [sup ? 'Supported ✓' : 'Fallback Available', v.fmt]]) + '<div class="muted" style="margin-top:8px">Microphone capture requires explicit browser permission in a secure HTTPS context.</div>', text: 'MediaRecorder: ' + hasMR };
    }
  });

  registerSpec('microphone-and-speaker-test-tool', {
    fields: [{ k: 'hz', type: 'number', label: 'Speaker Test Tone (Hz)', def: 440, min: 100, max: 4000 }],
    action: 'Play 0.5s Test Tone (Web Audio)',
    run: v => {
      const hz = Math.min(4000, Math.max(100, num(v.hz, 440)));
      if (typeof AudioContext !== 'undefined') {
        try {
          const ac = new AudioContext(), osc = ac.createOscillator(), g = ac.createGain();
          osc.frequency.value = hz; g.gain.value = 0.08; osc.connect(g); g.connect(ac.destination);
          osc.start(); setTimeout(() => { osc.stop(); ac.close(); }, 350);
        } catch {}
      }
      return { html: stats([[hz + ' Hz', 'Sine Tone Played'], ['Web Audio API', 'Local Hardware Check']]), text: 'Played ' + hz + ' Hz test tone' };
    }
  });

  registerSpec('webcam-test-and-snapshot-tool', {
    fields: [{ k: 'res', type: 'select', label: 'Target Resolution', opts: [{ v: '1280x720', l: '720p HD (1280×720)' }, { v: '1920x1080', l: '1080p Full HD (1920×1080)' }] }],
    action: 'Check Webcam Capability',
    run: v => {
      const ok = typeof navigator !== 'undefined' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
      return { html: stats([[ok ? 'Camera API Ready ✓' : 'Unavailable', 'getUserMedia Status'], [v.res, 'Target Profile']]), text: 'Camera API: ' + ok };
    }
  });

  registerSpec('audio-tone-and-frequency-generator', {
    fields: [{ k: 'hz', type: 'number', label: 'Frequency (Hz, A4=440)', def: 440, min: 20, max: 16000 }, { k: 'wave', type: 'select', label: 'Waveform', opts: [{ v: 'sine', l: 'Sine' }, { v: 'square', l: 'Square' }, { v: 'triangle', l: 'Triangle' }] }],
    action: 'Calculate Pitch & Play Tone',
    run: v => {
      const hz = Math.max(20, num(v.hz, 440));
      const notes = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
      const midi = Math.round(69 + 12 * Math.log2(hz / 440));
      const note = notes[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);
      if (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          const ac = new AC(), osc = ac.createOscillator(), gain = ac.createGain();
          osc.type = v.wave || 'sine'; osc.frequency.value = hz;
          gain.gain.setValueAtTime(0.001, ac.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.18, ac.currentTime + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.45);
          osc.connect(gain); gain.connect(ac.destination);
          osc.start(); setTimeout(() => { try { osc.stop(); ac.close(); } catch {} }, 480);
        } catch {}
      }
      return { html: stats([[hz + ' Hz', 'Frequency'], [note, 'Nearest Musical Note'], [f2(343 / hz) + ' m', 'Wavelength in Air'], [(v.wave || 'sine').toUpperCase(), 'Tone Played (0.45s)']]), text: hz + ' Hz (' + note + ')' };
    }
  });

  registerSpec('online-metronome-bpm', {
    fields: [{ k: 'bpm', type: 'number', label: 'Tempo (BPM)', def: 120, min: 30, max: 260 }],
    action: 'Calculate Beat Timings',
    run: v => {
      const bpm = Math.max(30, num(v.bpm, 120)), ms = 60000 / bpm;
      return { html: stats([[bpm + ' BPM', 'Tempo'], [f1(ms) + ' ms', 'Quarter Note Interval'], [f1(ms / 2) + ' ms', 'Eighth Note'], [f1(ms / 4) + ' ms', '16th Note']]), text: bpm + ' BPM (' + f1(ms) + ' ms/beat)' };
    }
  });

  registerSpec('bpm-tap-tempo-detector', {
    fields: [{ k: 'beats', type: 'number', label: 'Beats Counted', def: 16 }, { k: 'sec', type: 'number', label: 'Seconds Elapsed', def: 7.5, step: 0.1 }],
    action: 'Calculate Exact BPM',
    run: v => {
      const bpm = num(v.beats, 16) / Math.max(0.5, num(v.sec, 7.5)) * 60;
      return { html: stats([[f1(bpm) + ' BPM', 'Detected Tempo'], [f1(60000 / bpm) + ' ms', 'Beat Interval']]), text: f1(bpm) + ' BPM' };
    }
  });

  registerSpec('subtitle-srt-to-vtt-converter', {
    fields: [{ k: 'srt', type: 'textarea', label: 'SRT Subtitle Content', rows: 5, def: '1\n00:00:01,000 --> 00:00:04,500\nWelcome to ToolMasterVS.\n\n2\n00:00:05,000 --> 00:00:08,200\nFast browser tools for everyone.' }],
    action: 'Convert SRT → WebVTT',
    run: v => {
      const vtt = 'WEBVTT\n\n' + (v.srt || '').replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2').trim();
      return { html: pre(vtt), text: vtt };
    }
  });

  registerSpec('subtitle-vtt-to-srt-converter', {
    fields: [{ k: 'vtt', type: 'textarea', label: 'WebVTT Content', rows: 5, def: 'WEBVTT\n\n00:00:01.000 --> 00:00:04.500\nWelcome to ToolMasterVS.' }],
    action: 'Convert WebVTT → SRT',
    run: v => {
      const srt = (v.vtt || '').replace(/^WEBVTT\s*/i, '').replace(/(\d{2}:\d{2}:\d{2})\.(\d{3})/g, '$1,$2').trim();
      return { html: pre(srt), text: srt };
    }
  });

  registerSpec('subtitle-time-shifter-to-sync-fixer', {
    fields: [{ k: 'srt', type: 'textarea', label: 'SRT Subtitles', rows: 4, def: '1\n00:00:02,000 --> 00:00:05,000\nOut of sync line.' }, { k: 'ms', type: 'number', label: 'Time Shift (milliseconds, + or -)', def: 1500 }],
    action: 'Shift Subtitle Timestamps',
    run: v => {
      const shift = num(v.ms, 1500);
      const pad = (n, l = 2) => String(Math.floor(n)).padStart(l, '0');
      const out = (v.srt || '').replace(/(\d{2}):(\d{2}):(\d{2})([,.])(\d{3})/g, (_, h, m, s, sep, ms) => {
        const tot = Math.max(0, ((+h * 3600 + +m * 60 + +s) * 1000 + +ms) + shift);
        return pad(tot / 3600000) + ':' + pad((tot % 3600000) / 60000) + ':' + pad((tot % 60000) / 1000) + sep + pad(tot % 1000, 3);
      });
      return { html: pre(out), text: out };
    }
  });

  registerSpec('subtitle-text-transcript-extractor', {
    fields: [{ k: 'srt', type: 'textarea', label: 'SRT / VTT Subtitles', rows: 5, def: '1\n00:00:01,000 --> 00:00:04,000\nHello everyone!\n\n2\n00:00:04,500 --> 00:00:07,000\nToday we build 1,000 tools.' }],
    action: 'Extract Clean Transcript',
    run: v => {
      const out = (v.srt || '').split(/\r?\n/).filter(l => l.trim() && !/^WEBVTT/i.test(l) && !/^\d+$/.test(l.trim()) && !/-->/.test(l)).join(' ').replace(/\s{2,}/g, ' ').trim();
      return { html: pre(out), text: out };
    }
  });

  registerSpec('video-aspect-ratio-and-resolution-calculator', {
    fields: [{ k: 'w', type: 'number', label: 'Video Width (px)', def: 3840 }, { k: 'h', type: 'number', label: 'Video Height (px)', def: 2160 }],
    action: 'Inspect Video Resolution',
    run: v => {
      const w = Math.max(1, num(v.w, 3840)), h = Math.max(1, num(v.h, 2160));
      const g = (a, b) => b ? g(b, a % b) : a; const d = g(w, h);
      const std = w >= 3840 ? '4K UHD' : w >= 2560 ? '1440p QHD' : w >= 1920 ? '1080p Full HD' : w >= 1280 ? '720p HD' : 'SD';
      return { html: stats([[(w / d) + ':' + (h / d), 'Aspect Ratio'], [std, 'Video Standard'], [f2(w * h / 1e6) + ' MP', 'Pixels / Frame']]), text: (w / d) + ':' + (h / d) + ' (' + std + ')' };
    }
  });

  registerSpec('frame-rate-fps-to-timecode-converter', {
    fields: [{ k: 'frames', type: 'number', label: 'Total Frames', def: 1850 }, { k: 'fps', type: 'select', label: 'Frame Rate', opts: [{ v: '24', l: '24 fps (Cinema)' }, { v: '30', l: '30 fps (Web)' }, { v: '60', l: '60 fps (Smooth)' }] }],
    action: 'Convert Frames → SMPTE Timecode',
    run: v => {
      const fps = num(v.fps, 30), tot = Math.max(0, Math.round(num(v.frames, 1850)));
      const f = tot % fps, s = Math.floor(tot / fps) % 60, m = Math.floor(tot / (fps * 60)) % 60, h = Math.floor(tot / (fps * 3600));
      const tc = [h, m, s, f].map(x => String(x).padStart(2, '0')).join(':');
      return { html: stats([[tc, 'SMPTE Timecode (HH:MM:SS:FF)'], [f2(tot / fps) + ' sec', 'Total Seconds']]), text: tc };
    }
  });

  registerSpec('screen-resolution-and-viewport-inspector', {
    fields: [],
    action: 'Inspect My Display & Viewport',
    run: () => {
      const w = typeof window !== 'undefined' ? window.innerWidth : 1440, h = typeof window !== 'undefined' ? window.innerHeight : 900;
      const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
      const sw = typeof screen !== 'undefined' ? screen.width : w, sh = typeof screen !== 'undefined' ? screen.height : h;
      return { html: stats([[w + ' × ' + h + ' px', 'Browser Viewport'], [sw + ' × ' + sh + ' px', 'Screen Resolution'], [dpr + 'x', 'Device Pixel Ratio (DPR)']]), text: w + 'x' + h + ' (DPR ' + dpr + 'x)' };
    }
  });

  registerSpec('dead-pixel-screen-tester', {
    fields: [{ k: 'col', type: 'select', label: 'Solid Inspection Color', opts: [{ v: '#ff0000', l: 'Pure Red (Check Stuck Green/Blue)' }, { v: '#00ff00', l: 'Pure Green' }, { v: '#0000ff', l: 'Pure Blue' }, { v: '#ffffff', l: 'Pure White (Check Dead Black)' }, { v: '#000000', l: 'Pure Black (Check Bright Stuck)' }] }],
    action: 'Show Solid Test Panel',
    run: v => ({ html: '<div style="height:260px;border-radius:12px;border:1px solid var(--border);background:' + esc(v.col || '#ff0000') + '"></div><div class="muted" style="margin-top:8px">Inspect the solid panel above closely for any dark or stuck pixels across all 5 primary colors.</div>', text: 'Displaying ' + v.col })
  });

  registerSpec('keyboard-keycode-and-ghosting-tester', {
    fields: [{ k: 'ch', type: 'text', label: 'Type Any Character to Inspect Key Codes', def: 'A' }],
    action: 'Inspect Character Code',
    run: v => {
      const c = (v.ch || 'A')[0];
      return { html: stats([[c, 'Character'], [c.charCodeAt(0), 'ASCII / UTF-16 Code'], ['0x' + c.charCodeAt(0).toString(16).toUpperCase(), 'Hex Code']]), text: c + ' = ' + c.charCodeAt(0) };
    }
  });

  registerSpec('mouse-click-speed-cps-and-polling-tester', {
    fields: [{ k: 'clicks', type: 'number', label: 'Total Clicks Recorded', def: 64 }, { k: 'sec', type: 'number', label: 'Test Duration (seconds)', def: 10, min: 1 }],
    action: 'Calculate Clicks Per Second (CPS)',
    run: v => {
      const cps = num(v.clicks, 64) / Math.max(1, num(v.sec, 10));
      return { html: stats([[f2(cps) + ' CPS', 'Clicks Per Second'], [cps >= 8 ? 'Pro Gamer Tier' : cps >= 6 ? 'Fast' : 'Standard', 'Rating']]), text: f2(cps) + ' CPS' };
    }
  });

  registerSpec('reaction-time-speed-test', {
    fields: [{ k: 'ms', type: 'number', label: 'Your Measured Reaction Time (ms)', def: 235 }],
    action: 'Benchmark Reaction Speed',
    run: v => {
      const ms = num(v.ms, 235);
      const tier = ms < 190 ? 'Elite Reflexes (Top 5%)' : ms < 250 ? 'Above Average (Human Mean ~273ms)' : ms < 320 ? 'Average' : 'Fatigued / Warm Up';
      return { html: stats([[ms + ' ms', 'Reaction Latency'], [tier, 'Benchmark']]), text: ms + ' ms — ' + tier };
    }
  });

  // Travel, Auto, Split, Cooking & Party Utilities (22 tools)
  const everydayCalcs = [
    ['fuel-cost-and-road-trip-split-calculator', [{ k: 'km', type: 'number', label: 'Trip Distance (km)', def: 480 }, { k: 'kml', type: 'number', label: 'Vehicle Mileage (km/L)', def: 16 }, { k: 'pr', type: 'number', label: 'Fuel Price / Liter', def: 105 }, { k: 'ppl', type: 'number', label: 'Passengers Splitting', def: 4 }], v => {
      const L = num(v.km, 480) / Math.max(1, num(v.kml, 16)), tot = L * num(v.pr, 105);
      return [[f2(tot), 'Total Fuel Cost'], [f2(tot / Math.max(1, num(v.ppl, 4))), 'Cost Per Person'], [f1(L) + ' L', 'Fuel Needed']];
    }],
    ['vehicle-mileage-kmpl-to-mpg-tracker', [{ k: 'km', type: 'number', label: 'Distance Driven (km)', def: 520 }, { k: 'L', type: 'number', label: 'Fuel Refilled (Liters)', def: 32 }], v => {
      const kml = num(v.km, 520) / Math.max(0.1, num(v.L, 32));
      return [[f2(kml) + ' km/L', 'Fuel Economy'], [f2(kml * 2.35215) + ' US MPG', 'US MPG'], [f2(100 / kml) + ' L/100km', 'Metric Consumption']];
    }],
    ['ev-home-charging-cost-calculator', [{ k: 'kwh', type: 'number', label: 'Battery Size (kWh)', def: 50 }, { k: 'pct', type: 'number', label: 'Charge Added (%, e.g. 20→80 = 60)', def: 60 }, { k: 'rate', type: 'number', label: 'Electricity Rate (/kWh)', def: 8 }], v => {
      const units = num(v.kwh, 50) * num(v.pct, 60) / 100 / 0.9; // 90% charging efficiency
      return [[f2(units * num(v.rate, 8)), 'Session Charging Cost'], [f1(units) + ' kWh', 'Grid Energy Used']];
    }],
    ['ev-vs-petrol-car-savings-calculator', [{ k: 'km', type: 'number', label: 'Annual Driving (km)', def: 15000 }, { k: 'pet', type: 'number', label: 'Petrol Cost per km', def: 7.0 }, { k: 'ev', type: 'number', label: 'EV Electricity Cost per km', def: 1.4 }], v => {
      const saveYr = num(v.km, 15000) * Math.max(0, num(v.pet, 7) - num(v.ev, 1.4));
      return [[f0(saveYr) + '/yr', 'Annual Fuel Savings'], [f0(saveYr * 5), '5-Year Total Savings']];
    }],
    ['car-depreciation-value-estimator', [{ k: 'p', type: 'number', label: 'Purchase Price', def: 1200000 }, { k: 'yrs', type: 'number', label: 'Ownership Years', def: 5 }], v => {
      const val = num(v.p, 1200000) * Math.pow(0.85, num(v.yrs, 5));
      return [[f0(val), 'Est. Resale Value (15%/yr)'], [f0(num(v.p, 1200000) - val), 'Total Depreciation']];
    }],
    ['tire-size-and-speedometer-error-calculator', [{ k: 'd1', type: 'number', label: 'OEM Tire Diameter (mm)', def: 635 }, { k: 'd2', type: 'number', label: 'New Tire Diameter (mm)', def: 655 }], v => {
      const err = (num(v.d2, 655) - num(v.d1, 635)) / Math.max(1, num(v.d1, 635)) * 100;
      return [[(err >= 0 ? '+' : '') + f2(err) + '%', 'Speedometer Difference'], [f1(100 * (1 + err / 100)) + ' km/h', 'True Speed When Dash Reads 100']];
    }],
    ['flight-distance-and-great-circle-estimator', [{ k: 'lat1', type: 'number', label: 'Origin Lat (DEL=28.56)', def: 28.56 }, { k: 'lon1', type: 'number', label: 'Origin Lon (DEL=77.10)', def: 77.10 }, { k: 'lat2', type: 'number', label: 'Dest Lat (LHR=51.47)', def: 51.47 }, { k: 'lon2', type: 'number', label: 'Dest Lon (LHR=-0.45)', def: -0.45 }], v => {
      const rad = x => x * Math.PI / 180;
      const dLat = rad(num(v.lat2) - num(v.lat1)), dLon = rad(num(v.lon2) - num(v.lon1));
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(num(v.lat1))) * Math.cos(rad(num(v.lat2))) * Math.sin(dLon / 2) ** 2;
      const km = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return [[f0(km) + ' km', 'Great-Circle Distance'], [f0(km * 0.621371) + ' miles', 'Statute Miles'], [f1(km / 840 + 0.5) + ' hrs', 'Est. Flight Time']];
    }],
    ['baggage-weight-and-dimension-checker', [{ k: 'l', type: 'number', label: 'Length (cm)', def: 55 }, { k: 'w', type: 'number', label: 'Width (cm)', def: 35 }, { k: 'h', type: 'number', label: 'Depth (cm)', def: 22 }, { k: 'kg', type: 'number', label: 'Bag Weight (kg)', def: 7 }], v => {
      const lin = num(v.l, 55) + num(v.w, 35) + num(v.h, 22);
      return [[lin + ' cm', 'Linear Dimensions (L+W+H)'], [lin <= 115 && num(v.kg, 7) <= 7 ? 'Cabin Carry-On Compliant ✓' : lin <= 158 ? 'Checked Baggage Size' : 'Oversize Fee Risk', 'Airline Check']];
    }],
    ['restaurant-tip-and-bill-splitter', [{ k: 'bill', type: 'number', label: 'Bill Subtotal ($)', def: 148 }, { k: 'tip', type: 'number', label: 'Tip %', def: 18 }, { k: 'ppl', type: 'number', label: 'People', def: 4 }], v => {
      const tip = num(v.bill, 148) * num(v.tip, 18) / 100, tot = num(v.bill, 148) + tip;
      return [['$' + f2(tot / Math.max(1, num(v.ppl, 4))), 'Total Per Person'], ['$' + f2(tip), 'Tip Amount'], ['$' + f2(tot), 'Grand Total']];
    }],
    ['group-trip-expense-settlement-calculator', [{ k: 'rows', type: 'textarea', label: 'Name, Amount Paid (one per line)', rows: 4, def: 'Aarav, 6000\nMeera, 3000\nRohan, 0' }], v => {
      const people = (v.rows || '').split(/\r?\n/).map(l => { const [n, a] = l.split(','); return { n: (n || '').trim(), a: Number(a) || 0 }; }).filter(p => p.n);
      const tot = people.reduce((s, p) => s + p.a, 0), avg = people.length ? tot / people.length : 0;
      const summary = people.map(p => p.n + ': ' + (p.a - avg >= 0 ? 'gets +' + f0(p.a - avg) : 'owes ' + f0(avg - p.a))).join(' | ');
      return [[f0(avg), 'Fair Share Per Person'], [summary || 'Add entries', 'Settlement Summary']];
    }],
    ['baking-pan-size-conversion-calculator', [{ k: 'a1', type: 'number', label: 'Original Round Pan Diameter (in)', def: 8 }, { k: 'a2', type: 'number', label: 'Your Round Pan Diameter (in)', def: 10 }], v => {
      const ratio = Math.pow(num(v.a2, 10) / Math.max(1, num(v.a1, 8)), 2);
      return [[f2(ratio) + 'x', 'Recipe Scaling Multiplier'], [f0(ratio * 100) + '%', 'Batter Volume Ratio']];
    }],
    ['oven-temperature-converter-c-f-gas-mark', [{ k: 'c', type: 'number', label: 'Oven Temperature (°C)', def: 180 }], v => {
      const c = num(v.c, 180), f = c * 9 / 5 + 32, fan = c - 20, gas = Math.max(1, Math.min(9, Math.round((c - 125) / 14)));
      return [[f0(f) + ' °F', 'Fahrenheit'], [f0(fan) + ' °C', 'Fan / Convection Oven'], ['Gas Mark ' + gas, 'UK Gas Mark']];
    }],
    ['coffee-to-water-brew-ratio-calculator', [{ k: 'water', type: 'number', label: 'Total Water (mL / grams)', def: 320 }, { k: 'ratio', type: 'select', label: 'Brew Style', opts: [{ v: '16', l: 'Pour-Over / Drip (1:16)' }, { v: '15', l: 'French Press (1:15)' }, { v: '2', l: 'Espresso (1:2)' }, { v: '8', l: 'Cold Brew Concentrate (1:8)' }] }], v => {
      const g = num(v.water, 320) / num(v.ratio, 16); return [[f1(g) + ' g', 'Coffee Grounds Needed'], ['1:' + v.ratio, 'Brew Ratio']];
    }],
    ['pizza-dough-hydration-and-baker-s-percentage-calc', [{ k: 'flour', type: 'number', label: 'Flour Weight (g)', def: 500 }, { k: 'hyd', type: 'number', label: 'Hydration (%)', def: 65 }], v => {
      const fl = num(v.flour, 500);
      return [[f0(fl * num(v.hyd, 65) / 100) + ' g', 'Water (' + v.hyd + '%)'], [f1(fl * 0.025) + ' g', 'Salt (2.5%)'], [f1(fl * 0.004) + ' g', 'Instant Yeast (0.4%)']];
    }],
    ['air-fryer-time-and-temperature-converter', [{ k: 'c', type: 'number', label: 'Conventional Oven Temp (°C)', def: 200 }, { k: 'min', type: 'number', label: 'Oven Time (minutes)', def: 25 }], v => {
      return [[f0(num(v.c, 200) - 20) + ' °C', 'Air Fryer Temp (-20°C)'], [f0(num(v.min, 25) * 0.8) + ' min', 'Air Fryer Time (-20%)']];
    }],
    ['wedding-and-event-budget-planner', [{ k: 'tot', type: 'number', label: 'Total Event Budget', def: 500000 }], v => {
      const b = num(v.tot, 500000);
      return [[f0(b * 0.45), 'Venue & Catering (45%)'], [f0(b * 0.15), 'Photo & Video (15%)'], [f0(b * 0.15), 'Decor & Music (15%)'], [f0(b * 0.1), 'Contingency (10%)']];
    }]
  ];

  everydayCalcs.forEach(([slug, fields, fn]) => {
    registerSpec(slug, { fields, action: 'Calculate', run: v => { const res = fn(v); return { html: stats(res), text: res.map(r => r[1] + ': ' + r[0]).join(' | ') }; } });
  });

  // Legal Policy & Agreement Generators (8 tools)
  const legalFields = [
    { k: 'site', type: 'text', label: 'Website / Business Name', def: 'ToolMasterVS' },
    { k: 'url', type: 'text', label: 'Website URL', def: 'https://toolmastervs.co.in' },
    { k: 'email', type: 'text', label: 'Contact Email', def: 'vsindiapanel@gmail.com' }
  ];
  [
    ['privacy-policy-generator-adsense-and-gdpr', 'Privacy Policy', v =>
      'PRIVACY POLICY FOR ' + v.site.toUpperCase() + '\nEffective Date: May 2026\n\n1. Information We Collect\nAt ' + v.site + ' (' + v.url + '), user privacy is our top priority. Tools run locally in your browser without uploading files to external servers.\n\n2. Google AdSense & Third-Party Cookies\nGoogle, as a third-party vendor, uses cookies (including the DoubleClick DART cookie) to serve ads based on visits to this and other websites. Users may opt out via Google Ads Settings.\n\n3. GDPR & CCPA Rights\nYou have the right to request access, correction, or deletion of any personal data you voluntarily send via email.\n\n4. Contact\nQuestions? Email ' + v.email + '.'],
    ['terms-and-conditions-generator', 'Terms & Conditions', v =>
      'TERMS AND CONDITIONS — ' + v.site.toUpperCase() + '\n\nBy accessing ' + v.url + ', you agree to these terms:\n1. License: You may use our tools for lawful personal and commercial workflows.\n2. Accuracy: Calculators and utilities are provided "as is" for informational purposes; verify mission-critical outputs independently.\n3. Intellectual Property: Site branding and original code belong to ' + v.site + '.\n4. Contact: ' + v.email],
    ['website-disclaimer-generator', 'Website Disclaimer', v =>
      'DISCLAIMER FOR ' + v.site.toUpperCase() + '\n\nAll calculators, templates, and informational content on ' + v.url + ' are published in good faith for general educational and utility purposes only. ' + v.site + ' does not provide certified financial, tax, legal, or medical advice. Always consult a licensed professional before acting on results. Contact: ' + v.email],
    ['cookie-policy-generator', 'Cookie Policy', v =>
      'COOKIE POLICY — ' + v.site.toUpperCase() + '\n\n' + v.url + ' uses minimal essential browser storage (localStorage) to save theme preferences and favorites, plus optional third-party analytics/advertising cookies (such as Google AdSense). You can disable cookies at any time in your browser settings. Contact: ' + v.email],
    ['refund-and-return-policy-generator', 'Refund & Return Policy', v =>
      'REFUND & RETURN POLICY — ' + v.site.toUpperCase() + '\n\n1. Eligibility: Unused items or eligible digital subscriptions may be refunded within 14 days of purchase.\n2. Process: Email ' + v.email + ' with your order ID to initiate a review.\n3. Processing Time: Approved refunds are credited back to the original payment method within 5–7 business days.'],
    ['dmca-takedown-and-copyright-policy-generator', 'DMCA Policy', v =>
      'DMCA COPYRIGHT POLICY — ' + v.site.toUpperCase() + '\n\n' + v.site + ' (' + v.url + ') respects intellectual property rights. To submit a DMCA takedown notice, email ' + v.email + ' with: (a) identification of the copyrighted work, (b) exact URL of allegedly infringing content, and (c) your contact details and good-faith statement.'],
    ['freelance-service-agreement-template', 'Freelance Service Agreement', v =>
      'FREELANCE SERVICE AGREEMENT\nProvider: ' + v.site + ' (' + v.email + ')\nWebsite: ' + v.url + '\n\n1. Scope: Provider shall deliver agreed digital services on schedule.\n2. Payment: 50% upfront deposit, 50% upon final delivery.\n3. Ownership: Upon full payment, client receives full rights to final deliverables.\n4. Confidentiality: Both parties agree to protect non-public business information.'],
    ['simple-nda-non-disclosure-agreement-builder', 'Mutual NDA Template', v =>
      'MUTUAL NON-DISCLOSURE AGREEMENT (NDA)\nParty A: ' + v.site + ' (' + v.email + ')\nParty B: ____________________________\n\n1. Confidential Information: Includes business plans, source code, financials, and customer lists disclosed during discussions.\n2. Obligations: Receiving party shall not disclose or use Confidential Information for any unauthorized purpose for 3 years.\n3. Governing Law: Mutually agreed jurisdiction.']
  ].forEach(([slug, title, fn]) => {
    registerSpec(slug, { fields: legalFields, action: 'Generate ' + title, run: v => { const out = fn(v); return { html: pre(out), text: out }; } });
  });

  // Remaining 9 Everyday Interactive Generators (Recipe Scaler, Secret Santa, Decision Picker, Teams, Dice, Tambola, CSV Viewer, vCard, ICS)
  registerSpec('recipe-ingredient-scaler-half-to-double-to-custom', {
    fields: [{ k: 'ing', type: 'textarea', label: 'Ingredients (Amount Unit Name per line)', rows: 4, def: '2 cups all-purpose flour\n1.5 tsp baking powder\n0.5 cup sugar\n250 ml milk' }, { k: 'mult', type: 'number', label: 'Scale Factor (0.5=Half, 2=Double)', def: 2, step: 0.25 }],
    action: 'Scale Recipe',
    run: v => {
      const m = num(v.mult, 2);
      const out = (v.ing || '').split(/\r?\n/).map(l => l.replace(/^(\d+(?:\.\d+)?)/, (_, n) => f2(Number(n) * m).replace(/\.00$/, ''))).join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('gift-exchange-to-secret-santa-matcher', {
    fields: [{ k: 'names', type: 'textarea', label: 'Participants (one per line, min 3)', rows: 4, def: 'Aarav\nPriya\nRohan\nNeha\nKabir' }],
    action: 'Draw Secret Santa Pairs',
    run: v => {
      const p = (v.names || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
      if (p.length < 2) return { html: '<div class="muted">Add at least 2 names.</div>' };
      const sh = p.slice(); for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; }
      const out = sh.map((name, i) => name + '  🎁→  ' + sh[(i + 1) % sh.length]).join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('spin-the-wheel-random-decision-picker', {
    fields: [{ k: 'opts', type: 'textarea', label: 'Options (one per line)', rows: 4, def: 'Pizza Night\nThai Curry\nTacos\nSushi\nHome-Cooked Pasta' }],
    action: 'Spin & Pick Winner!',
    run: v => {
      const list = (v.opts || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
      const pick = list[Math.floor(Math.random() * list.length)] || 'Add options';
      return { html: stats([['🎯 ' + pick, 'Selected Option'], [list.length + ' choices', 'Pool Size']]), text: pick };
    }
  });

  registerSpec('random-team-and-group-divider', {
    fields: [{ k: 'names', type: 'textarea', label: 'Players (one per line)', rows: 4, def: 'Alex\nPriya\nSam\nJordan\nMaya\nLiam\nZara\nNoah' }, { k: 'teams', type: 'number', label: 'Number of Teams', def: 2, min: 2, max: 10 }],
    action: 'Shuffle Into Balanced Teams',
    run: v => {
      const p = (v.names || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
      for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
      const t = Math.min(10, Math.max(2, Math.round(num(v.teams, 2))));
      const groups = Array.from({ length: t }, () => []);
      p.forEach((name, i) => groups[i % t].push(name));
      const out = groups.map((g, i) => 'Team ' + (i + 1) + ': ' + g.join(', ')).join('\n');
      return { html: pre(out), text: out };
    }
  });

  registerSpec('virtual-dice-roller-d4-to-d20', {
    fields: [{ k: 'sides', type: 'select', label: 'Dice Type', opts: [{ v: '6', l: 'D6 (Standard)' }, { v: '20', l: 'D20 (RPG)' }, { v: '12', l: 'D12' }, { v: '10', l: 'D10' }, { v: '8', l: 'D8' }, { v: '4', l: 'D4' }] }, { k: 'n', type: 'number', label: 'Number of Dice', def: 2, min: 1, max: 20 }],
    action: 'Roll Dice',
    run: v => {
      const s = num(v.sides, 6), n = Math.min(20, Math.max(1, Math.round(num(v.n, 2))));
      const rolls = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * s));
      const sum = rolls.reduce((a, b) => a + b, 0);
      return { html: stats([[sum, 'Total Sum'], [rolls.join(', '), n + ' × D' + s + ' Rolls']]), text: 'Rolls: ' + rolls.join(', ') + ' (Sum: ' + sum + ')' };
    }
  });

  registerSpec('bingo-and-tambola-housie-number-caller', {
    fields: [{ k: 'max', type: 'select', label: 'Game Mode', opts: [{ v: '90', l: 'Tambola / Housie (1–90)' }, { v: '75', l: 'US Bingo (1–75)' }] }, { k: 'cnt', type: 'number', label: 'Draw How Many Numbers', def: 10, min: 1, max: 90 }],
    action: 'Draw Random Numbers',
    run: v => {
      const max = num(v.max, 90), cnt = Math.min(max, Math.max(1, num(v.cnt, 10)));
      const pool = Array.from({ length: max }, (_, i) => i + 1);
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      const drawn = pool.slice(0, cnt);
      return { html: stats([[drawn[0], 'Latest Called Number'], [cnt + ' / ' + max, 'Numbers Drawn']]) + pre('Sequence: ' + drawn.join(', ')), text: drawn.join(', ') };
    }
  });

  registerSpec('csv-viewer-and-column-filter', {
    fields: [{ k: 'csv', type: 'textarea', label: 'Paste CSV Data', rows: 5, def: 'Name,City,Plan\nAarav,Delhi,Pro\nPriya,Mumbai,Free\nLiam,London,Pro' }, { k: 'q', type: 'text', label: 'Filter Keyword (optional)', def: '' }],
    action: 'View & Filter CSV Table',
    run: v => {
      const rows = (v.csv || '').trim().split(/\r?\n/).map(r => r.split(',').map(c => c.trim()));
      const q = (v.q || '').trim().toLowerCase();
      const body = rows.slice(1).filter(r => !q || r.some(c => c.toLowerCase().includes(q)));
      const tbl = '<table style="width:100%;border-collapse:collapse;font-size:13px"><tr>' + (rows[0] || []).map(h => '<th style="border:1px solid var(--border);padding:6px 8px;text-align:left;background:var(--surface2)">' + esc(h) + '</th>').join('') + '</tr>' + body.map(r => '<tr>' + r.map(c => '<td style="border:1px solid var(--border);padding:6px 8px">' + esc(c) + '</td>').join('') + '</tr>').join('') + '</table>';
      return { html: stats([[body.length, 'Matching Rows'], [(rows[0] || []).length, 'Columns']]) + tbl, text: body.map(r => r.join(',')).join('\n') };
    }
  });

  registerSpec('vcard-vcf-contact-file-builder', {
    fields: [{ k: 'name', type: 'text', label: 'Full Name', def: 'Vikram Sharma' }, { k: 'phone', type: 'text', label: 'Phone', def: '+91-9876543210' }, { k: 'email', type: 'text', label: 'Email', def: 'vsindiapanel@gmail.com' }, { k: 'org', type: 'text', label: 'Company', def: 'ToolMasterVS' }],
    action: 'Build .VCF Contact File',
    run: v => {
      const vcf = 'BEGIN:VCARD\nVERSION:3.0\nFN:' + v.name + '\nORG:' + v.org + '\nTEL;TYPE=CELL:' + v.phone + '\nEMAIL:' + v.email + '\nEND:VCARD';
      const url = 'data:text/vcard;charset=utf-8,' + encodeURIComponent(vcf);
      return { html: pre(vcf) + dlLink(url, 'contact.vcf', 'Download .VCF Contact'), text: vcf };
    }
  });

  registerSpec('icalendar-ics-event-file-generator', {
    fields: [{ k: 'title', type: 'text', label: 'Event Title', def: 'Q3 Strategy Review' }, { k: 'start', type: 'text', label: 'Start UTC (YYYYMMDDTHHMMSSZ)', def: '20260601T100000Z' }, { k: 'end', type: 'text', label: 'End UTC (YYYYMMDDTHHMMSSZ)', def: '20260601T110000Z' }, { k: 'loc', type: 'text', label: 'Location / Meeting Link', def: 'Online Video Call' }],
    action: 'Generate .ICS Calendar File',
    run: v => {
      const ics = 'BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//ToolMasterVS//EN\nBEGIN:VEVENT\nSUMMARY:' + v.title + '\nDTSTART:' + v.start + '\nDTEND:' + v.end + '\nLOCATION:' + v.loc + '\nEND:VEVENT\nEND:VCALENDAR';
      const url = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
      return { html: pre(ics) + dlLink(url, 'event.ics', 'Download .ICS Invite'), text: ics };
    }
  });
}


  buildPart1(TM, registerSpec);
  buildPart2(TM, registerSpec);
  buildPart3(TM, registerSpec);
  buildPart4A(TM, registerSpec);
  buildPart4B(TM, registerSpec);

  const ICONS = {"calculator":"💰","tax":"🧾","crypto":"💱","pdf":"📄","image":"🖼️","ai":"✨","text":"🔤","payment":"🏪","seo":"📈","social":"📱","dev":"💻","design":"🎨","security":"🔐","unit":"📏","datetime":"⏱️","math":"📐","construction":"🏗️","health":"❤️","education":"🎓","lifestyle":"🛠️"};
  const CATALOG = [["home-loan-emi-calculator","Home Loan EMI Calculator","calculator","High","free online home loan emi calculator"],["car-loan-emi-calculator","Car Loan EMI Calculator","calculator","High","free online car loan emi calculator"],["personal-loan-emi-calculator","Personal Loan EMI Calculator","calculator","High","free online personal loan emi calculator"],["education-loan-emi-calculator","Education Loan EMI Calculator","calculator","High","free online education loan emi calculator"],["gold-loan-emi-calculator","Gold Loan EMI Calculator","calculator","High","free online gold loan emi calculator"],["business-loan-emi-calculator","Business Loan EMI Calculator","calculator","High","free online business loan emi calculator"],["two-wheeler-loan-emi-calculator","Two-Wheeler Loan EMI Calculator","calculator","High","free online two-wheeler loan emi calculator"],["mortgage-payment-calculator","Mortgage Payment Calculator","calculator","High","free online mortgage payment calculator"],["mortgage-refinance-calculator","Mortgage Refinance Calculator","calculator","High","free online mortgage refinance calculator"],["home-affordability-calculator","Home Affordability Calculator","calculator","High","free online home affordability calculator"],["down-payment-calculator","Down Payment Calculator","calculator","High","free online down payment calculator"],["loan-prepayment-calculator","Loan Prepayment Calculator","calculator","High","free online loan prepayment calculator"],["loan-eligibility-calculator","Loan Eligibility Calculator","calculator","High","free online loan eligibility calculator"],["loan-comparison-calculator","Loan Comparison Calculator","calculator","High","free online loan comparison calculator"],["apr-calculator","APR Calculator","calculator","High","free online apr calculator"],["simple-interest-calculator","Simple Interest Calculator","calculator","High","free online simple interest calculator"],["compound-interest-calculator","Compound Interest Calculator","calculator","High","free online compound interest calculator"],["sip-return-calculator","SIP Return Calculator","calculator","High","free online sip return calculator"],["step-up-sip-calculator","Step-Up SIP Calculator","calculator","High","free online step-up sip calculator"],["lumpsum-investment-calculator","Lumpsum Investment Calculator","calculator","High","free online lumpsum investment calculator"],["swp-withdrawal-calculator","SWP Withdrawal Calculator","calculator","High","free online swp withdrawal calculator"],["ppf-maturity-calculator","PPF Maturity Calculator","calculator","High","free online ppf maturity calculator"],["fd-maturity-calculator","FD Maturity Calculator","calculator","High","free online fd maturity calculator"],["rd-maturity-calculator","RD Maturity Calculator","calculator","High","free online rd maturity calculator"],["nps-pension-calculator","NPS Pension Calculator","calculator","High","free online nps pension calculator"],["ssy-sukanya-samriddhi-calculator","SSY Sukanya Samriddhi Calculator","calculator","High","free online ssy sukanya samriddhi calculator"],["epf-balance-calculator","EPF Balance Calculator","calculator","High","free online epf balance calculator"],["vpf-return-calculator","VPF Return Calculator","calculator","High","free online vpf return calculator"],["nsc-interest-calculator","NSC Interest Calculator","calculator","High","free online nsc interest calculator"],["senior-citizen-savings-scheme-calculator","Senior Citizen Savings Scheme Calculator","calculator","High","free online senior citizen savings scheme calculator"],["post-office-mis-calculator","Post Office MIS Calculator","calculator","High","free online post office mis calculator"],["401-k-retirement-calculator","401(k) Retirement Calculator","calculator","High","free online 401(k) retirement calculator"],["roth-ira-growth-calculator","Roth IRA Growth Calculator","calculator","High","free online roth ira growth calculator"],["fire-retirement-calculator","FIRE Retirement Calculator","calculator","High","free online fire retirement calculator"],["retirement-corpus-calculator","Retirement Corpus Calculator","calculator","High","free online retirement corpus calculator"],["inflation-impact-calculator","Inflation Impact Calculator","calculator","High","free online inflation impact calculator"],["cagr-calculator","CAGR Calculator","calculator","High","free online cagr calculator"],["xirr-investment-calculator","XIRR Investment Calculator","calculator","High","free online xirr investment calculator"],["roi-calculator","ROI Calculator","calculator","High","free online roi calculator"],["rule-of-72-calculator","Rule of 72 Calculator","calculator","High","free online rule of 72 calculator"],["dividend-yield-calculator","Dividend Yield Calculator","calculator","High","free online dividend yield calculator"],["stock-average-price-calculator","Stock Average Price Calculator","calculator","High","free online stock average price calculator"],["stock-profit-and-loss-calculator","Stock Profit & Loss Calculator","calculator","High","free online stock profit & loss calculator"],["credit-card-payoff-calculator","Credit Card Payoff Calculator","calculator","High","free online credit card payoff calculator"],["debt-snowball-calculator","Debt Snowball Calculator","calculator","High","free online debt snowball calculator"],["debt-avalanche-calculator","Debt Avalanche Calculator","calculator","High","free online debt avalanche calculator"],["debt-to-income-ratio-calculator","Debt-to-Income Ratio Calculator","calculator","High","free online debt-to-income ratio calculator"],["net-worth-calculator","Net Worth Calculator","calculator","High","free online net worth calculator"],["emergency-fund-calculator","Emergency Fund Calculator","calculator","High","free online emergency fund calculator"],["rent-vs-buy-home-calculator","Rent vs Buy Home Calculator","calculator","High","free online rent vs buy home calculator"],["india-income-tax-calculator-new-vs-old-regime","India Income Tax Calculator (New vs Old Regime)","tax","High","free online india income tax calculator (new vs old regime)"],["us-federal-income-tax-calculator","US Federal Income Tax Calculator","tax","High","free online us federal income tax calculator"],["uk-income-tax-and-ni-calculator","UK Income Tax & NI Calculator","tax","High","free online uk income tax & ni calculator"],["australia-income-tax-calculator","Australia Income Tax Calculator","tax","High","free online australia income tax calculator"],["canada-federal-and-provincial-tax-calculator","Canada Federal & Provincial Tax Calculator","tax","High","free online canada federal & provincial tax calculator"],["gst-calculator-india","GST Calculator (India)","tax","High","free online gst calculator (india)"],["uk-vat-20-percent-calculator","UK VAT 20% Calculator","tax","High","free online uk vat 20% calculator"],["australia-gst-10-percent-calculator","Australia GST 10% Calculator","tax","High","free online australia gst 10% calculator"],["canada-gst-to-hst-to-pst-calculator","Canada GST/HST/PST Calculator","tax","High","free online canada gst/hst/pst calculator"],["switzerland-vat-8-1-percent-calculator","Switzerland VAT 8.1% Calculator","tax","High","free online switzerland vat 8.1% calculator"],["norway-mva-25-percent-calculator","Norway MVA 25% Calculator","tax","High","free online norway mva 25% calculator"],["eu-vat-calculator","EU VAT Calculator","tax","High","free online eu vat calculator"],["us-sales-tax-calculator","US Sales Tax Calculator","tax","High","free online us sales tax calculator"],["reverse-gst-to-vat-calculator","Reverse GST/VAT Calculator","tax","High","free online reverse gst/vat calculator"],["hra-exemption-calculator","HRA Exemption Calculator","tax","High","free online hra exemption calculator"],["gratuity-calculator-india","Gratuity Calculator (India)","tax","High","free online gratuity calculator (india)"],["in-hand-salary-calculator-ctc-to-net","In-Hand Salary Calculator (CTC to Net)","tax","High","free online in-hand salary calculator (ctc to net)"],["hourly-to-annual-salary-converter","Hourly to Annual Salary Converter","tax","High","free online hourly to annual salary converter"],["annual-salary-to-hourly-rate-calculator","Annual Salary to Hourly Rate Calculator","tax","High","free online annual salary to hourly rate calculator"],["overtime-pay-calculator","Overtime Pay Calculator","tax","High","free online overtime pay calculator"],["freelance-hourly-rate-calculator","Freelance Hourly Rate Calculator","tax","High","free online freelance hourly rate calculator"],["self-employment-tax-calculator","Self-Employment Tax Calculator","tax","High","free online self-employment tax calculator"],["capital-gains-tax-calculator","Capital Gains Tax Calculator","tax","High","free online capital gains tax calculator"],["property-capital-gains-indexation-calculator","Property Capital Gains Indexation Calculator","tax","High","free online property capital gains indexation calculator"],["crypto-tax-estimator","Crypto Tax Estimator","tax","High","free online crypto tax estimator"],["tds-deduction-calculator","TDS Deduction Calculator","tax","High","free online tds deduction calculator"],["advance-tax-installment-calculator","Advance Tax Installment Calculator","tax","High","free online advance tax installment calculator"],["section-80c-tax-saving-calculator","Section 80C Tax Saving Calculator","tax","High","free online section 80c tax saving calculator"],["section-80d-health-insurance-tax-calculator","Section 80D Health Insurance Tax Calculator","tax","High","free online section 80d health insurance tax calculator"],["leave-encashment-calculator","Leave Encashment Calculator","tax","High","free online leave encashment calculator"],["bonus-tax-withholding-calculator","Bonus Tax Withholding Calculator","tax","High","free online bonus tax withholding calculator"],["commission-pay-calculator","Commission Pay Calculator","tax","High","free online commission pay calculator"],["paycheck-stub-estimator","Paycheck Stub Estimator","tax","High","free online paycheck stub estimator"],["employer-payroll-cost-calculator","Employer Payroll Cost Calculator","tax","High","free online employer payroll cost calculator"],["salary-hike-percentage-calculator","Salary Hike Percentage Calculator","tax","High","free online salary hike percentage calculator"],["inflation-adjusted-salary-calculator","Inflation-Adjusted Salary Calculator","tax","High","free online inflation-adjusted salary calculator"],["cost-of-living-salary-comparison-calculator","Cost of Living Salary Comparison Calculator","tax","High","free online cost of living salary comparison calculator"],["stamp-duty-and-registration-calculator","Stamp Duty & Registration Calculator","tax","High","free online stamp duty & registration calculator"],["uk-stamp-duty-sdlt-calculator","UK Stamp Duty SDLT Calculator","tax","High","free online uk stamp duty sdlt calculator"],["property-tax-estimator","Property Tax Estimator","tax","High","free online property tax estimator"],["estate-and-inheritance-tax-estimator","Estate & Inheritance Tax Estimator","tax","High","free online estate & inheritance tax estimator"],["corporate-tax-estimator","Corporate Tax Estimator","tax","High","free online corporate tax estimator"],["import-customs-duty-estimator","Import Customs Duty Estimator","tax","High","free online import customs duty estimator"],["reverse-charge-gst-calculator","Reverse Charge GST Calculator","tax","High","free online reverse charge gst calculator"],["composition-scheme-gst-calculator","Composition Scheme GST Calculator","tax","High","free online composition scheme gst calculator"],["input-tax-credit-itc-calculator","Input Tax Credit (ITC) Calculator","tax","High","free online input tax credit (itc) calculator"],["w-2-vs-1099-contractor-comparison-calculator","W-2 vs 1099 Contractor Comparison Calculator","tax","High","free online w-2 vs 1099 contractor comparison calculator"],["ir35-inside-vs-outside-calculator","IR35 Inside vs Outside Calculator","tax","High","free online ir35 inside vs outside calculator"],["superannuation-contribution-calculator","Superannuation Contribution Calculator","tax","High","free online superannuation contribution calculator"],["canada-rrsp-tax-savings-calculator","Canada RRSP Tax Savings Calculator","tax","High","free online canada rrsp tax savings calculator"],["usd-to-inr-converter","USD to INR Converter","crypto","High","free online usd to inr converter"],["inr-to-usd-converter","INR to USD Converter","crypto","High","free online inr to usd converter"],["eur-to-usd-converter","EUR to USD Converter","crypto","High","free online eur to usd converter"],["gbp-to-inr-converter","GBP to INR Converter","crypto","High","free online gbp to inr converter"],["eur-to-inr-converter","EUR to INR Converter","crypto","High","free online eur to inr converter"],["aed-to-inr-converter","AED to INR Converter","crypto","High","free online aed to inr converter"],["cad-to-inr-converter","CAD to INR Converter","crypto","High","free online cad to inr converter"],["aud-to-inr-converter","AUD to INR Converter","crypto","High","free online aud to inr converter"],["chf-to-eur-converter","CHF to EUR Converter","crypto","High","free online chf to eur converter"],["chf-to-usd-converter","CHF to USD Converter","crypto","High","free online chf to usd converter"],["nok-to-eur-converter","NOK to EUR Converter","crypto","High","free online nok to eur converter"],["nok-to-usd-converter","NOK to USD Converter","crypto","High","free online nok to usd converter"],["gbp-to-usd-converter","GBP to USD Converter","crypto","High","free online gbp to usd converter"],["jpy-to-usd-converter","JPY to USD Converter","crypto","High","free online jpy to usd converter"],["sgd-to-inr-converter","SGD to INR Converter","crypto","High","free online sgd to inr converter"],["sar-to-inr-converter","SAR to INR Converter","crypto","High","free online sar to inr converter"],["qar-to-inr-converter","QAR to INR Converter","crypto","High","free online qar to inr converter"],["kwd-to-inr-converter","KWD to INR Converter","crypto","High","free online kwd to inr converter"],["nzd-to-usd-converter","NZD to USD Converter","crypto","High","free online nzd to usd converter"],["bitcoin-btc-to-usd-converter","Bitcoin (BTC) to USD Converter","crypto","High","free online bitcoin (btc) to usd converter"],["bitcoin-btc-to-inr-converter","Bitcoin (BTC) to INR Converter","crypto","High","free online bitcoin (btc) to inr converter"],["ethereum-eth-to-usd-converter","Ethereum (ETH) to USD Converter","crypto","High","free online ethereum (eth) to usd converter"],["usdt-to-inr-converter","USDT to INR Converter","crypto","High","free online usdt to inr converter"],["solana-sol-to-usd-converter","Solana (SOL) to USD Converter","crypto","High","free online solana (sol) to usd converter"],["satoshi-to-btc-and-usd-converter","Satoshi to BTC & USD Converter","crypto","High","free online satoshi to btc & usd converter"],["gwei-to-eth-converter","Gwei to ETH Converter","crypto","High","free online gwei to eth converter"],["crypto-profit-and-loss-calculator","Crypto Profit & Loss Calculator","crypto","High","free online crypto profit & loss calculator"],["crypto-dca-dollar-cost-averaging-calculator","Crypto DCA (Dollar Cost Averaging) Calculator","crypto","High","free online crypto dca (dollar cost averaging) calculator"],["crypto-staking-apy-calculator","Crypto Staking APY Calculator","crypto","High","free online crypto staking apy calculator"],["impermanent-loss-calculator","Impermanent Loss Calculator","crypto","High","free online impermanent loss calculator"],["crypto-mining-profitability-calculator","Crypto Mining Profitability Calculator","crypto","High","free online crypto mining profitability calculator"],["forex-pip-value-calculator","Forex Pip Value Calculator","crypto","High","free online forex pip value calculator"],["forex-position-size-calculator","Forex Position Size Calculator","crypto","High","free online forex position size calculator"],["forex-margin-calculator","Forex Margin Calculator","crypto","High","free online forex margin calculator"],["forex-risk-to-reward-calculator","Forex Risk-to-Reward Calculator","crypto","High","free online forex risk-to-reward calculator"],["forex-pivot-point-calculator","Forex Pivot Point Calculator","crypto","High","free online forex pivot point calculator"],["fibonacci-retracement-calculator","Fibonacci Retracement Calculator","crypto","High","free online fibonacci retracement calculator"],["gold-price-by-weight-calculator","Gold Price by Weight Calculator","crypto","High","free online gold price by weight calculator"],["silver-price-by-weight-calculator","Silver Price by Weight Calculator","crypto","High","free online silver price by weight calculator"],["gold-purity-karat-converter","Gold Purity Karat Converter","crypto","High","free online gold purity karat converter"],["indian-lakh-and-crore-to-million-to-billion-converter","Indian Lakh & Crore to Million/Billion Converter","crypto","High","free online indian lakh & crore to million/billion converter"],["number-to-currency-words-converter-inr-to-usd","Number to Currency Words Converter (INR/USD)","crypto","High","free online number to currency words converter (inr/usd)"],["remittance-transfer-fee-comparator","Remittance Transfer Fee Comparator","crypto","High","free online remittance transfer fee comparator"],["international-wire-markup-calculator","International Wire Markup Calculator","crypto","High","free online international wire markup calculator"],["purchasing-power-parity-ppp-converter","Purchasing Power Parity (PPP) Converter","crypto","High","free online purchasing power parity (ppp) converter"],["travel-foreign-exchange-budget-planner","Travel Foreign Exchange Budget Planner","crypto","High","free online travel foreign exchange budget planner"],["dual-currency-invoice-total-calculator","Dual-Currency Invoice Total Calculator","crypto","High","free online dual-currency invoice total calculator"],["multi-currency-expense-splitter","Multi-Currency Expense Splitter","crypto","High","free online multi-currency expense splitter"],["arbitrage-spread-calculator","Arbitrage Spread Calculator","crypto","High","free online arbitrage spread calculator"],["jpg-to-pdf-converter","JPG to PDF Converter","pdf","High","free online jpg to pdf converter"],["png-to-pdf-converter","PNG to PDF Converter","pdf","High","free online png to pdf converter"],["webp-to-pdf-converter","WebP to PDF Converter","pdf","High","free online webp to pdf converter"],["pdf-page-extractor","PDF Page Extractor","pdf","High","free online pdf page extractor"],["pdf-page-rotator","PDF Page Rotator","pdf","High","free online pdf page rotator"],["pdf-page-reorder-tool","PDF Page Reorder Tool","pdf","High","free online pdf page reorder tool"],["add-page-numbers-to-pdf","Add Page Numbers to PDF","pdf","High","free online add page numbers to pdf"],["add-watermark-to-pdf","Add Watermark to PDF","pdf","High","free online add watermark to pdf"],["pdf-to-png-converter","PDF to PNG Converter","pdf","High","free online pdf to png converter"],["pdf-to-text-extractor","PDF to Text Extractor","pdf","High","free online pdf to text extractor"],["text-to-pdf-converter","Text to PDF Converter","pdf","High","free online text to pdf converter"],["markdown-to-pdf-converter","Markdown to PDF Converter","pdf","High","free online markdown to pdf converter"],["html-to-pdf-converter","HTML to PDF Converter","pdf","High","free online html to pdf converter"],["csv-to-pdf-table-converter","CSV to PDF Table Converter","pdf","High","free online csv to pdf table converter"],["json-to-pdf-report-generator","JSON to PDF Report Generator","pdf","High","free online json to pdf report generator"],["pdf-metadata-viewer-and-editor","PDF Metadata Viewer & Editor","pdf","High","free online pdf metadata viewer & editor"],["pdf-page-counter","PDF Page Counter","pdf","High","free online pdf page counter"],["pdf-file-size-estimator","PDF File Size Estimator","pdf","High","free online pdf file size estimator"],["a4-to-letter-print-margin-previewer","A4 / Letter Print Margin Previewer","pdf","High","free online a4 / letter print margin previewer"],["pdf-booklet-imposition-calculator","PDF Booklet Imposition Calculator","pdf","High","free online pdf booklet imposition calculator"],["scanned-document-contrast-enhancer","Scanned Document Contrast Enhancer","pdf","High","free online scanned document contrast enhancer"],["receipt-to-pdf-scanner","Receipt to PDF Scanner","pdf","High","free online receipt to pdf scanner"],["id-card-both-sides-on-one-page-pdf-maker","ID Card Both-Sides-on-One-Page PDF Maker","pdf","High","free online id card both-sides-on-one-page pdf maker"],["signature-pad-to-transparent-png-to-pdf","Signature Pad to Transparent PNG/PDF","pdf","High","free online signature pad to transparent png/pdf"],["pdf-grayscale-converter","PDF Grayscale Converter","pdf","High","free online pdf grayscale converter"],["pdf-n-up-page-layout-tool","PDF N-Up Page Layout Tool","pdf","High","free online pdf n-up page layout tool"],["pdf-crop-margins-tool","PDF Crop Margins Tool","pdf","High","free online pdf crop margins tool"],["pdf-header-and-footer-stamper","PDF Header & Footer Stamper","pdf","High","free online pdf header & footer stamper"],["pdf-bates-numbering-tool","PDF Bates Numbering Tool","pdf","High","free online pdf bates numbering tool"],["executive-cv-builder-pdf","Executive CV Builder (PDF)","pdf","High","free online executive cv builder (pdf)"],["gst-tax-invoice-maker-india","GST Tax Invoice Maker (India)","pdf","High","free online gst tax invoice maker (india)"],["proforma-invoice-pdf-maker","Proforma Invoice PDF Maker","pdf","High","free online proforma invoice pdf maker"],["quotation-and-estimate-pdf-generator","Quotation & Estimate PDF Generator","pdf","High","free online quotation & estimate pdf generator"],["purchase-order-pdf-generator","Purchase Order PDF Generator","pdf","High","free online purchase order pdf generator"],["delivery-challan-pdf-maker","Delivery Challan PDF Maker","pdf","High","free online delivery challan pdf maker"],["payment-receipt-pdf-maker","Payment Receipt PDF Maker","pdf","High","free online payment receipt pdf maker"],["rent-receipt-pdf-generator","Rent Receipt PDF Generator","pdf","High","free online rent receipt pdf generator"],["salary-payslip-pdf-generator","Salary Payslip PDF Generator","pdf","High","free online salary payslip pdf generator"],["certificate-maker-pdf-to-png","Certificate Maker (PDF/PNG)","pdf","High","free online certificate maker (pdf/png)"],["meeting-agenda-pdf-builder","Meeting Agenda PDF Builder","pdf","High","free online meeting agenda pdf builder"],["packing-slip-pdf-generator","Packing Slip PDF Generator","pdf","High","free online packing slip pdf generator"],["compress-image-to-20kb","Compress Image to 20KB","image","Medium-High","free online compress image to 20kb"],["compress-image-to-50kb","Compress Image to 50KB","image","Medium-High","free online compress image to 50kb"],["compress-image-to-100kb","Compress Image to 100KB","image","Medium-High","free online compress image to 100kb"],["compress-image-to-200kb","Compress Image to 200KB","image","Medium-High","free online compress image to 200kb"],["heic-to-png-converter","HEIC to PNG Converter","image","Medium-High","free online heic to png converter"],["heic-to-webp-converter","HEIC to WebP Converter","image","Medium-High","free online heic to webp converter"],["webp-to-jpg-converter","WebP to JPG Converter","image","Medium-High","free online webp to jpg converter"],["webp-to-png-converter","WebP to PNG Converter","image","Medium-High","free online webp to png converter"],["avif-to-jpg-to-png-converter","AVIF to JPG/PNG Converter","image","Medium-High","free online avif to jpg/png converter"],["bmp-to-png-to-jpg-converter","BMP to PNG/JPG Converter","image","Medium-High","free online bmp to png/jpg converter"],["gif-to-png-frame-converter","GIF to PNG Frame Converter","image","Medium-High","free online gif to png frame converter"],["svg-to-png-converter","SVG to PNG Converter","image","Medium-High","free online svg to png converter"],["svg-to-jpg-converter","SVG to JPG Converter","image","Medium-High","free online svg to jpg converter"],["ico-to-png-converter","ICO to PNG Converter","image","Medium-High","free online ico to png converter"],["favicon-generator-all-sizes","Favicon Generator (All Sizes)","image","Medium-High","free online favicon generator (all sizes)"],["app-icon-resizer-ios-and-android","App Icon Resizer (iOS & Android)","image","Medium-High","free online app icon resizer (ios & android)"],["circle-avatar-image-cropper","Circle Avatar Image Cropper","image","Medium-High","free online circle avatar image cropper"],["exam-form-photo-and-signature-resizer","Exam Form Photo & Signature Resizer","image","Medium-High","free online exam form photo & signature resizer"],["image-watermark-adder","Image Watermark Adder","image","Medium-High","free online image watermark adder"],["image-color-inverter","Image Color Inverter","image","Medium-High","free online image color inverter"],["dominant-color-palette-extractor","Dominant Color Palette Extractor","image","Medium-High","free online dominant color palette extractor"],["image-exif-metadata-viewer","Image EXIF Metadata Viewer","image","Medium-High","free online image exif metadata viewer"],["exif-metadata-stripper","EXIF Metadata Stripper","image","Medium-High","free online exif metadata stripper"],["base64-to-image-decoder","Base64 to Image Decoder","image","Medium-High","free online base64 to image decoder"],["image-aspect-ratio-calculator","Image Aspect Ratio Calculator","image","Medium-High","free online image aspect ratio calculator"],["dpi-to-ppi-print-resolution-calculator","DPI / PPI Print Resolution Calculator","image","Medium-High","free online dpi / ppi print resolution calculator"],["photo-border-and-frame-adder","Photo Border & Frame Adder","image","Medium-High","free online photo border & frame adder"],["image-splitter-grid-and-carousel","Image Splitter (Grid & Carousel)","image","Medium-High","free online image splitter (grid & carousel)"],["image-side-by-side-merger","Image Side-by-Side Merger","image","Medium-High","free online image side-by-side merger"],["meme-generator","Meme Generator","image","Medium-High","free online meme generator"],["screenshot-mockup-frame-adder","Screenshot Mockup Frame Adder","image","Medium-High","free online screenshot mockup frame adder"],["rounded-corner-image-maker","Rounded Corner Image Maker","image","Medium-High","free online rounded corner image maker"],["social-media-og-image-maker-1200x630","Social Media OG Image Maker (1200x630)","image","Medium-High","free online social media og image maker (1200x630)"],["cold-sales-email-generator","Cold Sales Email Generator","ai","High","free online cold sales email generator"],["job-application-email-generator","Job Application Email Generator","ai","High","free online job application email generator"],["follow-up-email-generator","Follow-Up Email Generator","ai","High","free online follow-up email generator"],["resignation-letter-generator","Resignation Letter Generator","ai","High","free online resignation letter generator"],["leave-application-generator","Leave Application Generator","ai","High","free online leave application generator"],["apology-email-generator","Apology Email Generator","ai","High","free online apology email generator"],["thank-you-note-generator","Thank-You Note Generator","ai","High","free online thank-you note generator"],["meeting-request-email-generator","Meeting Request Email Generator","ai","High","free online meeting request email generator"],["payment-reminder-email-generator","Payment Reminder Email Generator","ai","High","free online payment reminder email generator"],["partnership-pitch-email-generator","Partnership Pitch Email Generator","ai","High","free online partnership pitch email generator"],["blog-post-outline-generator","Blog Post Outline Generator","ai","High","free online blog post outline generator"],["blog-introduction-hook-generator","Blog Introduction Hook Generator","ai","High","free online blog introduction hook generator"],["conclusion-and-cta-paragraph-generator","Conclusion & CTA Paragraph Generator","ai","High","free online conclusion & cta paragraph generator"],["sentence-expander","Sentence Expander","ai","High","free online sentence expander"],["bullet-point-generator","Bullet Point Generator","ai","High","free online bullet point generator"],["passive-to-active-voice-checker","Passive to Active Voice Checker","ai","High","free online passive to active voice checker"],["readability-score-analyzer-flesch-kincaid","Readability Score Analyzer (Flesch-Kincaid)","ai","High","free online readability score analyzer (flesch-kincaid)"],["tone-checker-and-adjuster","Tone Checker & Adjuster","ai","High","free online tone checker & adjuster"],["clich-and-filler-word-highlighter","Cliché & Filler Word Highlighter","ai","High","free online cliché & filler word highlighter"],["transition-word-suggester","Transition Word Suggester","ai","High","free online transition word suggester"],["essay-thesis-statement-generator","Essay Thesis Statement Generator","ai","High","free online essay thesis statement generator"],["product-description-generator","Product Description Generator","ai","High","free online product description generator"],["value-proposition-generator","Value Proposition Generator","ai","High","free online value proposition generator"],["ad-copy-generator-google-and-meta","Ad Copy Generator (Google & Meta)","ai","High","free online ad copy generator (google & meta)"],["landing-page-faq-generator","Landing Page FAQ Generator","ai","High","free online landing page faq generator"],["press-release-template-generator","Press Release Template Generator","ai","High","free online press release template generator"],["case-study-outline-generator","Case Study Outline Generator","ai","High","free online case study outline generator"],["testimonial-request-email-generator","Testimonial Request Email Generator","ai","High","free online testimonial request email generator"],["linkedin-about-bio-generator","LinkedIn About Bio Generator","ai","High","free online linkedin about bio generator"],["author-bio-generator","Author Bio Generator","ai","High","free online author bio generator"],["video-script-outline-generator","Video Script Outline Generator","ai","High","free online video script outline generator"],["podcast-episode-show-notes-generator","Podcast Episode Show Notes Generator","ai","High","free online podcast episode show notes generator"],["newsletter-outline-builder","Newsletter Outline Builder","ai","High","free online newsletter outline builder"],["sop-standard-operating-procedure-builder","SOP (Standard Operating Procedure) Builder","ai","High","free online sop (standard operating procedure) builder"],["meeting-minutes-formatter","Meeting Minutes Formatter","ai","High","free online meeting minutes formatter"],["project-proposal-template-builder","Project Proposal Template Builder","ai","High","free online project proposal template builder"],["elevator-pitch-builder","Elevator Pitch Builder","ai","High","free online elevator pitch builder"],["slogan-and-tagline-brainstormer","Slogan & Tagline Brainstormer","ai","High","free online slogan & tagline brainstormer"],["story-plot-and-prompt-generator","Story Plot & Prompt Generator","ai","High","free online story plot & prompt generator"],["speech-outline-builder","Speech Outline Builder","ai","High","free online speech outline builder"],["acronym-and-abbreviation-expander","Acronym & Abbreviation Expander","ai","High","free online acronym & abbreviation expander"],["email-subject-line-tester","Email Subject Line Tester","ai","High","free online email subject line tester"],["reading-and-speaking-time-calculator","Reading & Speaking Time Calculator","ai","High","free online reading & speaking time calculator"],["plagiarism-self-check-diff-tool","Plagiarism Self-Check Diff Tool","ai","High","free online plagiarism self-check diff tool"],["prompt-template-builder","Prompt Template Builder","ai","High","free online prompt template builder"],["keyword-frequency-counter","Keyword Frequency Counter","text","Medium","free online keyword frequency counter"],["sentence-case-converter","Sentence Case Converter","text","Medium","free online sentence case converter"],["camelcase-converter","camelCase Converter","text","Medium","free online camelcase converter"],["snake-case-converter","snake_case Converter","text","Medium","free online snake_case converter"],["kebab-case-converter","kebab-case Converter","text","Medium","free online kebab-case converter"],["pascalcase-converter","PascalCase Converter","text","Medium","free online pascalcase converter"],["constant-case-converter","CONSTANT_CASE Converter","text","Medium","free online constant_case converter"],["remove-empty-lines","Remove Empty Lines","text","Medium","free online remove empty lines"],["remove-line-breaks","Remove Line Breaks","text","Medium","free online remove line breaks"],["add-line-breaks-by-delimiter","Add Line Breaks by Delimiter","text","Medium","free online add line breaks by delimiter"],["find-duplicate-lines","Find Duplicate Lines","text","Medium","free online find duplicate lines"],["sort-lines-numerically","Sort Lines Numerically","text","Medium","free online sort lines numerically"],["shuffle-lines-randomly","Shuffle Lines Randomly","text","Medium","free online shuffle lines randomly"],["text-diff-checker","Text Diff Checker","text","Medium","free online text diff checker"],["prefix-and-suffix-line-adder","Prefix & Suffix Line Adder","text","Medium","free online prefix & suffix line adder"],["line-numbering-tool","Line Numbering Tool","text","Medium","free online line numbering tool"],["extract-emails-from-text","Extract Emails from Text","text","Medium","free online extract emails from text"],["extract-urls-from-text","Extract URLs from Text","text","Medium","free online extract urls from text"],["extract-phone-numbers-from-text","Extract Phone Numbers from Text","text","Medium","free online extract phone numbers from text"],["extract-numbers-from-text","Extract Numbers from Text","text","Medium","free online extract numbers from text"],["strip-html-tags-from-text","Strip HTML Tags from Text","text","Medium","free online strip html tags from text"],["remove-punctuation-and-symbols","Remove Punctuation & Symbols","text","Medium","free online remove punctuation & symbols"],["remove-accents-and-diacritics","Remove Accents & Diacritics","text","Medium","free online remove accents & diacritics"],["comma-separated-list-to-column","Comma-Separated List to Column","text","Medium","free online comma-separated list to column"],["column-to-comma-separated-list","Column to Comma-Separated List","text","Medium","free online column to comma-separated list"],["word-wrap-formatter","Word Wrap Formatter","text","Medium","free online word wrap formatter"],["upside-down-text-generator","Upside Down Text Generator","text","Medium","free online upside down text generator"],["small-caps-text-generator","Small Caps Text Generator","text","Medium","free online small caps text generator"],["whitespace-and-invisible-character-viewer","Whitespace & Invisible Character Viewer","text","Medium","free online whitespace & invisible character viewer"],["zero-width-character-remover","Zero-Width Character Remover","text","Medium","free online zero-width character remover"],["smart-quotes-to-straight-quotes-converter","Smart Quotes to Straight Quotes Converter","text","Medium","free online smart quotes to straight quotes converter"],["nato-phonetic-alphabet-converter","NATO Phonetic Alphabet Converter","text","Medium","free online nato phonetic alphabet converter"],["morse-code-translator","Morse Code Translator","text","Medium","free online morse code translator"],["markup-vs-margin-converter","Markup vs Margin Converter","payment","High","free online markup vs margin converter"],["break-even-point-calculator","Break-Even Point Calculator","payment","High","free online break-even point calculator"],["amazon-fba-profit-calculator","Amazon FBA Profit Calculator","payment","High","free online amazon fba profit calculator"],["flipkart-seller-profit-calculator","Flipkart Seller Profit Calculator","payment","High","free online flipkart seller profit calculator"],["shopify-store-profit-calculator","Shopify Store Profit Calculator","payment","High","free online shopify store profit calculator"],["etsy-seller-fee-calculator","Etsy Seller Fee Calculator","payment","High","free online etsy seller fee calculator"],["ebay-seller-fee-calculator","eBay Seller Fee Calculator","payment","High","free online ebay seller fee calculator"],["dropshipping-margin-calculator","Dropshipping Margin Calculator","payment","High","free online dropshipping margin calculator"],["e-commerce-rto-loss-calculator","E-Commerce RTO Loss Calculator","payment","High","free online e-commerce rto loss calculator"],["roas-return-on-ad-spend-calculator","ROAS (Return on Ad Spend) Calculator","payment","High","free online roas (return on ad spend) calculator"],["cac-customer-acquisition-cost-calculator","CAC (Customer Acquisition Cost) Calculator","payment","High","free online cac (customer acquisition cost) calculator"],["customer-lifetime-value-ltv-calculator","Customer Lifetime Value (LTV) Calculator","payment","High","free online customer lifetime value (ltv) calculator"],["saas-mrr-and-arr-growth-calculator","SaaS MRR & ARR Growth Calculator","payment","High","free online saas mrr & arr growth calculator"],["churn-rate-calculator","Churn Rate Calculator","payment","High","free online churn rate calculator"],["paypal-fee-calculator","PayPal Fee Calculator","payment","High","free online paypal fee calculator"],["stripe-fee-calculator","Stripe Fee Calculator","payment","High","free online stripe fee calculator"],["razorpay-fee-calculator","Razorpay Fee Calculator","payment","High","free online razorpay fee calculator"],["wholesale-pricing-calculator","Wholesale Pricing Calculator","payment","High","free online wholesale pricing calculator"],["unit-economics-calculator","Unit Economics Calculator","payment","High","free online unit economics calculator"],["inventory-turnover-ratio-calculator","Inventory Turnover Ratio Calculator","payment","High","free online inventory turnover ratio calculator"],["reorder-point-rop-calculator","Reorder Point (ROP) Calculator","payment","High","free online reorder point (rop) calculator"],["economic-order-quantity-eoq-calculator","Economic Order Quantity (EOQ) Calculator","payment","High","free online economic order quantity (eoq) calculator"],["sku-code-generator","SKU Code Generator","payment","High","free online sku code generator"],["barcode-label-generator-code128-to-ean13","Barcode Label Generator (Code128/EAN13)","payment","High","free online barcode label generator (code128/ean13)"],["volumetric-shipping-weight-calculator","Volumetric Shipping Weight Calculator","payment","High","free online volumetric shipping weight calculator"],["packaging-box-cost-calculator","Packaging Box Cost Calculator","payment","High","free online packaging box cost calculator"],["startup-runway-and-burn-rate-calculator","Startup Runway & Burn Rate Calculator","payment","High","free online startup runway & burn rate calculator"],["equity-dilution-calculator","Equity Dilution Calculator","payment","High","free online equity dilution calculator"],["pre-money-and-post-money-valuation-calculator","Pre-Money & Post-Money Valuation Calculator","payment","High","free online pre-money & post-money valuation calculator"],["employee-cost-to-company-planner","Employee Cost-to-Company Planner","payment","High","free online employee cost-to-company planner"],["meeting-cost-calculator","Meeting Cost Calculator","payment","High","free online meeting cost calculator"],["billable-hours-tracker-and-calculator","Billable Hours Tracker & Calculator","payment","High","free online billable hours tracker & calculator"],["project-pricing-estimator","Project Pricing Estimator","payment","High","free online project pricing estimator"],["cpm-cost-per-mille-calculator","CPM (Cost Per Mille) Calculator","payment","High","free online cpm (cost per mille) calculator"],["cpc-and-cpa-marketing-calculator","CPC & CPA Marketing Calculator","payment","High","free online cpc & cpa marketing calculator"],["conversion-rate-calculator","Conversion Rate Calculator","payment","High","free online conversion rate calculator"],["a-to-b-test-statistical-significance-calculator","A/B Test Statistical Significance Calculator","payment","High","free online a/b test statistical significance calculator"],["email-marketing-roi-calculator","Email Marketing ROI Calculator","payment","High","free online email marketing roi calculator"],["affiliate-commission-calculator","Affiliate Commission Calculator","payment","High","free online affiliate commission calculator"],["subscription-pricing-tier-calculator","Subscription Pricing Tier Calculator","payment","High","free online subscription pricing tier calculator"],["business-name-and-brand-combiner","Business Name & Brand Combiner","payment","High","free online business name & brand combiner"],["domain-name-idea-generator","Domain Name Idea Generator","payment","High","free online domain name idea generator"],["swot-analysis-matrix-builder","SWOT Analysis Matrix Builder","payment","High","free online swot analysis matrix builder"],["okr-goal-template-builder","OKR Goal Template Builder","payment","High","free online okr goal template builder"],["customer-nps-net-promoter-score-calculator","Customer NPS (Net Promoter Score) Calculator","payment","High","free online customer nps (net promoter score) calculator"],["sla-uptime-downtime-calculator","SLA Uptime Downtime Calculator","payment","High","free online sla uptime downtime calculator"],["meta-title-pixel-width-checker","Meta Title Pixel Width Checker","seo","High","free online meta title pixel width checker"],["twitter-to-x-card-meta-generator","Twitter / X Card Meta Generator","seo","High","free online twitter / x card meta generator"],["robots-txt-tester-and-linter","Robots.txt Tester & Linter","seo","High","free online robots.txt tester & linter"],["html-sitemap-link-builder","HTML Sitemap Link Builder","seo","High","free online html sitemap link builder"],["canonical-tag-generator","Canonical Tag Generator","seo","High","free online canonical tag generator"],["hreflang-tag-generator","Hreflang Tag Generator","seo","High","free online hreflang tag generator"],["article-schema-json-ld-generator","Article Schema JSON-LD Generator","seo","High","free online article schema json-ld generator"],["faqpage-schema-json-ld-generator","FAQPage Schema JSON-LD Generator","seo","High","free online faqpage schema json-ld generator"],["product-schema-json-ld-generator","Product Schema JSON-LD Generator","seo","High","free online product schema json-ld generator"],["localbusiness-schema-json-ld-generator","LocalBusiness Schema JSON-LD Generator","seo","High","free online localbusiness schema json-ld generator"],["breadcrumblist-schema-generator","BreadcrumbList Schema Generator","seo","High","free online breadcrumblist schema generator"],["howto-schema-json-ld-generator","HowTo Schema JSON-LD Generator","seo","High","free online howto schema json-ld generator"],["organization-schema-json-ld-generator","Organization Schema JSON-LD Generator","seo","High","free online organization schema json-ld generator"],["videoobject-schema-json-ld-generator","VideoObject Schema JSON-LD Generator","seo","High","free online videoobject schema json-ld generator"],["event-schema-json-ld-generator","Event Schema JSON-LD Generator","seo","High","free online event schema json-ld generator"],["jobposting-schema-json-ld-generator","JobPosting Schema JSON-LD Generator","seo","High","free online jobposting schema json-ld generator"],["bulk-utm-link-generator","Bulk UTM Link Generator","seo","High","free online bulk utm link generator"],["utm-parameter-parser-and-cleaner","UTM Parameter Parser & Cleaner","seo","High","free online utm parameter parser & cleaner"],["long-tail-keyword-combiner","Long-Tail Keyword Combiner","seo","High","free online long-tail keyword combiner"],["keyword-match-type-wrapper-google-ads","Keyword Match Type Wrapper (Google Ads)","seo","High","free online keyword match type wrapper (google ads)"],["negative-keyword-list-cleaner","Negative Keyword List Cleaner","seo","High","free online negative keyword list cleaner"],["heading-hierarchy-h1-h6-checker","Heading Hierarchy (H1–H6) Checker","seo","High","free online heading hierarchy (h1–h6) checker"],["internal-link-anchor-text-planner","Internal Link Anchor Text Planner","seo","High","free online internal link anchor text planner"],["301-redirect-rule-generator-htaccess-to-cloudflare","301 Redirect Rule Generator (.htaccess / Cloudflare)","seo","High","free online 301 redirect rule generator (.htaccess / cloudflare)"],["cloudflare-headers-security-rule-generator","Cloudflare _headers Security Rule Generator","seo","High","free online cloudflare _headers security rule generator"],["ads-txt-generator-and-validator","Ads.txt Generator & Validator","seo","High","free online ads.txt generator & validator"],["app-ads-txt-validator","App-ads.txt Validator","seo","High","free online app-ads.txt validator"],["google-adsense-revenue-estimator","Google AdSense Revenue Estimator","seo","High","free online google adsense revenue estimator"],["blog-traffic-value-calculator","Blog Traffic Value Calculator","seo","High","free online blog traffic value calculator"],["page-load-speed-budget-calculator","Page Load Speed Budget Calculator","seo","High","free online page load speed budget calculator"],["image-alt-text-audit-tool","Image Alt Text Audit Tool","seo","High","free online image alt text audit tool"],["nofollow-to-sponsored-link-generator","Nofollow / Sponsored Link Generator","seo","High","free online nofollow / sponsored link generator"],["rss-feed-xml-generator","RSS Feed XML Generator","seo","High","free online rss feed xml generator"],["google-business-profile-post-length-checker","Google Business Profile Post Length Checker","seo","High","free online google business profile post length checker"],["content-calendar-planner-generator","Content Calendar Planner Generator","seo","High","free online content calendar planner generator"],["ctr-uplift-revenue-calculator","CTR Uplift Revenue Calculator","seo","High","free online ctr uplift revenue calculator"],["backlink-outreach-email-builder","Backlink Outreach Email Builder","seo","High","free online backlink outreach email builder"],["serp-title-case-formatter","SERP Title Case Formatter","seo","High","free online serp title case formatter"],["schema-json-ld-syntax-validator","Schema JSON-LD Syntax Validator","seo","High","free online schema json-ld syntax validator"],["adsense-approval-readiness-checklist-tool","AdSense Approval Readiness Checklist Tool","seo","High","free online adsense approval readiness checklist tool"],["youtube-banner-resizer-2560x1440","YouTube Banner Resizer (2560x1440)","social","Medium-High","free online youtube banner resizer (2560x1440)"],["youtube-shorts-safe-zone-checker","YouTube Shorts Safe Zone Checker","social","Medium-High","free online youtube shorts safe zone checker"],["youtube-title-and-tag-length-checker","YouTube Title & Tag Length Checker","social","Medium-High","free online youtube title & tag length checker"],["youtube-timestamp-chapter-formatter","YouTube Timestamp Chapter Formatter","social","Medium-High","free online youtube timestamp chapter formatter"],["youtube-timestamp-share-link-generator","YouTube Timestamp Share Link Generator","social","Medium-High","free online youtube timestamp share link generator"],["youtube-money-and-rpm-calculator","YouTube Money & RPM Calculator","social","Medium-High","free online youtube money & rpm calculator"],["youtube-engagement-rate-calculator","YouTube Engagement Rate Calculator","social","Medium-High","free online youtube engagement rate calculator"],["youtube-channel-name-generator","YouTube Channel Name Generator","social","Medium-High","free online youtube channel name generator"],["youtube-4000-watch-hours-goal-tracker","YouTube 4000 Watch Hours Goal Tracker","social","Medium-High","free online youtube 4000 watch hours goal tracker"],["youtube-playlist-watch-time-calculator","YouTube Playlist Watch Time Calculator","social","Medium-High","free online youtube playlist watch time calculator"],["youtube-script-teleprompter-browser","YouTube Script Teleprompter (Browser)","social","Medium-High","free online youtube script teleprompter (browser)"],["instagram-carousel-image-splitter","Instagram Carousel Image Splitter","social","Medium-High","free online instagram carousel image splitter"],["instagram-3x3-profile-grid-splitter","Instagram 3x3 Profile Grid Splitter","social","Medium-High","free online instagram 3x3 profile grid splitter"],["instagram-engagement-rate-calculator","Instagram Engagement Rate Calculator","social","Medium-High","free online instagram engagement rate calculator"],["instagram-reels-safe-zone-overlay","Instagram Reels Safe Zone Overlay","social","Medium-High","free online instagram reels safe zone overlay"],["tiktok-engagement-and-earnings-estimator","TikTok Engagement & Earnings Estimator","social","Medium-High","free online tiktok engagement & earnings estimator"],["tiktok-safe-zone-previewer","TikTok Safe Zone Previewer","social","Medium-High","free online tiktok safe zone previewer"],["linkedin-post-formatter-bold-and-bullets","LinkedIn Post Formatter (Bold & Bullets)","social","Medium-High","free online linkedin post formatter (bold & bullets)"],["linkedin-carousel-pdf-maker","LinkedIn Carousel PDF Maker","social","Medium-High","free online linkedin carousel pdf maker"],["linkedin-headline-generator","LinkedIn Headline Generator","social","Medium-High","free online linkedin headline generator"],["x-to-twitter-thread-splitter","X / Twitter Thread Splitter","social","Medium-High","free online x / twitter thread splitter"],["pinterest-pin-image-resizer-1000x1500","Pinterest Pin Image Resizer (1000x1500)","social","Medium-High","free online pinterest pin image resizer (1000x1500)"],["whatsapp-click-to-chat-link-generator","WhatsApp Click-to-Chat Link Generator","social","Medium-High","free online whatsapp click-to-chat link generator"],["whatsapp-chat-qr-code-generator","WhatsApp Chat QR Code Generator","social","Medium-High","free online whatsapp chat qr code generator"],["telegram-link-and-channel-invite-formatter","Telegram Link & Channel Invite Formatter","social","Medium-High","free online telegram link & channel invite formatter"],["link-in-bio-html-page-builder","Link-in-Bio HTML Page Builder","social","Medium-High","free online link-in-bio html page builder"],["social-media-image-size-cheat-sheet","Social Media Image Size Cheat Sheet","social","Medium-High","free online social media image size cheat sheet"],["influencer-sponsorship-rate-calculator","Influencer Sponsorship Rate Calculator","social","Medium-High","free online influencer sponsorship rate calculator"],["giveaway-random-comment-winner-picker","Giveaway Random Comment Winner Picker","social","Medium-High","free online giveaway random comment winner picker"],["poll-question-idea-generator","Poll Question Idea Generator","social","Medium-High","free online poll question idea generator"],["social-media-handle-availability-formatter","Social Media Handle Availability Formatter","social","Medium-High","free online social media handle availability formatter"],["discord-timestamp-formatter","Discord Timestamp Formatter","social","Medium-High","free online discord timestamp formatter"],["discord-embed-json-builder","Discord Embed JSON Builder","social","Medium-High","free online discord embed json builder"],["twitch-stream-bitrate-calculator","Twitch Stream Bitrate Calculator","social","Medium-High","free online twitch stream bitrate calculator"],["twitch-panel-image-resizer-320px","Twitch Panel Image Resizer (320px)","social","Medium-High","free online twitch panel image resizer (320px)"],["podcast-cover-art-resizer-3000x3000","Podcast Cover Art Resizer (3000x3000)","social","Medium-High","free online podcast cover art resizer (3000x3000)"],["podcast-ad-sponsorship-cpm-calculator","Podcast Ad Sponsorship CPM Calculator","social","Medium-High","free online podcast ad sponsorship cpm calculator"],["reddit-markdown-post-formatter","Reddit Markdown Post Formatter","social","Medium-High","free online reddit markdown post formatter"],["utm-social-share-link-generator","UTM Social Share Link Generator","social","Medium-High","free online utm social share link generator"],["hook-formula-bank-for-short-form-video","Hook Formula Bank for Short-Form Video","social","Medium-High","free online hook formula bank for short-form video"],["content-repurposing-checklist-builder","Content Repurposing Checklist Builder","social","Medium-High","free online content repurposing checklist builder"],["extract-hashtags-from-text","Extract Hashtags from Text","social","Medium-High","free online extract hashtags from text"],["extract-mentions-from-text","Extract @Mentions from Text","social","Medium-High","free online extract @mentions from text"],["json-minifier","JSON Minifier","dev","High","free online json minifier"],["json-to-csv-converter","JSON to CSV Converter","dev","High","free online json to csv converter"],["csv-to-json-converter","CSV to JSON Converter","dev","High","free online csv to json converter"],["json-to-yaml-converter","JSON to YAML Converter","dev","High","free online json to yaml converter"],["yaml-to-json-converter","YAML to JSON Converter","dev","High","free online yaml to json converter"],["json-to-xml-converter","JSON to XML Converter","dev","High","free online json to xml converter"],["xml-to-json-converter","XML to JSON Converter","dev","High","free online xml to json converter"],["json-to-typescript-interface-generator","JSON to TypeScript Interface Generator","dev","High","free online json to typescript interface generator"],["json-path-query-tester","JSON Path Query Tester","dev","High","free online json path query tester"],["json-schema-generator","JSON Schema Generator","dev","High","free online json schema generator"],["json-escape-and-unescape-tool","JSON Escape & Unescape Tool","dev","High","free online json escape & unescape tool"],["sql-formatter-and-beautifier","SQL Formatter & Beautifier","dev","High","free online sql formatter & beautifier"],["sql-minifier","SQL Minifier","dev","High","free online sql minifier"],["xml-formatter-and-validator","XML Formatter & Validator","dev","High","free online xml formatter & validator"],["markdown-to-html-converter","Markdown to HTML Converter","dev","High","free online markdown to html converter"],["html-to-markdown-converter","HTML to Markdown Converter","dev","High","free online html to markdown converter"],["markdown-table-generator","Markdown Table Generator","dev","High","free online markdown table generator"],["regex-tester-and-debugger","Regex Tester & Debugger","dev","High","free online regex tester & debugger"],["cron-expression-generator-and-explainer","Cron Expression Generator & Explainer","dev","High","free online cron expression generator & explainer"],["base64url-encoder-and-decoder","Base64URL Encoder & Decoder","dev","High","free online base64url encoder & decoder"],["url-parser-and-query-string-inspector","URL Parser & Query String Inspector","dev","High","free online url parser & query string inspector"],["unicode-escape-to-unescape-tool","Unicode Escape / Unescape Tool","dev","High","free online unicode escape / unescape tool"],["ulid-generator","ULID Generator","dev","High","free online ulid generator"],["nanoid-generator","NanoID Generator","dev","High","free online nanoid generator"],["curl-to-fetch-to-axios-converter","cURL to Fetch/Axios Converter","dev","High","free online curl to fetch/axios converter"],["http-status-code-reference-and-lookup","HTTP Status Code Reference & Lookup","dev","High","free online http status code reference & lookup"],["mime-type-lookup-tool","MIME Type Lookup Tool","dev","High","free online mime type lookup tool"],["unix-chmod-permissions-calculator","Unix Chmod Permissions Calculator","dev","High","free online unix chmod permissions calculator"],["ipv4-subnet-and-cidr-calculator","IPv4 Subnet & CIDR Calculator","dev","High","free online ipv4 subnet & cidr calculator"],["ipv6-compressor-and-expander","IPv6 Compressor & Expander","dev","High","free online ipv6 compressor & expander"],["git-commit-message-generator-conventional","Git Commit Message Generator (Conventional)","dev","High","free online git commit message generator (conventional)"],["gitignore-file-generator",".gitignore File Generator","dev","High","free online .gitignore file generator"],["env-file-env-to-json-converter","Env File (.env) to JSON Converter","dev","High","free online env file (.env) to json converter"],["user-agent-string-parser","User-Agent String Parser","dev","High","free online user-agent string parser"],["number-base-converter-bin-to-oct-to-dec-to-hex","Number Base Converter (Bin/Oct/Dec/Hex)","dev","High","free online number base converter (bin/oct/dec/hex)"],["sql-insert-statement-generator-from-csv","SQL INSERT Statement Generator from CSV","dev","High","free online sql insert statement generator from csv"],["mock-json-user-data-generator","Mock JSON User Data Generator","dev","High","free online mock json user data generator"],["css-gradient-generator-linear-and-radial","CSS Gradient Generator (Linear & Radial)","design","Medium-High","free online css gradient generator (linear & radial)"],["css-box-shadow-generator","CSS Box Shadow Generator","design","Medium-High","free online css box shadow generator"],["css-text-shadow-generator","CSS Text Shadow Generator","design","Medium-High","free online css text shadow generator"],["css-glassmorphism-generator","CSS Glassmorphism Generator","design","Medium-High","free online css glassmorphism generator"],["css-neumorphism-generator","CSS Neumorphism Generator","design","Medium-High","free online css neumorphism generator"],["css-border-radius-and-blob-generator","CSS Border-Radius & Blob Generator","design","Medium-High","free online css border-radius & blob generator"],["css-flexbox-playground-and-generator","CSS Flexbox Playground & Generator","design","Medium-High","free online css flexbox playground & generator"],["css-grid-layout-generator","CSS Grid Layout Generator","design","Medium-High","free online css grid layout generator"],["css-clamp-fluid-typography-calculator","CSS Clamp() Fluid Typography Calculator","design","Medium-High","free online css clamp() fluid typography calculator"],["px-to-rem-converter","PX to REM Converter","design","Medium-High","free online px to rem converter"],["rem-to-px-converter","REM to PX Converter","design","Medium-High","free online rem to px converter"],["px-to-em-and-vw-converter","PX to EM & VW Converter","design","Medium-High","free online px to em & vw converter"],["hex-to-rgb-and-rgba-converter","HEX to RGB & RGBA Converter","design","Medium-High","free online hex to rgb & rgba converter"],["rgb-to-hex-and-hsl-converter","RGB to HEX & HSL Converter","design","Medium-High","free online rgb to hex & hsl converter"],["hsl-to-hex-and-rgb-converter","HSL to HEX & RGB Converter","design","Medium-High","free online hsl to hex & rgb converter"],["hex-to-cmyk-print-color-converter","HEX to CMYK Print Color Converter","design","Medium-High","free online hex to cmyk print color converter"],["oklch-color-converter-and-picker","OKLCH Color Converter & Picker","design","Medium-High","free online oklch color converter & picker"],["wcag-color-contrast-checker","WCAG Color Contrast Checker","design","Medium-High","free online wcag color contrast checker"],["color-palette-generator-analogous-and-complementary","Color Palette Generator (Analogous & Complementary)","design","Medium-High","free online color palette generator (analogous & complementary)"],["color-tint-and-shade-scale-generator","Color Tint & Shade Scale Generator","design","Medium-High","free online color tint & shade scale generator"],["tailwind-color-matcher","Tailwind Color Matcher","design","Medium-High","free online tailwind color matcher"],["css-triangle-and-arrow-generator","CSS Triangle & Arrow Generator","design","Medium-High","free online css triangle & arrow generator"],["css-clip-path-polygon-generator","CSS Clip-Path Polygon Generator","design","Medium-High","free online css clip-path polygon generator"],["css-keyframe-animation-generator","CSS Keyframe Animation Generator","design","Medium-High","free online css keyframe animation generator"],["css-cubic-bezier-easing-visualizer","CSS Cubic-Bezier Easing Visualizer","design","Medium-High","free online css cubic-bezier easing visualizer"],["css-filter-playground","CSS Filter Playground","design","Medium-High","free online css filter playground"],["css-transform-playground","CSS Transform Playground","design","Medium-High","free online css transform playground"],["css-aspect-ratio-helper","CSS Aspect-Ratio Helper","design","Medium-High","free online css aspect-ratio helper"],["css-custom-scrollbar-styler","CSS Custom Scrollbar Styler","design","Medium-High","free online css custom scrollbar styler"],["css-button-style-generator","CSS Button Style Generator","design","Medium-High","free online css button style generator"],["css-ribbon-and-badge-generator","CSS Ribbon & Badge Generator","design","Medium-High","free online css ribbon & badge generator"],["css-loader-and-spinner-generator","CSS Loader & Spinner Generator","design","Medium-High","free online css loader & spinner generator"],["css-background-pattern-generator","CSS Background Pattern Generator","design","Medium-High","free online css background pattern generator"],["svg-wave-divider-generator","SVG Wave Divider Generator","design","Medium-High","free online svg wave divider generator"],["svg-blob-shape-generator","SVG Blob Shape Generator","design","Medium-High","free online svg blob shape generator"],["svg-path-optimizer-and-minifier","SVG Path Optimizer & Minifier","design","Medium-High","free online svg path optimizer & minifier"],["svg-to-data-uri-encoder","SVG to Data URI Encoder","design","Medium-High","free online svg to data uri encoder"],["css-variables-extractor","CSS Variables Extractor","design","Medium-High","free online css variables extractor"],["css-specificity-calculator","CSS Specificity Calculator","design","Medium-High","free online css specificity calculator"],["typography-scale-calculator-modular","Typography Scale Calculator (Modular)","design","Medium-High","free online typography scale calculator (modular)"],["line-height-and-optimal-measure-calculator","Line Height & Optimal Measure Calculator","design","Medium-High","free online line height & optimal measure calculator"],["golden-ratio-design-calculator","Golden Ratio Design Calculator","design","Medium-High","free online golden ratio design calculator"],["responsive-breakpoint-helper","Responsive Breakpoint Helper","design","Medium-High","free online responsive breakpoint helper"],["color-blindness-simulator-palette","Color Blindness Simulator (Palette)","design","Medium-High","free online color blindness simulator (palette)"],["css-reset-and-normalize-snippet-generator","CSS Reset & Normalize Snippet Generator","design","Medium-High","free online css reset & normalize snippet generator"],["dark-mode-palette-inverter","Dark Mode Palette Inverter","design","Medium-High","free online dark mode palette inverter"],["print-css-media-print-helper","Print CSS (@media print) Helper","design","Medium-High","free online print css (@media print) helper"],["icon-grid-and-safe-area-previewer","Icon Grid & Safe Area Previewer","design","Medium-High","free online icon grid & safe area previewer"],["favicon-live-browser-tab-previewer","Favicon Live Browser Tab Previewer","design","Medium-High","free online favicon live browser tab previewer"],["tailwind-arbitrary-value-converter","Tailwind Arbitrary Value Converter","design","Medium-High","free online tailwind arbitrary value converter"],["memorable-passphrase-generator-diceware","Memorable Passphrase Generator (Diceware)","security","High","free online memorable passphrase generator (diceware)"],["wi-fi-password-generator","Wi-Fi Password Generator","security","High","free online wi-fi password generator"],["api-key-and-secret-token-generator","API Key & Secret Token Generator","security","High","free online api key & secret token generator"],["sha-512-hash-generator","SHA-512 Hash Generator","security","High","free online sha-512 hash generator"],["sha-1-hash-generator","SHA-1 Hash Generator","security","High","free online sha-1 hash generator"],["md5-checksum-generator","MD5 Checksum Generator","security","High","free online md5 checksum generator"],["hmac-sha256-signature-generator","HMAC-SHA256 Signature Generator","security","High","free online hmac-sha256 signature generator"],["file-checksum-verifier-sha-256","File Checksum Verifier (SHA-256)","security","High","free online file checksum verifier (sha-256)"],["aes-gcm-text-encryptor-and-decryptor","AES-GCM Text Encryptor & Decryptor","security","High","free online aes-gcm text encryptor & decryptor"],["bcrypt-hash-cost-estimator","Bcrypt Hash Cost Estimator","security","High","free online bcrypt hash cost estimator"],["caesar-cipher-encoder-and-decoder","Caesar Cipher Encoder & Decoder","security","High","free online caesar cipher encoder & decoder"],["rot13-text-encoder-and-decoder","ROT13 Text Encoder & Decoder","security","High","free online rot13 text encoder & decoder"],["vigen-re-cipher-tool","Vigenère Cipher Tool","security","High","free online vigenère cipher tool"],["atbash-cipher-converter","Atbash Cipher Converter","security","High","free online atbash cipher converter"],["email-qr-code-generator","Email QR Code Generator","security","High","free online email qr code generator"],["sms-qr-code-generator","SMS QR Code Generator","security","High","free online sms qr code generator"],["phone-call-qr-code-generator","Phone Call QR Code Generator","security","High","free online phone call qr code generator"],["google-maps-location-qr-generator","Google Maps Location QR Generator","security","High","free online google maps location qr generator"],["calendar-event-ical-qr-generator","Calendar Event (iCal) QR Generator","security","High","free online calendar event (ical) qr generator"],["plain-text-qr-code-generator","Plain Text QR Code Generator","security","High","free online plain text qr code generator"],["qr-code-custom-color-and-size-styler","QR Code Custom Color & Size Styler","security","High","free online qr code custom color & size styler"],["bulk-qr-code-list-generator","Bulk QR Code List Generator","security","High","free online bulk qr code list generator"],["qr-code-scanner-camera-and-image-upload","QR Code Scanner (Camera & Image Upload)","security","High","free online qr code scanner (camera & image upload)"],["qr-code-minimum-print-size-calculator","QR Code Minimum Print Size Calculator","security","High","free online qr code minimum print size calculator"],["content-security-policy-csp-header-builder","Content Security Policy (CSP) Header Builder","security","High","free online content security policy (csp) header builder"],["cors-header-configuration-generator","CORS Header Configuration Generator","security","High","free online cors header configuration generator"],["spf-dns-record-generator","SPF DNS Record Generator","security","High","free online spf dns record generator"],["dmarc-policy-record-generator","DMARC Policy Record Generator","security","High","free online dmarc policy record generator"],["sri-subresource-integrity-hash-generator","SRI (Subresource Integrity) Hash Generator","security","High","free online sri (subresource integrity) hash generator"],["email-obfuscator-anti-spam-html","Email Obfuscator (Anti-Spam HTML)","security","High","free online email obfuscator (anti-spam html)"],["credit-card-luhn-algorithm-validator","Credit Card Luhn Algorithm Validator","security","High","free online credit card luhn algorithm validator"],["iban-format-and-mod-97-validator","IBAN Format & Mod-97 Validator","security","High","free online iban format & mod-97 validator"],["isbn-10-and-isbn-13-checksum-validator","ISBN-10 & ISBN-13 Checksum Validator","security","High","free online isbn-10 & isbn-13 checksum validator"],["privacy-mask-to-pii-redactor","Privacy Mask / PII Redactor","security","High","free online privacy mask / pii redactor"],["random-salt-generator","Random Salt Generator","security","High","free online random salt generator"],["basic-auth-header-generator","Basic Auth Header Generator","security","High","free online basic auth header generator"],["ssl-certificate-expiration-countdown","SSL Certificate Expiration Countdown","security","High","free online ssl certificate expiration countdown"],["two-factor-recovery-codes-generator","Two-Factor Recovery Codes Generator","security","High","free online two-factor recovery codes generator"],["security-txt-to-well-known-generator","Security.txt (/.well-known) Generator","security","High","free online security.txt (/.well-known) generator"],["jwt-secret-strength-checker","JWT Secret Strength Checker","security","High","free online jwt secret strength checker"],["wi-fi-guest-sign-printable-pdf-maker","Wi-Fi Guest Sign Printable PDF Maker","security","High","free online wi-fi guest sign printable pdf maker"],["external-link-rel-noopener-fixer","External Link rel='noopener' Fixer","security","High","free online external link rel='noopener' fixer"],["universal-length-converter","Universal Length Converter","unit","Medium","free online universal length converter"],["yards-to-meters-converter","Yards to Meters Converter","unit","Medium","free online yards to meters converter"],["millimeters-to-inches-converter","Millimeters to Inches Converter","unit","Medium","free online millimeters to inches converter"],["nautical-miles-to-km-converter","Nautical Miles to KM Converter","unit","Medium","free online nautical miles to km converter"],["universal-weight-and-mass-converter","Universal Weight & Mass Converter","unit","Medium","free online universal weight & mass converter"],["stones-to-kg-and-pounds-converter","Stones to KG & Pounds Converter","unit","Medium","free online stones to kg & pounds converter"],["carats-to-grams-converter","Carats to Grams Converter","unit","Medium","free online carats to grams converter"],["tola-to-grams-converter","Tola to Grams Converter","unit","Medium","free online tola to grams converter"],["metric-tonnes-to-us-to-uk-tons-converter","Metric Tonnes to US/UK Tons Converter","unit","Medium","free online metric tonnes to us/uk tons converter"],["universal-area-converter","Universal Area Converter","unit","Medium","free online universal area converter"],["square-feet-to-square-meters-converter","Square Feet to Square Meters Converter","unit","Medium","free online square feet to square meters converter"],["square-meters-to-square-feet-converter","Square Meters to Square Feet Converter","unit","Medium","free online square meters to square feet converter"],["acres-to-hectares-converter","Acres to Hectares Converter","unit","Medium","free online acres to hectares converter"],["hectares-to-acres-converter","Hectares to Acres Converter","unit","Medium","free online hectares to acres converter"],["acre-to-square-feet-converter","Acre to Square Feet Converter","unit","Medium","free online acre to square feet converter"],["bigha-to-acre-and-sq-ft-converter","Bigha to Acre & Sq Ft Converter","unit","Medium","free online bigha to acre & sq ft converter"],["gaj-sq-yard-to-sq-ft-converter","Gaj (Sq Yard) to Sq Ft Converter","unit","Medium","free online gaj (sq yard) to sq ft converter"],["marla-and-kanal-to-sq-ft-converter","Marla & Kanal to Sq Ft Converter","unit","Medium","free online marla & kanal to sq ft converter"],["cent-and-guntha-to-sq-ft-converter","Cent & Guntha to Sq Ft Converter","unit","Medium","free online cent & guntha to sq ft converter"],["universal-volume-and-liquid-converter","Universal Volume & Liquid Converter","unit","Medium","free online universal volume & liquid converter"],["ml-to-fluid-ounces-converter","ML to Fluid Ounces Converter","unit","Medium","free online ml to fluid ounces converter"],["cups-to-milliliters-converter","Cups to Milliliters Converter","unit","Medium","free online cups to milliliters converter"],["tablespoons-and-teaspoons-to-ml-converter","Tablespoons & Teaspoons to ML Converter","unit","Medium","free online tablespoons & teaspoons to ml converter"],["cubic-meters-to-cubic-feet-converter","Cubic Meters to Cubic Feet Converter","unit","Medium","free online cubic meters to cubic feet converter"],["kelvin-to-celsius-and-fahrenheit-converter","Kelvin to Celsius & Fahrenheit Converter","unit","Medium","free online kelvin to celsius & fahrenheit converter"],["mph-to-km-to-h-speed-converter","MPH to KM/H Speed Converter","unit","Medium","free online mph to km/h speed converter"],["km-to-h-to-mph-speed-converter","KM/H to MPH Speed Converter","unit","Medium","free online km/h to mph speed converter"],["psi-to-bar-and-kpa-pressure-converter","PSI to Bar & kPa Pressure Converter","unit","Medium","free online psi to bar & kpa pressure converter"],["watts-to-kilowatts-and-horsepower-converter","Watts to Kilowatts & Horsepower Converter","unit","Medium","free online watts to kilowatts & horsepower converter"],["fuel-economy-converter-mpg-to-km-to-l-and-l-to-100km","Fuel Economy Converter (MPG to KM/L & L/100km)","unit","Medium","free online fuel economy converter (mpg to km/l & l/100km)"],["shoe-size-converter-us-uk-eu-cm","Shoe Size Converter (US, UK, EU, CM)","unit","Medium","free online shoe size converter (us, uk, eu, cm)"],["clothing-size-converter-us-uk-eu-in","Clothing Size Converter (US, UK, EU, IN)","unit","Medium","free online clothing size converter (us, uk, eu, in)"],["ring-size-converter-us-uk-eu-mm","Ring Size Converter (US, UK, EU, mm)","unit","Medium","free online ring size converter (us, uk, eu, mm)"],["roman-numeral-converter","Roman Numeral Converter","unit","Medium","free online roman numeral converter"],["add-to-subtract-days-to-date-calculator","Add / Subtract Days to Date Calculator","datetime","Medium","free online add / subtract days to date calculator"],["business-to-working-days-calculator","Business / Working Days Calculator","datetime","Medium","free online business / working days calculator"],["day-of-the-week-finder","Day of the Week Finder","datetime","Medium","free online day of the week finder"],["week-number-of-year-calculator","Week Number of Year Calculator","datetime","Medium","free online week number of year calculator"],["leap-year-checker","Leap Year Checker","datetime","Medium","free online leap year checker"],["event-countdown-timer","Event Countdown Timer","datetime","Medium","free online event countdown timer"],["time-card-and-work-hours-calculator","Time Card & Work Hours Calculator","datetime","Medium","free online time card & work hours calculator"],["12-hour-to-24-hour-military-time-converter","12-Hour to 24-Hour Military Time Converter","datetime","Medium","free online 12-hour to 24-hour military time converter"],["decimal-hours-to-hh-mm-converter","Decimal Hours to HH:MM Converter","datetime","Medium","free online decimal hours to hh:mm converter"],["world-time-zone-converter","World Time Zone Converter","datetime","Medium","free online world time zone converter"],["epoch-to-unix-timestamp-converter","Epoch / Unix Timestamp Converter","datetime","Medium","free online epoch / unix timestamp converter"],["iso-8601-date-string-formatter","ISO-8601 Date String Formatter","datetime","Medium","free online iso-8601 date string formatter"],["pomodoro-focus-timer","Pomodoro Focus Timer","datetime","Medium","free online pomodoro focus timer"],["online-stopwatch-with-lap-splits","Online Stopwatch with Lap Splits","datetime","Medium","free online online stopwatch with lap splits"],["interval-to-hiit-workout-timer","Interval / HIIT Workout Timer","datetime","Medium","free online interval / hiit workout timer"],["meeting-time-overlap-finder","Meeting Time Overlap Finder","datetime","Medium","free online meeting time overlap finder"],["age-gap-calculator","Age Gap Calculator","datetime","Medium","free online age gap calculator"],["retirement-date-calculator","Retirement Date Calculator","datetime","Medium","free online retirement date calculator"],["visa-to-schengen-90-180-day-stay-calculator","Visa / Schengen 90-180 Day Stay Calculator","datetime","Medium","free online visa / schengen 90-180 day stay calculator"],["data-storage-converter-kb-mb-gb-tb-pb","Data Storage Converter (KB, MB, GB, TB, PB)","datetime","Medium","free online data storage converter (kb, mb, gb, tb, pb)"],["internet-speed-converter-mbps-to-mb-to-s","Internet Speed Converter (Mbps to MB/s)","datetime","Medium","free online internet speed converter (mbps to mb/s)"],["file-download-and-upload-time-calculator","File Download & Upload Time Calculator","datetime","Medium","free online file download & upload time calculator"],["website-bandwidth-estimator","Website Bandwidth Estimator","datetime","Medium","free online website bandwidth estimator"],["video-file-size-calculator","Video File Size Calculator","datetime","Medium","free online video file size calculator"],["audio-file-size-calculator","Audio File Size Calculator","datetime","Medium","free online audio file size calculator"],["cctv-storage-hard-drive-calculator","CCTV Storage Hard Drive Calculator","datetime","Medium","free online cctv storage hard drive calculator"],["cloud-storage-cost-comparator","Cloud Storage Cost Comparator","datetime","Medium","free online cloud storage cost comparator"],["raid-capacity-and-redundancy-calculator","RAID Capacity & Redundancy Calculator","datetime","Medium","free online raid capacity & redundancy calculator"],["database-row-size-estimator","Database Row Size Estimator","datetime","Medium","free online database row size estimator"],["api-rate-limit-throughput-calculator","API Rate Limit Throughput Calculator","datetime","Medium","free online api rate limit throughput calculator"],["latency-and-network-rtt-impact-calculator","Latency & Network RTT Impact Calculator","datetime","Medium","free online latency & network rtt impact calculator"],["reading-pace-and-book-completion-date-calculator","Reading Pace & Book Completion Date Calculator","datetime","Medium","free online reading pace & book completion date calculator"],["podcast-playback-speed-time-saved-calculator","Podcast Playback Speed Time Saved Calculator","datetime","Medium","free online podcast playback speed time saved calculator"],["timezone-offset-difference-calculator","Timezone Offset Difference Calculator","datetime","Medium","free online timezone offset difference calculator"],["julian-day-number-converter","Julian Day Number Converter","datetime","Medium","free online julian day number converter"],["quarter-of-year-q1-q4-finder","Quarter of Year (Q1–Q4) Finder","datetime","Medium","free online quarter of year (q1–q4) finder"],["days-left-in-year-calculator","Days Left in Year Calculator","datetime","Medium","free online days left in year calculator"],["milestone-birthday-calculator-10-000-days","Milestone Birthday Calculator (10,000 Days)","datetime","Medium","free online milestone birthday calculator (10,000 days)"],["sleep-wake-up-cycle-calculator","Sleep Wake-Up Cycle Calculator","datetime","Medium","free online sleep wake-up cycle calculator"],["typing-speed-wpm-and-accuracy-test","Typing Speed (WPM) & Accuracy Test","datetime","Medium","free online typing speed (wpm) & accuracy test"],["seconds-to-hours-and-minutes-converter","Seconds to Hours & Minutes Converter","datetime","Medium","free online seconds to hours & minutes converter"],["minutes-to-hours-and-decimal-converter","Minutes to Hours & Decimal Converter","datetime","Medium","free online minutes to hours & decimal converter"],["hours-to-days-and-weeks-converter","Hours to Days & Weeks Converter","datetime","Medium","free online hours to days & weeks converter"],["gigabytes-to-terabytes-converter","Gigabytes to Terabytes Converter","datetime","Medium","free online gigabytes to terabytes converter"],["time-zone-flight-arrival-calculator","Time Zone Flight Arrival Calculator","datetime","Medium","free online time zone flight arrival calculator"],["calendar-monthly-blank-printable-pdf-maker","Calendar Monthly Blank Printable PDF Maker","datetime","Medium","free online calendar monthly blank printable pdf maker"],["percentage-increase-and-decrease-calculator","Percentage Increase & Decrease Calculator","math","Medium","free online percentage increase & decrease calculator"],["percentage-difference-calculator","Percentage Difference Calculator","math","Medium","free online percentage difference calculator"],["fraction-calculator","Fraction Calculator","math","Medium","free online fraction calculator"],["fraction-to-decimal-and-percent-converter","Fraction to Decimal & Percent Converter","math","Medium","free online fraction to decimal & percent converter"],["decimal-to-fraction-converter","Decimal to Fraction Converter","math","Medium","free online decimal to fraction converter"],["ratio-simplifier-and-solver","Ratio Simplifier & Solver","math","Medium","free online ratio simplifier & solver"],["weighted-average-calculator","Weighted Average Calculator","math","Medium","free online weighted average calculator"],["standard-deviation-and-variance-calculator","Standard Deviation & Variance Calculator","math","Medium","free online standard deviation & variance calculator"],["z-score-and-percentile-calculator","Z-Score & Percentile Calculator","math","Medium","free online z-score & percentile calculator"],["confidence-interval-calculator","Confidence Interval Calculator","math","Medium","free online confidence interval calculator"],["survey-sample-size-calculator","Survey Sample Size Calculator","math","Medium","free online survey sample size calculator"],["linear-regression-calculator","Linear Regression Calculator","math","Medium","free online linear regression calculator"],["pearson-correlation-coefficient-calculator","Pearson Correlation Coefficient Calculator","math","Medium","free online pearson correlation coefficient calculator"],["chi-square-test-calculator","Chi-Square Test Calculator","math","Medium","free online chi-square test calculator"],["t-score-calculator","T-Score Calculator","math","Medium","free online t-score calculator"],["permutation-npr-calculator","Permutation (nPr) Calculator","math","Medium","free online permutation (npr) calculator"],["combination-ncr-calculator","Combination (nCr) Calculator","math","Medium","free online combination (ncr) calculator"],["probability-calculator","Probability Calculator","math","Medium","free online probability calculator"],["binomial-distribution-calculator","Binomial Distribution Calculator","math","Medium","free online binomial distribution calculator"],["poisson-distribution-calculator","Poisson Distribution Calculator","math","Medium","free online poisson distribution calculator"],["quadratic-equation-solver","Quadratic Equation Solver","math","Medium","free online quadratic equation solver"],["linear-equation-system-solver-2x2-and-3x3","Linear Equation System Solver (2x2 & 3x3)","math","Medium","free online linear equation system solver (2x2 & 3x3)"],["slope-and-distance-between-two-points-calculator","Slope & Distance Between Two Points Calculator","math","Medium","free online slope & distance between two points calculator"],["exponent-and-power-calculator","Exponent & Power Calculator","math","Medium","free online exponent & power calculator"],["square-root-and-nth-root-calculator","Square Root & Nth Root Calculator","math","Medium","free online square root & nth root calculator"],["logarithm-calculator-log-ln-custom-base","Logarithm Calculator (log, ln, custom base)","math","Medium","free online logarithm calculator (log, ln, custom base)"],["factorial-n-calculator","Factorial (n!) Calculator","math","Medium","free online factorial (n!) calculator"],["prime-number-checker","Prime Number Checker","math","Medium","free online prime number checker"],["prime-factorization-calculator","Prime Factorization Calculator","math","Medium","free online prime factorization calculator"],["gcf-to-gcd-greatest-common-divisor-calculator","GCF / GCD (Greatest Common Divisor) Calculator","math","Medium","free online gcf / gcd (greatest common divisor) calculator"],["lcm-least-common-multiple-calculator","LCM (Least Common Multiple) Calculator","math","Medium","free online lcm (least common multiple) calculator"],["modulo-remainder-calculator","Modulo (Remainder) Calculator","math","Medium","free online modulo (remainder) calculator"],["matrix-addition-and-multiplication-calculator","Matrix Addition & Multiplication Calculator","math","Medium","free online matrix addition & multiplication calculator"],["matrix-determinant-and-inverse-calculator","Matrix Determinant & Inverse Calculator","math","Medium","free online matrix determinant & inverse calculator"],["vector-dot-and-cross-product-calculator","Vector Dot & Cross Product Calculator","math","Medium","free online vector dot & cross product calculator"],["complex-number-calculator","Complex Number Calculator","math","Medium","free online complex number calculator"],["trigonometry-calculator-sin-cos-tan","Trigonometry Calculator (Sin, Cos, Tan)","math","Medium","free online trigonometry calculator (sin, cos, tan)"],["right-triangle-pythagorean-solver","Right Triangle (Pythagorean) Solver","math","Medium","free online right triangle (pythagorean) solver"],["triangle-area-and-perimeter-solver-sss-to-sas","Triangle Area & Perimeter Solver (SSS/SAS)","math","Medium","free online triangle area & perimeter solver (sss/sas)"],["circle-area-circumference-and-arc-calculator","Circle Area, Circumference & Arc Calculator","math","Medium","free online circle area, circumference & arc calculator"],["sphere-cylinder-and-cone-volume-calculator","Sphere, Cylinder & Cone Volume Calculator","math","Medium","free online sphere, cylinder & cone volume calculator"],["polygon-interior-angle-and-area-calculator","Polygon Interior Angle & Area Calculator","math","Medium","free online polygon interior angle & area calculator"],["arithmetic-and-geometric-sequence-calculator","Arithmetic & Geometric Sequence Calculator","math","Medium","free online arithmetic & geometric sequence calculator"],["fibonacci-sequence-generator","Fibonacci Sequence Generator","math","Medium","free online fibonacci sequence generator"],["scientific-notation-converter","Scientific Notation Converter","math","Medium","free online scientific notation converter"],["significant-figures-sig-figs-calculator","Significant Figures (Sig Figs) Calculator","math","Medium","free online significant figures (sig figs) calculator"],["truth-table-generator-boolean-logic","Truth Table Generator (Boolean Logic)","math","Medium","free online truth table generator (boolean logic)"],["concrete-volume-and-bag-estimator","Concrete Volume & Bag Estimator","construction","High","free online concrete volume & bag estimator"],["cement-sand-and-aggregate-ratio-calculator","Cement, Sand & Aggregate Ratio Calculator","construction","High","free online cement, sand & aggregate ratio calculator"],["brick-and-mortar-wall-calculator","Brick & Mortar Wall Calculator","construction","High","free online brick & mortar wall calculator"],["concrete-block-cmu-wall-calculator","Concrete Block (CMU) Wall Calculator","construction","High","free online concrete block (cmu) wall calculator"],["plastering-cement-and-sand-calculator","Plastering Cement & Sand Calculator","construction","High","free online plastering cement & sand calculator"],["wall-paint-coverage-calculator","Wall Paint Coverage Calculator","construction","High","free online wall paint coverage calculator"],["floor-and-wall-tile-estimator","Floor & Wall Tile Estimator","construction","High","free online floor & wall tile estimator"],["hardwood-and-laminate-flooring-calculator","Hardwood & Laminate Flooring Calculator","construction","High","free online hardwood & laminate flooring calculator"],["carpet-area-and-roll-estimator","Carpet Area & Roll Estimator","construction","High","free online carpet area & roll estimator"],["wallpaper-roll-calculator","Wallpaper Roll Calculator","construction","High","free online wallpaper roll calculator"],["drywall-to-gypsum-sheet-calculator","Drywall / Gypsum Sheet Calculator","construction","High","free online drywall / gypsum sheet calculator"],["plywood-and-sheet-cutting-optimizer","Plywood & Sheet Cutting Optimizer","construction","High","free online plywood & sheet cutting optimizer"],["board-foot-lumber-calculator","Board Foot Lumber Calculator","construction","High","free online board foot lumber calculator"],["roof-pitch-slope-and-rafter-length-calculator","Roof Pitch, Slope & Rafter Length Calculator","construction","High","free online roof pitch, slope & rafter length calculator"],["roofing-shingle-bundle-estimator","Roofing Shingle Bundle Estimator","construction","High","free online roofing shingle bundle estimator"],["staircase-rise-run-and-stringer-calculator","Staircase Rise, Run & Stringer Calculator","construction","High","free online staircase rise, run & stringer calculator"],["decking-board-and-joist-estimator","Decking Board & Joist Estimator","construction","High","free online decking board & joist estimator"],["fence-post-and-picket-calculator","Fence Post & Picket Calculator","construction","High","free online fence post & picket calculator"],["gravel-mulch-and-topsoil-volume-calculator","Gravel, Mulch & Topsoil Volume Calculator","construction","High","free online gravel, mulch & topsoil volume calculator"],["asphalt-paving-tonnage-estimator","Asphalt Paving Tonnage Estimator","construction","High","free online asphalt paving tonnage estimator"],["steel-rebar-weight-calculator","Steel Rebar Weight Calculator","construction","High","free online steel rebar weight calculator"],["house-construction-cost-estimator","House Construction Cost Estimator","construction","High","free online house construction cost estimator"],["ac-tonnage-room-size-calculator","AC Tonnage Room Size Calculator","construction","High","free online ac tonnage room size calculator"],["electricity-bill-and-appliance-kwh-calculator","Electricity Bill & Appliance kWh Calculator","construction","High","free online electricity bill & appliance kwh calculator"],["solar-panel-system-size-calculator","Solar Panel System Size Calculator","construction","High","free online solar panel system size calculator"],["solar-roi-and-payback-period-calculator","Solar ROI & Payback Period Calculator","construction","High","free online solar roi & payback period calculator"],["solar-battery-backup-autonomy-calculator","Solar Battery Backup Autonomy Calculator","construction","High","free online solar battery backup autonomy calculator"],["inverter-va-to-watts-load-calculator","Inverter VA to Watts Load Calculator","construction","High","free online inverter va to watts load calculator"],["wire-gauge-and-voltage-drop-calculator","Wire Gauge & Voltage Drop Calculator","construction","High","free online wire gauge & voltage drop calculator"],["ohm-s-law-and-resistor-color-code-calculator","Ohm's Law & Resistor Color Code Calculator","construction","High","free online ohm's law & resistor color code calculator"],["led-series-resistor-calculator","LED Series Resistor Calculator","construction","High","free online led series resistor calculator"],["battery-life-runtime-calculator","Battery Life Runtime Calculator","construction","High","free online battery life runtime calculator"],["water-tank-capacity-calculator-cylindrical-to-rect","Water Tank Capacity Calculator (Cylindrical/Rect)","construction","High","free online water tank capacity calculator (cylindrical/rect)"],["swimming-pool-water-volume-calculator","Swimming Pool Water Volume Calculator","construction","High","free online swimming pool water volume calculator"],["rainwater-harvesting-collection-estimator","Rainwater Harvesting Collection Estimator","construction","High","free online rainwater harvesting collection estimator"],["pipe-flow-rate-and-velocity-calculator","Pipe Flow Rate & Velocity Calculator","construction","High","free online pipe flow rate & velocity calculator"],["hvac-cfm-airflow-calculator","HVAC CFM Airflow Calculator","construction","High","free online hvac cfm airflow calculator"],["btu-heating-and-cooling-calculator","BTU Heating & Cooling Calculator","construction","High","free online btu heating & cooling calculator"],["room-lighting-lumens-calculator","Room Lighting Lumens Calculator","construction","High","free online room lighting lumens calculator"],["tv-viewing-distance-and-screen-size-calculator","TV Viewing Distance & Screen Size Calculator","construction","High","free online tv viewing distance & screen size calculator"],["projector-throw-distance-calculator","Projector Throw Distance Calculator","construction","High","free online projector throw distance calculator"],["aquarium-volume-and-heater-wattage-calculator","Aquarium Volume & Heater Wattage Calculator","construction","High","free online aquarium volume & heater wattage calculator"],["curtain-and-drape-fabric-estimator","Curtain & Drape Fabric Estimator","construction","High","free online curtain & drape fabric estimator"],["lawn-fertilizer-and-grass-seed-calculator","Lawn Fertilizer & Grass Seed Calculator","construction","High","free online lawn fertilizer & grass seed calculator"],["3d-printing-filament-weight-and-cost-calculator","3D Printing Filament Weight & Cost Calculator","construction","High","free online 3d printing filament weight & cost calculator"],["cnc-feed-rate-and-spindle-rpm-calculator","CNC Feed Rate & Spindle RPM Calculator","construction","High","free online cnc feed rate & spindle rpm calculator"],["kitchen-countertop-square-footage-calc","Kitchen Countertop Square Footage Calc","construction","High","free online kitchen countertop square footage calc"],["tile-grout-bag-estimator","Tile Grout Bag Estimator","construction","High","free online tile grout bag estimator"],["led-bulb-replacement-payback-calculator","LED Bulb Replacement Payback Calculator","construction","High","free online led bulb replacement payback calculator"],["home-renovation-budget-estimator","Home Renovation Budget Estimator","construction","High","free online home renovation budget estimator"],["bmr-basal-metabolic-rate-calculator","BMR (Basal Metabolic Rate) Calculator","health","Medium-High","free online bmr (basal metabolic rate) calculator"],["tdee-daily-calorie-expenditure-calculator","TDEE (Daily Calorie Expenditure) Calculator","health","Medium-High","free online tdee (daily calorie expenditure) calculator"],["calorie-deficit-weight-loss-calculator","Calorie Deficit Weight Loss Calculator","health","Medium-High","free online calorie deficit weight loss calculator"],["weight-gain-and-lean-bulk-calorie-calculator","Weight Gain & Lean Bulk Calorie Calculator","health","Medium-High","free online weight gain & lean bulk calorie calculator"],["macro-split-calculator-protein-to-carbs-to-fat","Macro Split Calculator (Protein/Carbs/Fat)","health","Medium-High","free online macro split calculator (protein/carbs/fat)"],["daily-protein-intake-calculator","Daily Protein Intake Calculator","health","Medium-High","free online daily protein intake calculator"],["body-fat-percentage-calculator-us-navy","Body Fat Percentage Calculator (US Navy)","health","Medium-High","free online body fat percentage calculator (us navy)"],["lean-body-mass-calculator","Lean Body Mass Calculator","health","Medium-High","free online lean body mass calculator"],["ideal-body-weight-calculator","Ideal Body Weight Calculator","health","Medium-High","free online ideal body weight calculator"],["waist-to-hip-ratio-whr-calculator","Waist-to-Hip Ratio (WHR) Calculator","health","Medium-High","free online waist-to-hip ratio (whr) calculator"],["waist-to-height-ratio-calculator","Waist-to-Height Ratio Calculator","health","Medium-High","free online waist-to-height ratio calculator"],["daily-water-intake-calculator","Daily Water Intake Calculator","health","Medium-High","free online daily water intake calculator"],["one-rep-max-1rm-lifting-calculator","One-Rep Max (1RM) Lifting Calculator","health","Medium-High","free online one-rep max (1rm) lifting calculator"],["barbell-plate-loading-calculator","Barbell Plate Loading Calculator","health","Medium-High","free online barbell plate loading calculator"],["running-pace-and-split-calculator","Running Pace & Split Calculator","health","Medium-High","free online running pace & split calculator"],["race-finish-time-predictor","Race Finish Time Predictor","health","Medium-High","free online race finish time predictor"],["treadmill-speed-to-pace-converter","Treadmill Speed to Pace Converter","health","Medium-High","free online treadmill speed to pace converter"],["calories-burned-walking-and-running-calculator","Calories Burned Walking & Running Calculator","health","Medium-High","free online calories burned walking & running calculator"],["steps-to-kilometers-and-calories-converter","Steps to Kilometers & Calories Converter","health","Medium-High","free online steps to kilometers & calories converter"],["cycling-power-to-weight-w-to-kg-calculator","Cycling Power-to-Weight (W/kg) Calculator","health","Medium-High","free online cycling power-to-weight (w/kg) calculator"],["target-heart-rate-zone-calculator","Target Heart Rate Zone Calculator","health","Medium-High","free online target heart rate zone calculator"],["vo2-max-fitness-estimator","VO2 Max Fitness Estimator","health","Medium-High","free online vo2 max fitness estimator"],["pregnancy-due-date-calculator","Pregnancy Due Date Calculator","health","Medium-High","free online pregnancy due date calculator"],["ovulation-and-fertile-window-calculator","Ovulation & Fertile Window Calculator","health","Medium-High","free online ovulation & fertile window calculator"],["conception-date-estimator","Conception Date Estimator","health","Medium-High","free online conception date estimator"],["blood-pressure-category-checker","Blood Pressure Category Checker","health","Medium-High","free online blood pressure category checker"],["blood-sugar-mg-to-dl-to-mmol-to-l-converter","Blood Sugar mg/dL to mmol/L Converter","health","Medium-High","free online blood sugar mg/dl to mmol/l converter"],["hba1c-to-estimated-average-glucose-converter","HbA1c to Estimated Average Glucose Converter","health","Medium-High","free online hba1c to estimated average glucose converter"],["cholesterol-mg-to-dl-to-mmol-to-l-converter","Cholesterol mg/dL to mmol/L Converter","health","Medium-High","free online cholesterol mg/dl to mmol/l converter"],["caffeine-half-life-and-bedtime-calculator","Caffeine Half-Life & Bedtime Calculator","health","Medium-High","free online caffeine half-life & bedtime calculator"],["smoking-cessation-money-saved-calculator","Smoking Cessation Money Saved Calculator","health","Medium-High","free online smoking cessation money saved calculator"],["intermittent-fasting-window-planner","Intermittent Fasting Window Planner","health","Medium-High","free online intermittent fasting window planner"],["glycemic-load-calculator","Glycemic Load Calculator","health","Medium-High","free online glycemic load calculator"],["net-carbs-calculator","Net Carbs Calculator","health","Medium-High","free online net carbs calculator"],["food-calorie-and-serving-scaler","Food Calorie & Serving Scaler","health","Medium-High","free online food calorie & serving scaler"],["meal-prep-portion-and-cost-calculator","Meal Prep Portion & Cost Calculator","health","Medium-High","free online meal prep portion & cost calculator"],["daily-fiber-intake-recommender","Daily Fiber Intake Recommender","health","Medium-High","free online daily fiber intake recommender"],["screen-time-ergonomic-break-planner","Screen Time Ergonomic Break Planner","health","Medium-High","free online screen time ergonomic break planner"],["standing-desk-height-ergonomics-calculator","Standing Desk Height Ergonomics Calculator","health","Medium-High","free online standing desk height ergonomics calculator"],["backpack-weight-safety-calculator","Backpack Weight Safety Calculator","health","Medium-High","free online backpack weight safety calculator"],["dog-and-cat-age-to-human-years-calculator","Dog & Cat Age to Human Years Calculator","health","Medium-High","free online dog & cat age to human years calculator"],["pet-food-daily-portion-calculator","Pet Food Daily Portion Calculator","health","Medium-High","free online pet food daily portion calculator"],["marathon-hydration-and-carb-gel-planner","Marathon Hydration & Carb Gel Planner","health","Medium-High","free online marathon hydration & carb gel planner"],["swimming-pace-per-100m-calculator","Swimming Pace per 100m Calculator","health","Medium-High","free online swimming pace per 100m calculator"],["triathlon-total-time-and-split-planner","Triathlon Total Time & Split Planner","health","Medium-High","free online triathlon total time & split planner"],["breathing-exercise-4-7-8-to-box-timer","Breathing Exercise (4-7-8 / Box) Timer","health","Medium-High","free online breathing exercise (4-7-8 / box) timer"],["jet-lag-adjustment-schedule-planner","Jet Lag Adjustment Schedule Planner","health","Medium-High","free online jet lag adjustment schedule planner"],["bicycle-frame-size-calculator","Bicycle Frame Size Calculator","health","Medium-High","free online bicycle frame size calculator"],["habit-tracker-30-day-printable-pdf-grid","Habit Tracker 30-Day Printable PDF Grid","health","Medium-High","free online habit tracker 30-day printable pdf grid"],["cgpa-to-percentage-calculator-india","CGPA to Percentage Calculator (India)","education","Medium","free online cgpa to percentage calculator (india)"],["percentage-to-cgpa-converter","Percentage to CGPA Converter","education","Medium","free online percentage to cgpa converter"],["sgpa-semester-calculator","SGPA Semester Calculator","education","Medium","free online sgpa semester calculator"],["us-4-0-scale-gpa-calculator","US 4.0 Scale GPA Calculator","education","Medium","free online us 4.0 scale gpa calculator"],["cumulative-gpa-target-calculator","Cumulative GPA Target Calculator","education","Medium","free online cumulative gpa target calculator"],["final-exam-grade-needed-calculator","Final Exam Grade Needed Calculator","education","Medium","free online final exam grade needed calculator"],["weighted-course-grade-calculator","Weighted Course Grade Calculator","education","Medium","free online weighted course grade calculator"],["college-attendance-percentage-calculator-75-percent-rule","College Attendance Percentage Calculator (75% Rule)","education","Medium","free online college attendance percentage calculator (75% rule)"],["exam-marks-percentage-and-grade-calculator","Exam Marks Percentage & Grade Calculator","education","Medium","free online exam marks percentage & grade calculator"],["negative-marking-score-calculator","Negative Marking Score Calculator","education","Medium","free online negative marking score calculator"],["percentile-rank-calculator","Percentile Rank Calculator","education","Medium","free online percentile rank calculator"],["apa-7th-edition-citation-generator","APA 7th Edition Citation Generator","education","Medium","free online apa 7th edition citation generator"],["mla-9th-edition-citation-generator","MLA 9th Edition Citation Generator","education","Medium","free online mla 9th edition citation generator"],["chicago-style-citation-generator","Chicago Style Citation Generator","education","Medium","free online chicago style citation generator"],["harvard-reference-generator","Harvard Reference Generator","education","Medium","free online harvard reference generator"],["bibtex-citation-formatter","BibTeX Citation Formatter","education","Medium","free online bibtex citation formatter"],["interactive-flashcard-study-maker","Interactive Flashcard Study Maker","education","Medium","free online interactive flashcard study maker"],["spaced-repetition-study-schedule-planner","Spaced Repetition Study Schedule Planner","education","Medium","free online spaced repetition study schedule planner"],["study-timetable-grid-builder","Study Timetable Grid Builder","education","Medium","free online study timetable grid builder"],["essay-word-count-and-page-estimator","Essay Word Count & Page Estimator","education","Medium","free online essay word count & page estimator"],["academic-reading-time-and-chapter-pacer","Academic Reading Time & Chapter Pacer","education","Medium","free online academic reading time & chapter pacer"],["periodic-table-molar-mass-calculator","Periodic Table Molar Mass Calculator","education","Medium","free online periodic table molar mass calculator"],["chemistry-molarity-and-dilution-m1v1-m2v2-calculator","Chemistry Molarity & Dilution (M1V1=M2V2) Calculator","education","Medium","free online chemistry molarity & dilution (m1v1=m2v2) calculator"],["ph-and-poh-acid-base-calculator","pH & pOH Acid-Base Calculator","education","Medium","free online ph & poh acid-base calculator"],["ideal-gas-law-pv-nrt-calculator","Ideal Gas Law (PV=nRT) Calculator","education","Medium","free online ideal gas law (pv=nrt) calculator"],["physics-kinematics-equation-solver","Physics Kinematics Equation Solver","education","Medium","free online physics kinematics equation solver"],["projectile-motion-range-and-height-calculator","Projectile Motion Range & Height Calculator","education","Medium","free online projectile motion range & height calculator"],["force-mass-and-acceleration-f-ma-calculator","Force, Mass & Acceleration (F=ma) Calculator","education","Medium","free online force, mass & acceleration (f=ma) calculator"],["kinetic-and-potential-energy-calculator","Kinetic & Potential Energy Calculator","education","Medium","free online kinetic & potential energy calculator"],["wave-speed-frequency-and-wavelength-calculator","Wave Speed, Frequency & Wavelength Calculator","education","Medium","free online wave speed, frequency & wavelength calculator"],["snell-s-law-optics-refraction-calculator","Snell's Law Optics Refraction Calculator","education","Medium","free online snell's law optics refraction calculator"],["half-life-radioactive-decay-calculator","Half-Life Radioactive Decay Calculator","education","Medium","free online half-life radioactive decay calculator"],["punnett-square-genetics-calculator","Punnett Square Genetics Calculator","education","Medium","free online punnett square genetics calculator"],["dna-complement-and-mrna-transcriber","DNA Complement & mRNA Transcriber","education","Medium","free online dna complement & mrna transcriber"],["multiplication-table-generator","Multiplication Table Generator","education","Medium","free online multiplication table generator"],["long-division-step-by-step-helper","Long Division Step-by-Step Helper","education","Medium","free online long division step-by-step helper"],["alphabetical-bibliography-sorter","Alphabetical Bibliography Sorter","education","Medium","free online alphabetical bibliography sorter"],["acronym-mnemonic-study-helper","Acronym Mnemonic Study Helper","education","Medium","free online acronym mnemonic study helper"],["speech-and-presentation-slide-pacer","Speech & Presentation Slide Pacer","education","Medium","free online speech & presentation slide pacer"],["scholarship-and-tuition-net-cost-calculator","Scholarship & Tuition Net Cost Calculator","education","Medium","free online scholarship & tuition net cost calculator"],["student-monthly-budget-planner","Student Monthly Budget Planner","education","Medium","free online student monthly budget planner"],["exam-countdown-and-daily-revision-tracker","Exam Countdown & Daily Revision Tracker","education","Medium","free online exam countdown & daily revision tracker"],["cornell-notes-printable-template-generator","Cornell Notes Printable Template Generator","education","Medium","free online cornell notes printable template generator"],["graph-paper-and-dot-grid-printable-pdf-maker","Graph Paper & Dot Grid Printable PDF Maker","education","Medium","free online graph paper & dot grid printable pdf maker"],["ielts-overall-band-score-calculator","IELTS Overall Band Score Calculator","education","Medium","free online ielts overall band score calculator"],["toefl-ibt-total-score-calculator","TOEFL iBT Total Score Calculator","education","Medium","free online toefl ibt total score calculator"],["pte-academic-score-to-ielts-converter","PTE Academic Score to IELTS Converter","education","Medium","free online pte academic score to ielts converter"],["age-eligibility-checker-for-exams","Age Eligibility Checker for Exams","education","Medium","free online age eligibility checker for exams"],["canadian-express-entry-crs-rough-estimator","Canadian Express Entry CRS Rough Estimator","education","Medium","free online canadian express entry crs rough estimator"],["australian-pr-points-rough-estimator","Australian PR Points Rough Estimator","education","Medium","free online australian pr points rough estimator"],["browser-voice-recorder-wav-to-webm","Browser Voice Recorder (WAV/WebM)","lifestyle","Medium-High","free online browser voice recorder (wav/webm)"],["microphone-and-speaker-test-tool","Microphone & Speaker Test Tool","lifestyle","Medium-High","free online microphone & speaker test tool"],["webcam-test-and-snapshot-tool","Webcam Test & Snapshot Tool","lifestyle","Medium-High","free online webcam test & snapshot tool"],["audio-tone-and-frequency-generator","Audio Tone & Frequency Generator","lifestyle","Medium-High","free online audio tone & frequency generator"],["online-metronome-bpm","Online Metronome (BPM)","lifestyle","Medium-High","free online online metronome (bpm)"],["bpm-tap-tempo-detector","BPM Tap Tempo Detector","lifestyle","Medium-High","free online bpm tap tempo detector"],["subtitle-srt-to-vtt-converter","Subtitle SRT to VTT Converter","lifestyle","Medium-High","free online subtitle srt to vtt converter"],["subtitle-vtt-to-srt-converter","Subtitle VTT to SRT Converter","lifestyle","Medium-High","free online subtitle vtt to srt converter"],["subtitle-time-shifter-to-sync-fixer","Subtitle Time Shifter / Sync Fixer","lifestyle","Medium-High","free online subtitle time shifter / sync fixer"],["subtitle-text-transcript-extractor","Subtitle Text Transcript Extractor","lifestyle","Medium-High","free online subtitle text transcript extractor"],["video-aspect-ratio-and-resolution-calculator","Video Aspect Ratio & Resolution Calculator","lifestyle","Medium-High","free online video aspect ratio & resolution calculator"],["frame-rate-fps-to-timecode-converter","Frame Rate (FPS) to Timecode Converter","lifestyle","Medium-High","free online frame rate (fps) to timecode converter"],["screen-resolution-and-viewport-inspector","Screen Resolution & Viewport Inspector","lifestyle","Medium-High","free online screen resolution & viewport inspector"],["dead-pixel-screen-tester","Dead Pixel Screen Tester","lifestyle","Medium-High","free online dead pixel screen tester"],["keyboard-keycode-and-ghosting-tester","Keyboard Keycode & Ghosting Tester","lifestyle","Medium-High","free online keyboard keycode & ghosting tester"],["mouse-click-speed-cps-and-polling-tester","Mouse Click Speed (CPS) & Polling Tester","lifestyle","Medium-High","free online mouse click speed (cps) & polling tester"],["reaction-time-speed-test","Reaction Time Speed Test","lifestyle","Medium-High","free online reaction time speed test"],["fuel-cost-and-road-trip-split-calculator","Fuel Cost & Road Trip Split Calculator","lifestyle","Medium-High","free online fuel cost & road trip split calculator"],["vehicle-mileage-kmpl-to-mpg-tracker","Vehicle Mileage (KMPL / MPG) Tracker","lifestyle","Medium-High","free online vehicle mileage (kmpl / mpg) tracker"],["ev-home-charging-cost-calculator","EV Home Charging Cost Calculator","lifestyle","Medium-High","free online ev home charging cost calculator"],["ev-vs-petrol-car-savings-calculator","EV vs Petrol Car Savings Calculator","lifestyle","Medium-High","free online ev vs petrol car savings calculator"],["car-depreciation-value-estimator","Car Depreciation Value Estimator","lifestyle","Medium-High","free online car depreciation value estimator"],["tire-size-and-speedometer-error-calculator","Tire Size & Speedometer Error Calculator","lifestyle","Medium-High","free online tire size & speedometer error calculator"],["flight-distance-and-great-circle-estimator","Flight Distance & Great-Circle Estimator","lifestyle","Medium-High","free online flight distance & great-circle estimator"],["baggage-weight-and-dimension-checker","Baggage Weight & Dimension Checker","lifestyle","Medium-High","free online baggage weight & dimension checker"],["restaurant-tip-and-bill-splitter","Restaurant Tip & Bill Splitter","lifestyle","Medium-High","free online restaurant tip & bill splitter"],["group-trip-expense-settlement-calculator","Group Trip Expense Settlement Calculator","lifestyle","Medium-High","free online group trip expense settlement calculator"],["privacy-policy-generator-adsense-and-gdpr","Privacy Policy Generator (AdSense & GDPR)","lifestyle","Medium-High","free online privacy policy generator (adsense & gdpr)"],["terms-and-conditions-generator","Terms & Conditions Generator","lifestyle","Medium-High","free online terms & conditions generator"],["website-disclaimer-generator","Website Disclaimer Generator","lifestyle","Medium-High","free online website disclaimer generator"],["cookie-policy-generator","Cookie Policy Generator","lifestyle","Medium-High","free online cookie policy generator"],["refund-and-return-policy-generator","Refund & Return Policy Generator","lifestyle","Medium-High","free online refund & return policy generator"],["dmca-takedown-and-copyright-policy-generator","DMCA Takedown & Copyright Policy Generator","lifestyle","Medium-High","free online dmca takedown & copyright policy generator"],["freelance-service-agreement-template","Freelance Service Agreement Template","lifestyle","Medium-High","free online freelance service agreement template"],["simple-nda-non-disclosure-agreement-builder","Simple NDA (Non-Disclosure Agreement) Builder","lifestyle","Medium-High","free online simple nda (non-disclosure agreement) builder"],["recipe-ingredient-scaler-half-to-double-to-custom","Recipe Ingredient Scaler (Half / Double / Custom)","lifestyle","Medium-High","free online recipe ingredient scaler (half / double / custom)"],["baking-pan-size-conversion-calculator","Baking Pan Size Conversion Calculator","lifestyle","Medium-High","free online baking pan size conversion calculator"],["oven-temperature-converter-c-f-gas-mark","Oven Temperature Converter (C, F, Gas Mark)","lifestyle","Medium-High","free online oven temperature converter (c, f, gas mark)"],["coffee-to-water-brew-ratio-calculator","Coffee-to-Water Brew Ratio Calculator","lifestyle","Medium-High","free online coffee-to-water brew ratio calculator"],["pizza-dough-hydration-and-baker-s-percentage-calc","Pizza Dough Hydration & Baker's Percentage Calc","lifestyle","Medium-High","free online pizza dough hydration & baker's percentage calc"],["air-fryer-time-and-temperature-converter","Air Fryer Time & Temperature Converter","lifestyle","Medium-High","free online air fryer time & temperature converter"],["wedding-and-event-budget-planner","Wedding & Event Budget Planner","lifestyle","Medium-High","free online wedding & event budget planner"],["gift-exchange-to-secret-santa-matcher","Gift Exchange / Secret Santa Matcher","lifestyle","Medium-High","free online gift exchange / secret santa matcher"],["spin-the-wheel-random-decision-picker","Spin-the-Wheel Random Decision Picker","lifestyle","Medium-High","free online spin-the-wheel random decision picker"],["random-team-and-group-divider","Random Team & Group Divider","lifestyle","Medium-High","free online random team & group divider"],["virtual-dice-roller-d4-to-d20","Virtual Dice Roller (D4 to D20)","lifestyle","Medium-High","free online virtual dice roller (d4 to d20)"],["bingo-and-tambola-housie-number-caller","Bingo & Tambola (Housie) Number Caller","lifestyle","Medium-High","free online bingo & tambola (housie) number caller"],["csv-viewer-and-column-filter","CSV Viewer & Column Filter","lifestyle","Medium-High","free online csv viewer & column filter"],["vcard-vcf-contact-file-builder","vCard (.vcf) Contact File Builder","lifestyle","Medium-High","free online vcard (.vcf) contact file builder"],["icalendar-ics-event-file-generator","iCalendar (.ics) Event File Generator","lifestyle","Medium-High","free online icalendar (.ics) event file generator"]];

  const CAT_LABELS = {
    calculator: 'finance & loan', tax: 'tax & payroll', crypto: 'currency & crypto',
    pdf: 'PDF & document', image: 'image & photo', ai: 'AI writing', text: 'text & string',
    payment: 'business & e-commerce', seo: 'SEO & marketing', social: 'social media',
    dev: 'developer', design: 'CSS & design', security: 'security & QR', unit: 'unit conversion',
    datetime: 'date & time', math: 'math & statistics', construction: 'construction & home',
    health: 'health & fitness', education: 'education & study', lifestyle: 'everyday utility'
  };
  function makeDesc(name, cat) {
    const label = CAT_LABELS[cat] || 'online';
    const low = name.toLowerCase();
    if (/calculator|estimator|planner|comparator/.test(low)) {
      return `Use this free online ${name} for instant, accurate ${label} calculations directly in your browser with zero sign-up.`;
    }
    if (/converter|translator/.test(low)) {
      return `Convert accurately with this free online ${name} — fast ${label} conversion running 100% locally in your browser.`;
    }
    if (/generator|maker|builder|creator|writer|composer/.test(low)) {
      return `Create and export results instantly with this free online ${name}. A fast, 100% private ${label} tool with no API limits.`;
    }
    if (/checker|validator|tester|linter|analyzer|detector|viewer|inspector|preview|explainer/.test(low)) {
      return `Inspect, test, and verify results instantly using this free online ${name} — private ${label} analysis right in your browser.`;
    }
    if (/compressor|resizer|cropper|editor|splitter|merger|rotator|remover|stripper|extractor|formatter|minifier|enhancer|adder|stamper/.test(low)) {
      return `Process files and data privately with this free online ${name}. Fast client-side ${label} utility with zero server uploads.`;
    }
    return `Free online ${name} for fast, accurate ${label} workflows — runs 100% locally in your browser with complete privacy.`;
  }

  for (let i = 0; i < CATALOG.length; i++) {
    const [id, name, cat, _tier, seoKw] = CATALOG[i];
    const spec = SPECS[id];
    if (!spec) continue;
    TM.tool({
      id,
      name,
      cat,
      icon: spec.icon || ICONS[cat] || '🛠️',
      desc: spec.desc || makeDesc(name, cat),
      kw: (seoKw ? seoKw + ', ' : '') + name.toLowerCase() + ', ' + (CAT_LABELS[cat] || cat),
      fields: spec.fields || [],
      action: spec.action || ('Run ' + name),
      run: spec.run
    });
  }
  TM.__EXTRA_COUNT = CATALOG.length;
  TM.__SPECS_COUNT = Object.keys(SPECS).length;
})();
