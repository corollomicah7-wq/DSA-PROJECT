"use client";

import React, { useState } from "react";

interface Car {
  id: number;
  plate: string;
  arrivedAt: string;
}

const MAX_CAPACITY = 10;

const SAMPLE_PLATES = [
  "ABC-101",
  "DEF-202",
  "GHI-303",
  "JKL-404",
  "MNO-505",
  "PQR-606",
  "STU-707",
  "VWX-808",
  "YZA-909",
  "BCD-112",
];

export default function LifoParkingGaragePage() {
  const [stack, setStack] = useState<Car[]>([
    { id: 1, plate: "ABC-101", arrivedAt: "08:00 AM" },
    { id: 2, plate: "DEF-202", arrivedAt: "08:12 AM" },
    { id: 3, plate: "GHI-303", arrivedAt: "08:25 AM" },
  ]);
  const [plateInput, setPlateInput] = useState("");
  const [statusMessage, setStatusMessage] = useState(
    "Ready. Last-In, First-Out (LIFO): only the top car can exit directly."
  );
  const [nextId, setNextId] = useState(4);

  const handleArrive = (e: React.FormEvent) => {
    e.preventDefault();
    if (stack.length >= MAX_CAPACITY) {
      setStatusMessage(`Garage full (${MAX_CAPACITY}/${MAX_CAPACITY}). Cannot push a new car.`);
      return;
    }

    const plate =
      plateInput.trim().toUpperCase() ||
      SAMPLE_PLATES[(nextId - 1) % SAMPLE_PLATES.length];

    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newCar: Car = { id: nextId, plate, arrivedAt: now };
    setStack((prev) => [...prev, newCar]);
    setNextId((prev) => prev + 1);
    setPlateInput("");
    setStatusMessage(`PUSH: ${plate} entered at slot #${stack.length + 1}.`);
  };

  const handleDepart = () => {
    if (stack.length === 0) {
      setStatusMessage("Garage is empty. Nothing to POP.");
      return;
    }

    const departingCar = stack[stack.length - 1];
    setStack((prev) => prev.slice(0, -1));
    setStatusMessage(
      `POP: ${departingCar.plate} exited from the top of the stack.`
    );
  };

  const handleReset = () => {
    setStack([]);
    setStatusMessage("Cleared all parked cars. Stack is now empty.");
  };

  const topCar = stack.length > 0 ? stack[stack.length - 1] : null;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="space-y-2">
          <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
            Data Structures &amp; Algorithms • LIFO Stack
          </p>
          <h1 className="text-3xl font-bold tracking-tight">
            10-Car LIFO Stack Parking Garage
          </h1>
          <p className="text-slate-400 text-sm">
            Cars enter at the top of the lane (<code className="text-slate-200">push</code>)
            and must exit in reverse order (<code className="text-slate-200">pop</code>).
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div>
            <span className="text-xs text-slate-400 block">Occupancy</span>
            <span className="text-2xl font-bold">
              {stack.length} / {MAX_CAPACITY}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block">Top of Stack (Next Out)</span>
            <span className="text-2xl font-bold text-amber-400">
              {topCar ? topCar.plate : "Empty"}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block">Time Complexity</span>
            <span className="text-sm font-mono text-emerald-400">
              Push: O(1) • Pop: O(1)
            </span>
          </div>
        </section>

        <form
          onSubmit={handleArrive}
          className="flex flex-wrap gap-3 items-center bg-slate-900 border border-slate-800 rounded-xl p-4"
        >
          <input
            type="text"
            value={plateInput}
            onChange={(e) => setPlateInput(e.target.value)}
            placeholder="Plate # (optional, e.g. XYZ-999)"
            maxLength={12}
            className="flex-1 min-w-[200px] rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-amber-400"
          />
          <button
            type="submit"
            disabled={stack.length >= MAX_CAPACITY}
            className="rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-semibold px-4 py-2 text-sm transition"
          >
            Arrive (Push)
          </button>
          <button
            type="button"
            onClick={handleDepart}
            disabled={stack.length === 0}
            className="rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-semibold px-4 py-2 text-sm transition"
          >
            Depart Top (Pop)
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 text-sm transition"
          >
            Clear
          </button>
        </form>

        <div className="rounded-lg bg-slate-900/70 border border-slate-800 px-4 py-3 text-sm text-amber-300">
          {statusMessage}
        </div>

        <section className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4">
            Stack Lane (Top = Exit Gate, Bottom = Entry Depth)
          </h2>
          <div className="space-y-2">
            {Array.from({ length: MAX_CAPACITY }).map((_, idx) => {
              const stackIndex = MAX_CAPACITY - 1 - idx;
              const car = stack[stackIndex];
              const isTop = car && stackIndex === stack.length - 1;

              return (
                <div
                  key={stackIndex}
                  className={`flex items-center justify-between rounded-lg border px-4 py-3 text-sm ${
                    car
                      ? isTop
                        ? "bg-amber-500/15 border-amber-400 text-white"
                        : "bg-slate-800/80 border-slate-700 text-slate-200"
                      : "bg-slate-950/50 border-dashed border-slate-800 text-slate-500"
                  }`}
                >
                  <span className="font-mono text-xs">Slot #{stackIndex + 1}</span>
                  {car ? (
                    <>
                      <span className="font-bold tracking-wide">{car.plate}</span>
                      <span className="text-xs text-slate-400">
                        Arrived {car.arrivedAt} {isTop ? "• TOP" : ""}
                      </span>
                    </>
                  ) : (
                    <span className="text-xs italic">Empty slot</span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}