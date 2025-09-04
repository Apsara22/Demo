import React from 'react';

// Define the interface locally instead of importing
export interface StoredReminder {
  id: number;
  time: string;
  message: string;
  createdAt: string;
}

interface ReminderListProps {
  storedReminders: StoredReminder[];
  onDeleteReminder: (id: number) => void;
  onBackToClock: () => void;
}

const ReminderList: React.FC<ReminderListProps> = ({ 
  storedReminders, 
  onDeleteReminder, 
  onBackToClock 
}) => {
  const formatDisplayTime = (timeString: string) => {
    if (!timeString) return "No time selected";
    
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    
    return `${displayHour}:${minutes} ${period}`;
  };

  return (
    <div className="reminder-list-section w-full">
      <h3 className="text-xl font-bold text-gray-800 mb-4">Your Reminders</h3>
      
      {storedReminders.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p>No reminders set yet.</p>
          <p>Create your first reminder to get started!</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {storedReminders.map((reminder) => (
            <div key={reminder.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex justify-between items-center">
              <div>
                <div className="font-semibold text-gray-800">{formatDisplayTime(reminder.time)}</div>
                <div className="text-sm text-gray-600">{reminder.message}</div>
              </div>
              <button 
                onClick={() => onDeleteReminder(reminder.id)}
                className="text-red-500 hover:text-red-700"
                aria-label="Delete reminder"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
      
      {/* Back button to show clock again */}
      <button 
        onClick={onBackToClock}
        className="mt-6 text-gray-600 hover:text-gray-800 text-sm flex items-center justify-center w-full"
      >
        ← Back to clock
      </button>
    </div>
  );
};

export default ReminderList;