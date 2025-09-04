import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Clock from "./assets/clock.png";
import alarmSound from "./assets/alarm-327234.mp3"; // Import your alarm sound

export interface ReminderMessage {
  id: number;
  text: string;
  category: string;
}

export interface StoredReminder {
  id: number;
  time: string;
  message: string;
  createdAt: string;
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

const Reminder = () => {
  const [time, setTime] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<ReminderMessage | null>(null);
  const [customMessage, setCustomMessage] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [storedReminders, setStoredReminders] = useState<StoredReminder[]>([]);
  const [activeAlarm, setActiveAlarm] = useState<StoredReminder | null>(null);
  const [showReminderList, setShowReminderList] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    
    // Load reminders from localStorage
    const savedReminders = localStorage.getItem('reminders');
    if (savedReminders) {
      setStoredReminders(JSON.parse(savedReminders));
    }
    
    // Initialize audio element
    audioRef.current = new Audio(alarmSound);
    audioRef.current.loop = true;
    
    return () => {
      clearInterval(timer);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Check for active alarms
  useEffect(() => {
    const checkAlarms = () => {
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const currentTime = `${hours}:${minutes}`;
      
      // Check if any reminder time matches current time
      const activeReminder = storedReminders.find(reminder => {
        return reminder.time === currentTime;
      });
      
      if (activeReminder && !activeAlarm) {
        setActiveAlarm(activeReminder);
        if (audioRef.current) {
          audioRef.current.play().catch(error => {
            console.error("Failed to play alarm sound:", error);
          });
        }
      }
    };
    
    const alarmCheckInterval = setInterval(checkAlarms, 1000);
    return () => clearInterval(alarmCheckInterval);
  }, [storedReminders, activeAlarm]);

  // Calculate rotation angles for clock hands
  const secondsRotation = (time.getSeconds() / 60) * 360;
  const minutesRotation = (time.getMinutes() / 60) * 360 + (time.getSeconds() / 60) * 6;
  const hoursRotation = (time.getHours() / 12) * 360 + (time.getMinutes() / 60) * 30;

  // Format time for digital display
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  // Format date for digital display
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleSetReminder = () => {
    if (!selectedTime) {
      alert("Please select a time for your reminder");
      return;
    }
    
    if (!selectedMessage && !customMessage) {
      alert("Please select or create a reminder message");
      return;
    }
    
    // Create new reminder object
    const newReminder: StoredReminder = {
      id: Date.now(),
      time: selectedTime,
      message: customMessage || selectedMessage?.text || "",
      createdAt: new Date().toISOString()
    };
    
    // Save to localStorage
    const updatedReminders = [...storedReminders, newReminder];
    localStorage.setItem('reminders', JSON.stringify(updatedReminders));
    setStoredReminders(updatedReminders);
    
    // Show success state and hide form
    setShowSuccess(true);
    setShowForm(false);
    
    // Reset after 2 seconds
    setTimeout(() => {
      setShowSuccess(false);
      
      // Navigate to message page after showing success
      navigate('/message', { 
        state: { 
          time: selectedTime, 
          message: customMessage || selectedMessage?.text 
        } 
      });
      
      // Reset form
      setSelectedTime("");
      setSelectedMessage(null);
      setCustomMessage("");
      setShowCustomInput(false);
    }, 2000);
  };

  const handleMessageSelect = (message: ReminderMessage) => {
    setSelectedMessage(message);
    setShowCustomInput(false);
    setCustomMessage("");
  };

  const handleCustomMessage = () => {
    setShowCustomInput(true);
    setSelectedMessage(null);
  };

  const toggleFormVisibility = () => {
    setShowForm(!showForm);
    setShowReminderList(false);
    
    // Reset form fields when hiding form
    if (showForm) {
      setSelectedTime("");
      setSelectedMessage(null);
      setCustomMessage("");
      setShowCustomInput(false);
    }
  };

  const toggleReminderList = () => {
    setShowReminderList(!showReminderList);
    setShowForm(false);
  };

  const deleteReminder = (id: number) => {
    const updatedReminders = storedReminders.filter(reminder => reminder.id !== id);
    setStoredReminders(updatedReminders);
    localStorage.setItem('reminders', JSON.stringify(updatedReminders));
  };

  const formatDisplayTime = (timeString: string) => {
    if (!timeString) return "No time selected";
    
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    
    return `${displayHour}:${minutes} ${period}`;
  };

  const stopAlarm = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setActiveAlarm(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Active Alarm Overlay */}
      {activeAlarm && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 text-center">
            <div className="text-4xl mb-4">⏰</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Reminder!</h2>
            <p className="text-lg text-gray-600 mb-1">{formatDisplayTime(activeAlarm.time)}</p>
            <p className="text-xl text-gray-800 font-semibold mb-6">{activeAlarm.message}</p>
            <button 
              onClick={stopAlarm}
              className="bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-8 rounded-full shadow-md transition-all duration-300"
            >
              Stop Alarm
            </button>
          </div>
        </div>
      )}
      
      <div className="relative bg-white rounded-2xl shadow-2xl p-8 flex flex-col items-center transform transition-all duration-300 hover:scale-105 hover:shadow-3xl max-w-2xl w-full">
        {/* Decorative elements */}
        <div className="absolute -top-4 -left-4 w-8 h-8 bg-blue-400 rounded-full opacity-70"></div>
        <div className="absolute -bottom-4 -right-4 w-10 h-10 bg-purple-400 rounded-full opacity-70"></div>
        <div className="absolute -top-4 -right-4 w-6 h-6 bg-yellow-400 rounded-full opacity-70"></div>
        <div className="absolute -bottom-4 -left-4 w-7 h-7 bg-pink-400 rounded-full opacity-70"></div>
        
        {/* Success animation overlay */}
        {showSuccess && (
          <div className="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center z-10 rounded-2xl">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              <p className="text-xl font-semibold text-gray-800">Reminder Set!</p>
              <p className="text-gray-600">Redirecting...</p>
            </div>
          </div>
        )}
        
        {/* Clock container - hidden when form or list is shown */}
        {!showForm && !showReminderList && (
          <>
            <div className="mb-6 p-4 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full shadow-inner relative">
              <img 
                src={Clock} 
                alt="Clock illustration" 
                className="w-48 h-48 object-contain filter drop-shadow-lg"
              />
              
              {/* Clock hands container */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48">
                {/* Hour hand */}
                <div 
                  className="absolute top-1/2 left-1/2 w-1 h-16 bg-gray-700 rounded-full origin-top"
                  style={{ 
                    transform: `translate(-50%, -100%) rotate(${hoursRotation}deg)`,
                    transformOrigin: 'center bottom'
                  }}
                ></div>
                
                {/* Minute hand */}
                <div 
                  className="absolute top-1/2 left-1/2 w-1 h-16 bg-gray-800 rounded-full origin-top"
                  style={{ 
                    transform: `translate(-50%, -100%) rotate(${minutesRotation}deg)`,
                    transformOrigin: 'center bottom'
                  }}
                ></div>
                
                {/* Second hand */}
                <div 
                  className="absolute top-1/2 left-1/2 w-0.5 h-18 bg-red-500 rounded-full origin-top"
                  style={{ 
                    transform: `translate(-50%, -100%) rotate(${secondsRotation}deg)`,
                    transformOrigin: 'center bottom'
                  }}
                ></div>
                
                {/* Center pin */}
                <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-red-600 rounded-full -translate-x-1/2 -translate-y-1/2 z-10"></div>
              </div>
            </div>

            {/* Digital Time Display Box */}
            <div className="mb-6 w-full max-w-xs bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl shadow-md p-6 border border-gray-200">
              <div className="text-center">
                {/* Digital Time */}
                <div className="text-4xl font-mono font-bold text-gray-800 mb-2">
                  {formatTime(time)}
                </div>
                
                {/* Date */}
                <div className="text-lg text-gray-600 font-medium">
                  {formatDate(time)}
                </div>
                
                {/* Seconds indicator */}
                <div className="mt-4 w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-purple-600 h-2.5 rounded-full transition-all duration-1000"
                    style={{ width: `${(time.getSeconds() / 60) * 100}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Seconds: {time.getSeconds().toString().padStart(2, '0')}
                </div>
              </div>
            </div>
          </>
        )}
        
        {/* Content text */}
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Time Reminder</h2>
        <p className="text-gray-600 text-center max-w-md mb-6">
          Set your reminders and never miss an important event again.
        </p>
        
        {/* Form section - shown only when showForm is true */}
        {showForm && (
          <div className="form-section w-full">
            {/* Time selection */}
            <div className="w-full mb-6">
              <label htmlFor="reminder-time" className="block text-sm font-medium text-gray-700 mb-2">
                Select Reminder Time
              </label>
              <input
                type="time"
                id="reminder-time"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            {/* Message selection */}
            <div className="w-full mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select or Create a Reminder Message
              </label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 max-h-60 overflow-y-auto p-2">
                {dummyMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-all ${
                      selectedMessage?.id === message.id
                        ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-100'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                    onClick={() => handleMessageSelect(message)}
                  >
                    <p className="text-sm text-gray-800">{message.text}</p>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                      {message.category}
                    </span>
                  </div>
                ))}
              </div>
              
              <button
                type="button"
                onClick={handleCustomMessage}
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
              >
                + Create custom message
              </button>
              
              {showCustomInput && (
                <div className="mt-3">
                  <textarea
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    placeholder="Enter your custom reminder message..."
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                  />
                </div>
              )}
            </div>
            
            {/* Decorative line */}
            <div className="w-24 h-1 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full my-4"></div>
            
            {/* CTA button */}
            <button 
              onClick={handleSetReminder}
              className="bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-3 px-8 rounded-full shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 w-full"
            >
              Set Reminder
            </button>
            
            {/* Back button to show clock again */}
            <button 
              onClick={toggleFormVisibility}
              className="mt-4 text-gray-600 hover:text-gray-800 text-sm flex items-center justify-center w-full"
            >
              ← Back to clock
            </button>
          </div>
        )}
        
        {/* Reminder List section - shown only when showReminderList is true */}
        {showReminderList && (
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
                      onClick={() => deleteReminder(reminder.id)}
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
              onClick={toggleReminderList}
              className="mt-6 text-gray-600 hover:text-gray-800 text-sm flex items-center justify-center w-full"
            >
              ← Back to clock
            </button>
          </div>
        )}
        
        {/* Initial CTA buttons - shown only when form and list are hidden */}
        {!showForm && !showReminderList && (
          <>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full my-4"></div>
            <button 
              onClick={toggleFormVisibility}
              className="bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-3 px-8 rounded-full shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 w-full mb-3"
            >
              Set Reminder
            </button>
            
            {/* View reminders button */}
            {storedReminders.length > 0 && (
              <button 
                onClick={toggleReminderList}
                className="bg-gray-100 text-gray-700 font-semibold py-3 px-8 rounded-full shadow-md hover:shadow-lg transition-all duration-300 w-full"
              >
                View My Reminders ({storedReminders.length})
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Reminder;