"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { subscriptionState, useSubscription } from "@/lib/subscription";

const SubscriptionAccessContext = createContext(null);

export function SubscriptionAccessProvider({ children }) {
  const subscription = useSubscription();
  const [clock, setClock] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setClock(Date.now()), 60_000);
    return () => clearInterval(interval);
  }, []);

  const status = useMemo(
    () => subscriptionState(subscription.gym),
    [subscription.gym, clock],
  );
  const readOnly =
    subscription.loading ||
    Boolean(subscription.gymError) ||
    Boolean(
      subscription.gym &&
        (subscription.error ||
          (status && ["expired", "suspended"].includes(status.key))),
    );

  const value = useMemo(
    () => ({ ...subscription, status, readOnly }),
    [subscription, status, readOnly],
  );

  return (
    <SubscriptionAccessContext.Provider value={value}>
      {children}
    </SubscriptionAccessContext.Provider>
  );
}

export function useSubscriptionAccess() {
  const context = useContext(SubscriptionAccessContext);

  if (!context) {
    throw new Error(
      "useSubscriptionAccess must be used within SubscriptionAccessProvider.",
    );
  }

  return context;
}

export function SubscriptionReadOnlyNotice() {
  const { error, loading, readOnly, status } = useSubscriptionAccess();

  if (loading || !readOnly) return null;

  const message = error
    ? "Subscription status could not be verified. Editing is temporarily disabled."
    : status?.key === "suspended"
      ? "This account is suspended. Your data is read-only."
      : "Your subscription has ended. Your data is read-only. Open My Subscription to choose a plan.";

  return (
    <div
      role="status"
      className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:px-6"
    >
      {message}
    </div>
  );
}
