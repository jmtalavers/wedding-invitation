"use client";
import { useEffect, useState } from "react";
import { countdown } from "@/src/lib/dates";
import { wedding } from "@/src/config/wedding";
export function Countdown() {
  const [time, setTime] = useState<ReturnType<typeof countdown> | null>(null);
  useEffect(() => {
    const tick = () => setTime(countdown(wedding.date, Date.now()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="countdown-wrap">
      <p className="eyebrow">EVERY SECOND, A LITTLE CLOSER TO FOREVER</p>
      {time?.complete ? (
        <h3>Today, Our Forever Begins.</h3>
      ) : (
        <div className="countdown" aria-label="Time until our wedding">
          {(["days", "hours", "minutes", "seconds"] as const).map((unit) => (
            <div key={unit}>
              <strong>
                {time ? String(time[unit]).padStart(2, "0") : "—"}
              </strong>
              <span>{unit}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
