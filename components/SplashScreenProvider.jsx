"use client";

import { useEffect, useState } from "react";
import GymLoader from "./GymLoader";

export default function SplashScreenProvider({ children }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 3200);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {children}
      {loading && <GymLoader />}
    </>
  );
}