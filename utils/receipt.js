const REGISTRATION_LABELS = {
  gst: "GSTIN",
  udyam: "MSME / Udyam",
  shop: "Shop & Establishment",
  cin: "CIN",
  other: "Registration No.",
};

const COLORS = {
  primary: [23, 33, 26],
  green: [139, 195, 74],
  darkGreen: [82, 119, 45],
  muted: [110, 125, 115],
  border: [220, 228, 222],
  light: [248, 250, 248],
  lightGreen: [234, 243, 226],
  white: [255, 255, 255],
};

// ==========================================
// HELPERS
// ==========================================

function fmtDate(str) {
  if (!str) return "-";

  const [y, m, d] = String(str).slice(0, 10).split("-").map(Number);

  const date = new Date(y, m - 1, d);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function fmtMobile(mobile) {
  if (!mobile) return "";

  const value = String(mobile).replace(/\D/g, "");

  if (value.length === 10) {
    return `+91 ${value.slice(0, 5)} ${value.slice(5)}`;
  }

  if (value.length === 12 && value.startsWith("91")) {
    return `+91 ${value.slice(2, 7)} ${value.slice(7)}`;
  }

  return String(mobile);
}

function fmtMode(mode) {
  if (!mode) return "-";

  const value = String(mode).trim().toLowerCase();

  const modes = {
    upi: "UPI",
    cash: "Cash",
    card: "Card",
    bank_transfer: "Bank Transfer",
    "bank transfer": "Bank Transfer",
    cheque: "Cheque",
    online: "Online",
  };

  return modes[value] || value.charAt(0).toUpperCase() + value.slice(1);
}

function safeFileName(text) {
  return (
    String(text || "member")
      .replace(/[^\w\- ]+/g, "")
      .trim()
      .replace(/\s+/g, "-") || "member"
  );
}

function fmtAmount(amount) {
  const value = Number(amount ?? 0);

  return (
    "Rs. " +
    (Number.isFinite(value) ? value : 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

// Indian numbering: thousand, lakh, crore
function amountInWords(amount) {
  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy",
    "Eighty", "Ninety",
  ];

  function words(n) {
    if (n < 20) return ones[n];
    if (n < 100) return `${tens[Math.floor(n / 10)]} ${ones[n % 10]}`.trim();
    for (const [size, name] of [
      [10000000, "Crore"],
      [100000, "Lakh"],
      [1000, "Thousand"],
      [100, "Hundred"],
    ]) {
      if (n >= size) {
        return `${words(Math.floor(n / size))} ${name} ${words(n % size)}`.trim();
      }
    }
  }

  const total = Math.round((Number(amount) || 0) * 100);
  const rupees = Math.floor(total / 100);
  const paise = total % 100;

  return (
    `Rupees ${rupees ? words(rupees) : "Zero"}` +
    (paise ? ` and ${words(paise)} Paise` : "") +
    " Only"
  );
}

// ==========================================
// GENERATE RECEIPT
// ==========================================

export async function generateReceipt({
  gymName,
  gymMobile,
  registrationType,
  registrationNumber,
  memberName,
  memberMobile,
  paymentId,
  paymentMode,
  planName,
  amount,
  paidOn,
  nextDue,
  membershipFee,
  lateFee = 0,
  lateFeeWaived = 0,
  dueDate,
  periodStart,
  periodEnd,
}) {
  const { jsPDF } = await import("jspdf");

  // A5 portrait: prints cleanly on A5 paper and scales neatly to A4
  const W = 148;
  const H = 210;
  const M = 12;
  const R = W - M;
  const inner = W - M * 2;

  const registrationLabel =
    REGISTRATION_LABELS[String(registrationType || "").toLowerCase()] ||
    "Registration No.";

  const fee = membershipFee ?? Number(amount ?? 0) - Number(lateFee || 0);
  const expiry = periodEnd || nextDue;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a5",
    compress: true,
  });

  doc.setProperties({
    title: "Gym Membership Payment Receipt",
    subject: "Membership Payment Receipt",
    author: gymName || "GymHisaab",
    creator: "GymHisaab",
  });

  function setText(size, color = COLORS.primary, weight = "normal") {
    doc.setFont("helvetica", weight);
    doc.setFontSize(size);
    doc.setTextColor(...color);
  }

  // Draws wrapped text and returns the y position after it
  function write(value, x, y, { width = inner, line = 4.5, align = "left" } = {}) {
    const lines = doc.splitTextToSize(String(value || "-"), width);
    lines.forEach((text, i) => doc.text(text, x, y + i * line, { align }));
    return y + lines.length * line;
  }

  function rule(y, color = COLORS.border, width = 0.25, from = M) {
    doc.setDrawColor(...color);
    doc.setLineWidth(width);
    doc.line(from, y, R, y);
  }

  function label(text, x, y, align = "left") {
    setText(7, COLORS.muted, "bold");
    doc.text(text, x, y, { align });
  }

  // ---------- Top accent ----------
  doc.setFillColor(...COLORS.primary);
  doc.rect(0, 0, W, 3, "F");

  // ---------- Header: gym (left), receipt title (right) ----------
  setText(17, COLORS.primary, "bold");
  let left = write(gymName || "Gym", M, 16, { width: 78, line: 7 });

  setText(8.5, COLORS.muted);
  if (gymMobile) {
    left = write(`Mobile: ${fmtMobile(gymMobile)}`, M, left, { width: 78 });
  }
  if (registrationNumber) {
    left = write(`${registrationLabel}: ${registrationNumber}`, M, left, {
      width: 78,
    });
  }

  setText(13, COLORS.darkGreen, "bold");
  doc.text("PAYMENT RECEIPT", R, 16, { align: "right" });

  doc.setFillColor(...COLORS.lightGreen);
  doc.roundedRect(R - 18, 20, 18, 7, 3.5, 3.5, "F");
  setText(8.5, COLORS.darkGreen, "bold");
  doc.text("PAID", R - 9, 24.8, { align: "center" });

  let y = Math.max(left, 30) + 3;
  rule(y);
  y += 8;

  // ---------- Member (left), payment info (right) ----------
  label("RECEIVED FROM", M, y);
  setText(12, COLORS.primary, "bold");
  let memberY = write(memberName, M, y + 6, { width: 56, line: 5.5 });
  if (memberMobile) {
    setText(9, COLORS.muted);
    memberY = write(fmtMobile(memberMobile), M, memberY, { width: 56 });
  }

  let infoY = y;
  const info = [
    ["Payment date", fmtDate(paidOn)],
    ["Payment method", fmtMode(paymentMode)],
    ["Expires on", fmtDate(expiry)],
    dueDate && ["Due date", fmtDate(dueDate)],
  ].filter(Boolean);

  info.forEach(([name, value]) => {
    setText(8.5, COLORS.muted);
    doc.text(name, 80, infoY);
    setText(9, COLORS.primary, "bold");
    infoY = write(value, R, infoY, { width: 30, align: "right" }) + 1.5;
  });

  y = Math.max(memberY, infoY) + 6;

  // ---------- Item table ----------
  doc.setFillColor(...COLORS.primary);
  doc.roundedRect(M, y, inner, 9, 1.5, 1.5, "F");
  setText(7.5, COLORS.white, "bold");
  doc.text("DESCRIPTION", M + 4, y + 5.8);
  doc.text("AMOUNT", R - 4, y + 5.8, { align: "right" });
  y += 16;

  function item(title, value, note) {
    setText(10, COLORS.primary);
    doc.text(value, R - 4, y, { align: "right" });
    setText(10, COLORS.primary, "bold");
    y = write(title, M + 4, y, { width: 78 });
    if (note) {
      setText(8, COLORS.muted);
      y = write(note, M + 4, y, { width: 78, line: 4 });
    }
    rule(y);
    y += 7;
  }

  const validity = periodStart
    ? `Valid: ${fmtDate(periodStart)} to ${fmtDate(expiry)}`
    : `Valid till: ${fmtDate(expiry)}`;

  item(planName || "Membership", fmtAmount(fee), validity);

  if (Number(lateFee) > 0) item("Late fee", fmtAmount(lateFee));
  if (Number(lateFeeWaived) > 0) {
    item("Late fee waived", fmtAmount(0), `${fmtAmount(lateFeeWaived)} waived off`);
  }

  // ---------- Total ----------
  doc.setFillColor(...COLORS.lightGreen);
  doc.roundedRect(66, y - 3, R - 66, 15, 2, 2, "F");
  setText(8, COLORS.darkGreen, "bold");
  doc.text("TOTAL PAID", 70, y + 6);

  // Reference sits in the space beside the total
  if (paymentId) {
    label("PAYMENT REFERENCE", M, y + 2);
    setText(6.5, COLORS.muted);
    write(String(paymentId), M, y + 7, { width: 51, line: 3.5 });
  }

  const money = fmtAmount(amount);
  setText(15, COLORS.primary, "bold");
  while (doc.getTextWidth(money) > 40 && doc.getFontSize() > 8) {
    doc.setFontSize(doc.getFontSize() - 1);
  }
  doc.text(money, R - 4, y + 6.5, { align: "right" });
  y += 21;

  label("AMOUNT IN WORDS", M, y);
  setText(9, COLORS.primary);
  y = write(amountInWords(amount), M, y + 5) + 4;

  // ---------- Footer (pinned to bottom) ----------
  setText(10, COLORS.primary, "bold");
  doc.text("Thank you for your payment!", W / 2, H - 25, { align: "center" });
  setText(7.5, COLORS.muted);
  doc.text(
    "This is a computer-generated receipt and needs no signature.",
    W / 2,
    H - 20,
    { align: "center" },
  );
  rule(H - 14);
  setText(7.5, COLORS.muted);
  doc.text("Powered by GymHisaab  |  Gym Management Software", W / 2, H - 8, {
    align: "center",
  });

  // ==========================================
  // FILE NAME
  // ==========================================

  const stamp =
    String(paidOn || "").slice(0, 10) || new Date().toISOString().slice(0, 10);

  const fileName = `Receipt-${safeFileName(memberName)}-${stamp}.pdf`;

  return {
    doc,
    fileName,
  };
}

// ==========================================
// DOWNLOAD RECEIPT
// ==========================================

export async function downloadReceipt(data) {
  const { doc, fileName } = await generateReceipt(data);

  doc.save(fileName);
}

// ==========================================
// SHARE PDF RECEIPT
// ==========================================

export async function shareReceipt(data) {
  const { doc, fileName } = await generateReceipt(data);

  const file = new File([doc.output("blob")], fileName, {
    type: "application/pdf",
  });

  if (
    typeof navigator.share !== "function" ||
    !navigator.canShare?.({ files: [file] })
  ) {
    throw new Error("PDF sharing is not supported on this browser or device.");
  }

  await navigator.share({
    files: [file],
  });
}

// ==========================================
// PRINT RECEIPT
// ==========================================

export async function printReceipt(data) {
  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    throw new Error("Please allow popups to print the receipt.");
  }

  try {
    const { doc } = await generateReceipt(data);

    doc.autoPrint();

    const blob = doc.output("blob");
    const url = URL.createObjectURL(blob);

    printWindow.location.href = url;

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 300000);
  } catch (error) {
    printWindow.close();
    throw error;
  }
}