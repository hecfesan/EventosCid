import { useState, useEffect } from 'react';

export function useEvents() {
  const [events, setEvents] = useState(() => {
    const saved = localStorage.getItem('inventory_events');
    if (saved) return JSON.parse(saved);
    return [];
  });

  useEffect(() => {
    localStorage.setItem('inventory_events', JSON.stringify(events));
  }, [events]);

  const addEvent = (name, date, attendees, suppliesCost, consumedItems = [], extraMeals = [], foodRevenue = 0, barRevenue = 0) => {
    const newEvent = {
      id: Date.now().toString(),
      name,
      date,
      attendees: parseInt(attendees, 10),
      suppliesCost: parseFloat(suppliesCost),
      consumedItems,
      extraMeals, // Array of { name, cost }
      foodRevenue: parseFloat(foodRevenue),
      barRevenue: parseFloat(barRevenue)
    };
    setEvents(prev => [...prev, newEvent].sort((a,b) => new Date(b.date) - new Date(a.date)));
  };

  return { events, addEvent };
}
