/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState } from 'react';
import './App.css';
import closeBtn from './assets/close.png';
import minimizeBtn from './assets/minimize.png';

import morningAffirmations from './affirmations/morning';
import afternoonReminders from './affirmations/afternoon';
import eveningMessages from './affirmations/evening';
import midnightThoughts from './affirmations/midnight';

function App() {
  const [time, setTime] = useState(new Date());
  const [affirmation, setAffirmation] = useState("");

  const getPeriod = (date: Date) => {
    const hour = date.getHours();
    if (hour >= 6 && hour < 12) return { name: 'morning affirmation', list: morningAffirmations, class: 'background-morning', label: 'morning affirmation' };
    if (hour >= 12 && hour < 18) return { name: 'afternoon reminder', list: afternoonReminders, class: 'background-afternoon', label: 'afternoon reminders' };
    if (hour >= 18 && hour < 24) return { name: 'evening message', list: eveningMessages, class: 'background-evening', label: 'evening message' };
    return { name: 'midnight thought', list: midnightThoughts, class: 'background-midnight', label: 'midnight thoughts' };
  };

  const currentPeriod = getPeriod(time);

  useEffect(() => {
  if (affirmation && window.electronAPI?.sendNotification) {
    window.electronAPI.sendNotification({
      title: `New ${currentPeriod.label}`,
      body: affirmation
    });
  }
}, [affirmation]);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);

    const month = time.getMonth() + 1;
    const day = time.getDate();
    const dateKey = `${month}-${day}`;

    const savedQuote = localStorage.getItem('savedAffirmation');
    const savedPeriodName = localStorage.getItem('savedPeriod');
    const savedDate = localStorage.getItem('savedDate');

    if (savedQuote && savedPeriodName === currentPeriod.name && savedDate === dateKey) {
      setAffirmation(savedQuote);
    }
    else {
      const randomIdx = Math.floor(Math.random() * currentPeriod.list.length);
      const newAffirmation = currentPeriod.list[randomIdx];

      setAffirmation(newAffirmation);
      localStorage.setItem('savedAffirmation', newAffirmation);
      localStorage.setItem('savedPeriod', currentPeriod.name);
      localStorage.setItem('savedDate', dateKey);
    }

    return () => clearInterval(timer);
  }, [currentPeriod.name, time.getDate()]);

  const totalSecondsInDay = 86400;
  const secondsPassed = (time.getHours() * 3600) + (time.getMinutes() * 60) + time.getSeconds();
  const progressPercent = (secondsPassed / totalSecondsInDay) * 100;


  const timeString = time.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
  const dateString = time.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });

  const handleClose = () => {
    if (window.electronAPI?.closeApp) {
      window.electronAPI.closeApp();
    } else {
      console.warn("Electron API not available");
    }
  }

  const handleMinimize = () => {
    if (window.electronAPI?.minimizeApp) {
      window.electronAPI.minimizeApp();
    } else {
      console.warn("Minimize is not supported in browser");
    }
  }

  return (
    <div className={`home-container ${currentPeriod.class}`}>
      <div style={{ display: 'flex' }}>
        <p className="title-text">{currentPeriod.name.charAt(0).toUpperCase() + currentPeriod.name.slice(1)} from Iano</p>
        <button className='minimize-button'>
          <img src={minimizeBtn} alt='Minimize' onClick={handleMinimize}/>
        </button>
        <button className='close-button'>
          <img src={closeBtn} alt='Close' onClick={handleClose} />
        </button>
      </div>

      <div className="home-content">
        <div className="affirmation-container">
          <p className="affirmation-text">
            {affirmation}
          </p>
        </div>

        <div className="paint-footer">

          <div className="status-box time-progress-well">
            <div className="progress-fill" style={{ width: `${progressPercent}%` }}></div>
            <span className="status-text">{timeString}</span>
          </div>

          <div className="status-box date-well">
            <span className="status-text">{dateString}</span>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;