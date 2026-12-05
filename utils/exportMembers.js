// utils/exportMembers.js

import { supabase } from "@/lib/supabase";
import { daysLeft, getStatus } from "@/utils/memberUtils";

const PAGE = 1000;

async function fetchAllPayments(gymId) {
  const rows = [];

  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("payments")
      .select(`
        id,
        member_id,
        plan_id,
        amount,
        mode,
        paid_on,
        membership_fee,
        late_fee,
        late_fee_waived,
        due_date,
        period_start,
        period_end
      `)
      .eq("gym_id", gymId)
      .order("paid_on", { ascending: false })
      .order("id", { ascending: false })
      .range(from, from + PAGE - 1);

    if (error) throw new Error(error.message);

    rows.push(...(data || []));

    if (!data || data.length < PAGE) break;
  }

  return rows;
}

// ==========================================
// HELPERS
// ==========================================

function toExcelDate(str) {
  if (!str) return null;

  const [y, m, d] = String(str)
    .slice(0, 10)
    .split("-")
    .map(Number);

  if (!y || !m || !d) return null;

  return new Date(Date.UTC(y, m - 1, d));
}

function modeLabel(mode) {
  if (!mode) return "";

  const value = String(mode).trim().toLowerCase();

  const modes = {
    cash: "Cash",
    upi: "UPI",
    card: "Card",
    bank_transfer: "Bank Transfer",
    "bank transfer": "Bank Transfer",
    cheque: "Cheque",
    online: "Online",
    other: "Other",
  };

  return (
    modes[value] ||
    value.charAt(0).toUpperCase() + value.slice(1)
  );
}

function safeFileName(text) {
  return (
    String(text || "gym")
      .replace(/[^\w\- ]+/g, "")
      .trim()
      .replace(/\s+/g, "-") || "gym"
  );
}

function toAmount(value) {
  const amount = Number(value ?? 0);

  return Number.isFinite(amount) ? amount : 0;
}

function roundAmount(value) {
  return Math.round(value * 100) / 100;
}

const DATE_FMT = "dd-mmm-yyyy";
const MONEY_FMT = "#,##0.00";

function dateColumn(header, key, width = 17) {
  return {
    header,
    key,
    width,
    style: { numFmt: DATE_FMT },
  };
}

function moneyColumn(header, key, width = 20) {
  return {
    header,
    key,
    width,
    style: { numFmt: MONEY_FMT },
  };
}

function styleHeader(sheet) {
  const row = sheet.getRow(1);

  row.font = {
    bold: true,
    color: { argb: "FFFFFFFF" },
  };

  row.alignment = {
    vertical: "middle",
    wrapText: true,
  };

  row.height = 30;

  row.eachCell((cell) => {
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF17211A" },
    };
  });

  sheet.views = [
    {
      state: "frozen",
      ySplit: 1,
    },
  ];

  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: sheet.columnCount },
  };
}

// ==========================================
// EXPORT MEMBERS AND PAYMENTS
// ==========================================

export async function exportMembersToExcel({
  gym,
  members,
  plans = [],
}) {
  const ExcelJS = (await import("exceljs")).default;

  const payments = await fetchAllPayments(gym.id);

  const planName = (id) =>
    plans.find((p) => String(p.id) === String(id))?.name || "";

  const memberById = new Map(
    members.map((m) => [m.id, m]),
  );

  // ==========================================
  // CALCULATE MEMBER PAYMENT TOTALS
  // ==========================================

  const totals = new Map();
  const latestPayments = new Map();

  for (const p of payments) {
    const current = totals.get(p.member_id) || {
      membershipFee: 0,
      lateFee: 0,
      lateFeeWaived: 0,
      totalPaid: 0,
    };

    current.membershipFee += toAmount(
      p.membership_fee ?? p.amount,
    );

    current.lateFee += toAmount(p.late_fee);

    current.lateFeeWaived += toAmount(
      p.late_fee_waived,
    );

    current.totalPaid += toAmount(p.amount);

    totals.set(p.member_id, current);

    // Payments are already ordered newest first.
    if (!latestPayments.has(p.member_id)) {
      latestPayments.set(p.member_id, p);
    }
  }

  // ==========================================
  // CREATE WORKBOOK
  // ==========================================

  const wb = new ExcelJS.Workbook();

  wb.creator = "GymHisab";
  wb.created = new Date();

  // ==========================================
  // MEMBERS SHEET
  // ==========================================

  const ms = wb.addWorksheet("Members");

  ms.columns = [
    {
      header: "Name",
      key: "name",
      width: 24,
    },
    {
      header: "Phone",
      key: "phone",
      width: 16,
    },
    {
      header: "Plan",
      key: "plan",
      width: 20,
    },

    dateColumn("Join date", "join"),
    dateColumn("Expiry date", "expiry"),

    {
      header: "Status",
      key: "status",
      width: 13,
    },
    {
      header: "Days left",
      key: "left",
      width: 12,
    },

    moneyColumn("Last payment (₹)", "lastAmt"),

    dateColumn("Last payment date", "lastDate", 20),

    {
      header: "Last payment mode",
      key: "lastMode",
      width: 20,
    },

    moneyColumn(
      "Total membership fee (₹)",
      "membershipFee",
      24,
    ),

    moneyColumn(
      "Total late fee collected (₹)",
      "lateFee",
      24,
    ),

    moneyColumn(
      "Total late fee waived (₹)",
      "lateFeeWaived",
      24,
    ),

    moneyColumn("Total paid (₹)", "total", 20),
  ];

  for (const m of members) {
    const last =
      latestPayments.get(m.id) || m.lastPayment;

    const summary = totals.get(m.id) || {
      membershipFee: 0,
      lateFee: 0,
      lateFeeWaived: 0,
      totalPaid: 0,
    };

    ms.addRow({
      name: m.name || "",

      phone: String(m.phone || ""),

      plan: m.plans?.name || planName(m.plan_id),

      join: toExcelDate(m.join_date),

      expiry: toExcelDate(m.expiry_date),

      status: getStatus(m.expiry_date),

      left: daysLeft(m.expiry_date),

      lastAmt: last ? toAmount(last.amount) : null,

      lastDate: last
        ? toExcelDate(last.paid_on)
        : null,

      lastMode: last ? modeLabel(last.mode) : "",

      membershipFee: roundAmount(
        summary.membershipFee,
      ),

      lateFee: roundAmount(summary.lateFee),

      lateFeeWaived: roundAmount(
        summary.lateFeeWaived,
      ),

      total: roundAmount(summary.totalPaid),
    });
  }

  ms.getColumn("phone").numFmt = "@";

  styleHeader(ms);

  // ==========================================
  // PAYMENTS SHEET
  // ==========================================

  const ps = wb.addWorksheet("Payments");

  ps.columns = [
    dateColumn("Payment date", "paidOn"),

    {
      header: "Member",
      key: "name",
      width: 24,
    },
    {
      header: "Phone",
      key: "phone",
      width: 16,
    },
    {
      header: "Plan",
      key: "plan",
      width: 20,
    },

    dateColumn("Due date", "dueDate"),

    dateColumn(
      "Membership period start",
      "periodStart",
      24,
    ),

    dateColumn(
      "Membership period end",
      "periodEnd",
      24,
    ),

    moneyColumn(
      "Membership fee (₹)",
      "membershipFee",
      22,
    ),

    moneyColumn(
      "Late fee collected (₹)",
      "lateFee",
      22,
    ),

    moneyColumn(
      "Late fee waived (₹)",
      "lateFeeWaived",
      22,
    ),

    moneyColumn(
      "Total amount paid (₹)",
      "amount",
      22,
    ),

    {
      header: "Payment mode",
      key: "mode",
      width: 18,
    },
    {
      header: "Payment ID",
      key: "paymentId",
      width: 40,
    },
  ];

  for (const p of payments) {
    const m = memberById.get(p.member_id);

    ps.addRow({
      paidOn: toExcelDate(p.paid_on),

      name: m?.name || "(member unavailable)",

      phone: String(m?.phone || ""),

      plan: planName(p.plan_id),

      dueDate: toExcelDate(p.due_date),

      periodStart: toExcelDate(p.period_start),

      periodEnd: toExcelDate(p.period_end),

      membershipFee: toAmount(
        p.membership_fee ?? p.amount,
      ),

      lateFee: toAmount(p.late_fee),

      lateFeeWaived: toAmount(p.late_fee_waived),

      amount: toAmount(p.amount),

      mode: modeLabel(p.mode),

      paymentId: String(p.id || ""),
    });
  }

  ps.getColumn("phone").numFmt = "@";
  ps.getColumn("paymentId").numFmt = "@";

  styleHeader(ps);

  // ==========================================
  // DOWNLOAD EXCEL FILE
  // ==========================================

  const buffer = await wb.xlsx.writeBuffer();

  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const date = new Date();

  const stamp = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");

  a.href = url;

  a.download =
    `${safeFileName(gym.name)}-members-${stamp}.xlsx`;

  document.body.appendChild(a);

  a.click();

  a.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}