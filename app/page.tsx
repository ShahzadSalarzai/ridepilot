"use client";
import React, { useState, useEffect } from "react";

interface Ride {
  date: string;
  app: string;
  fare: number;
  netProfit: number;
}

export default function Home() {
  const [fare, setFare] = useState("");
  const [distance, setDistance] = useState("");
  const [time, setTime] = useState("");
  const [fuelCostPerKm, setFuelCostPerKm] = useState("");
  const [appName, setAppName] = useState("Uber");
  const [dailyRides, setDailyRides] = useState<Ride[]>([]);
  const [result, setResult] = useState<{
    earningPerHour: string;
    netProfit: string;
    status: string;
  } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("ridesData");
    if (saved) setDailyRides(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("ridesData", JSON.stringify(dailyRides));
  }, [dailyRides]);

  const calculateRide = () => {
    if (!fare || !distance || !time || !fuelCostPerKm) return;

    const fareNum = parseFloat(fare);
    const distanceNum = parseFloat(distance);
    const timeNum = parseFloat(time);
    const fuelRate = parseFloat(fuelCostPerKm);

    const earningPerHour = fareNum / (timeNum / 60);
    const fuelCost = distanceNum * fuelRate;
    const netProfit = fareNum - fuelCost;

    let status = "";
    if (earningPerHour >= 25) {
      status = "Excellent Ride ✅";
    } else if (earningPerHour >= 15) {
      status = "Good Ride 👍";
    } else {
      status = "Bad Ride ❌";
    }

    const rideData: Ride = {
      date: new Date().toLocaleDateString(),
      app: appName,
      fare: fareNum,
      netProfit,
    };

    setDailyRides([...dailyRides, rideData]);
    setResult({
      earningPerHour: earningPerHour.toFixed(2),
      netProfit: netProfit.toFixed(2),
      status,
    });

    // Clear inputs after adding ride
    setFare("");
    setDistance("");
    setTime("");
    setFuelCostPerKm("");
  };

  // Weekly calculations
  const weeklyRides = dailyRides.filter((r) => {
    const rideDate = new Date(r.date);
    const now = new Date();
    const diff = (now.getTime() - rideDate.getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 7;
  });

  const prevWeekRides = dailyRides.filter((r) => {
    const rideDate = new Date(r.date);
    const now = new Date();
    const diff = (now.getTime() - rideDate.getTime()) / (1000 * 60 * 60 * 24);
    return diff > 7 && diff <= 14;
  });

  const weeklyProfit = weeklyRides.reduce((acc, ride) => acc + ride.netProfit, 0);
  const prevWeekProfit = prevWeekRides.reduce((acc, ride) => acc + ride.netProfit, 0);

  const profitChange = prevWeekProfit ? ((weeklyProfit - prevWeekProfit) / prevWeekProfit) * 100 : 0;

  let trend = "➡ Stable";
  if (profitChange > 5) trend = "⬆ Improving";
  if (profitChange < -5) trend = "⬇ Declining";

  let recommendation = "Focus on the most profitable app.";
  if (profitChange < -15) recommendation = "⚠ Warning: Significant drop in weekly profit! Consider adjusting strategy.";

  // Best App
  const appTotals = dailyRides.reduce<Record<string, number>>((acc, ride) => {
    acc[ride.app] = (acc[ride.app] || 0) + ride.netProfit;
    return acc;
  }, {});
  const bestApp = Object.keys(appTotals).reduce((a, b) => (appTotals[a] > appTotals[b] ? a : b), "N/A");

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1>RidePilot Pro Dashboard</h1>

      <div style={{ marginBottom: "20px" }}>
        <h2>Add Ride</h2>
        <input placeholder="Fare" value={fare} onChange={(e) => setFare(e.target.value)} />
        <input placeholder="Distance (km)" value={distance} onChange={(e) => setDistance(e.target.value)} />
        <input placeholder="Time (min)" value={time} onChange={(e) => setTime(e.target.value)} />
        <input placeholder="Fuel cost/km" value={fuelCostPerKm} onChange={(e) => setFuelCostPerKm(e.target.value)} />
        <select value={appName} onChange={(e) => setAppName(e.target.value)}>
          <option value="Uber">Uber</option>
          <option value="Bolt">Bolt</option>
        </select>
        <button onClick={calculateRide}>Add Ride</button>
      </div>

      {result && (
        <div style={{ marginBottom: "20px" }}>
          <h3>Last Ride Result</h3>
          <p>Earning per hour: {result.earningPerHour}</p>
          <p>Net Profit: {result.netProfit}</p>
          <p>Status: {result.status}</p>
        </div>
      )}

      <div>
        <h2>Weekly Summary</h2>
        <p>Total Profit: {weeklyProfit.toFixed(2)}</p>
        <p>Trend: {trend}</p>
        <p>Best App: {bestApp}</p>
        <p>Recommendation: {recommendation}</p>
      </div>
    </div>
  );
}