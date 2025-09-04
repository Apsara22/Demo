import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Reminder from './Reminder';
import Message from './Message';


const App = () => {
  return (
    <Router>
      <div className="app">
        <div className="background">
          <div className="dot dot-1"></div>
          <div className="dot dot-2"></div>
          <div className="dot dot-3"></div>
          <div className="dot dot-4"></div>
          <div className="dot dot-5"></div>
          <div className="dot dot-6"></div>
          <div className="dot dot-7"></div>
          
          <Routes>
            <Route path="/" element={<Reminder />} />
            <Route path="/message" element={<Message />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
};

export default App;