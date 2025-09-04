

export interface ReminderMessage {
  id: number;
  text: string;
  category: string;
}

export const dummyMessages: ReminderMessage[] = [
  { id: 1, text: "Take morning medication", category: "Health" },
  { id: 2, text: "Drink 8 glasses of water today", category: "Health" },
  { id: 3, text: "30 minutes of exercise", category: "Fitness" },
  { id: 4, text: "Call mom", category: "Personal" },
  { id: 5, text: "Finish work project", category: "Work" },
  { id: 6, text: "Grocery shopping", category: "Errands" },
  { id: 7, text: "Read for 30 minutes", category: "Personal" },
  { id: 8, text: "Team meeting preparation", category: "Work" },
  { id: 9, text: "Pay electricity bill", category: "Finance" },
  { id: 10, text: "Meditate for 10 minutes", category: "Wellness" }
];