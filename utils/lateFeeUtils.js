export function calculateLateFee(dueDate, paymentDate, gym) {
  const graceDays = Number(gym?.grace_days ?? 0);
  const lateFeeRate = Number(gym?.late_fee ?? 0);
  const feeType = gym?.late_fee_type || "fixed";

  const overdueDays = dueDate
    ? Math.max(
        0,
        Math.round(
          (Date.parse(paymentDate) - Date.parse(dueDate)) /
            86400000
        )
      )
    : 0;

  const chargeableDays = Math.max(
    0,
    overdueDays - graceDays
  );

  const lateFee =
    chargeableDays === 0
      ? 0
      : feeType === "daily"
        ? chargeableDays * lateFeeRate
        : lateFeeRate;

  return {
    dueDate,
    paymentDate,
    overdueDays,
    graceDays,
    chargeableDays,
    lateFeeRate,
    feeType,
    lateFee: Math.round(lateFee * 100) / 100,
  };
}