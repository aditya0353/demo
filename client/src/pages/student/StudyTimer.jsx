import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Pause, Plus, X, ArrowLeft, Clock } from 'lucide-react';

const StudyTimer = () => {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([
    { id: 1, name: 'Maths', time: 0, isRunning: false },
    { id: 2, name: 'Physics', time: 0, isRunning: false },
    { id: 3, name: 'Chemistry', time: 0, isRunning: false },
    { id: 4, name: 'English', time: 0, isRunning: false },
    { id: 5, name: 'Biology', time: 0, isRunning: false },
  ]);

  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');

  // Update timers
  useEffect(() => {
    const interval = setInterval(() => {
      setSubjects(prevSubjects =>
        prevSubjects.map(subject =>
          subject.isRunning
            ? { ...subject, time: subject.time + 1 }
            : subject
        )
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const toggleTimer = (id) => {
    setSubjects(prevSubjects =>
      prevSubjects.map(subject =>
        subject.id === id
          ? { ...subject, isRunning: !subject.isRunning }
          : subject
      )
    );
  };

  const addSubject = () => {
    if (newSubjectName.trim()) {
      const newSubject = {
        id: Date.now(),
        name: newSubjectName,
        time: 0,
        isRunning: false
      };
      setSubjects([...subjects, newSubject]);
      setNewSubjectName('');
      setShowAddSubject(false);
    }
  };

  const deleteSubject = (id) => {
    setSubjects(subjects.filter(s => s.id !== id));
  };

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const totalTime = subjects.reduce((acc, subject) => acc + subject.time, 0);
  const currentDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric',
    year: 'numeric'
  });

  const activeSubjects = subjects.filter(s => s.isRunning).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-900 text-white">
      {/* Subtle Grid Pattern Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
      
      <div className="relative">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-5 border-b border-orange-500/10 bg-black/40 backdrop-blur-xl">
          <button 
            onClick={() => navigate('/dashboard')} 
            className="flex items-center gap-2 px-4 py-2 hover:bg-orange-500/10 rounded-xl transition-all group"
          >
            <ArrowLeft className="w-5 h-5 text-orange-400 group-hover:text-orange-300 transition-colors" />
            <span className="text-orange-400 font-medium group-hover:text-orange-300 transition-colors">Back</span>
          </button>
          
          <div className="text-center">
            <div className="flex items-center gap-2 text-orange-400/80">
              <Clock className="w-4 h-4" />
              <p className="text-sm font-medium tracking-wide">{currentDate}</p>
            </div>
          </div>
          
          <div className="w-24"></div>
        </header>

        {/* Total Timer Display - Hero Section */}
        <div className="text-center py-16 px-4">
          <div className="inline-block">
            <div className="mb-6">
              <span className="text-orange-400/60 text-sm font-semibold tracking-[0.2em] uppercase">Total Study Time</span>
            </div>
            
            {/* Main Timer */}
            <div className="relative">
              <div className="absolute inset-0 bg-orange-500/20 blur-3xl rounded-full"></div>
              <div className="relative font-mono text-[7rem] md:text-[9rem] font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-orange-300 via-orange-400 to-orange-600 drop-shadow-2xl leading-none">
                {formatTime(totalTime)}
              </div>
            </div>
            
            {/* Active Sessions Counter */}
            {activeSubjects > 0 && (
              <div className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-orange-500/10 border border-orange-500/20 rounded-full">
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                <span className="text-orange-300 text-sm font-medium">
                  {activeSubjects} {activeSubjects === 1 ? 'subject' : 'subjects'} in progress
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Subject Timers Container */}
        <div className="max-w-4xl mx-auto px-6 pb-24">
          {/* Section Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">Your Subjects</h2>
            <p className="text-gray-400 text-sm">Track your study time for each subject</p>
          </div>

          {/* Subject List */}
          <div className="space-y-3">
            {subjects.map((subject) => (
              <SubjectTimer
                key={subject.id}
                subject={subject}
                onToggle={() => toggleTimer(subject.id)}
                onDelete={() => deleteSubject(subject.id)}
              />
            ))}

            {/* Add Subject Button/Input */}
            {!showAddSubject ? (
              <button
                onClick={() => setShowAddSubject(true)}
                className="w-full py-6 border-2 border-dashed border-orange-500/20 rounded-2xl text-orange-400/60 hover:border-orange-500/40 hover:text-orange-400 hover:bg-orange-500/5 transition-all flex items-center justify-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center group-hover:bg-orange-500/20 transition-colors">
                  <Plus className="w-5 h-5" />
                </div>
                <span className="font-semibold text-lg">Add New Subject</span>
              </button>
            ) : (
              <div className="flex items-center gap-4 p-5 bg-gradient-to-r from-orange-500/10 to-orange-600/10 rounded-2xl border-2 border-orange-500/30 shadow-lg shadow-orange-500/5">
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-orange-500/30">
                  <Play className="w-7 h-7 ml-0.5 text-white" />
                </div>
                <input
                  type="text"
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addSubject()}
                  placeholder="Enter subject name..."
                  className="flex-1 bg-transparent outline-none text-white text-lg placeholder-orange-300/40 font-medium"
                  autoFocus
                />
                <button 
                  onClick={addSubject} 
                  className="text-orange-400 font-bold px-6 py-3 hover:bg-orange-500/20 rounded-xl transition-all"
                >
                  Add
                </button>
                <button 
                  onClick={() => {
                    setShowAddSubject(false);
                    setNewSubjectName('');
                  }} 
                  className="text-gray-400 px-4 py-3 hover:bg-white/5 rounded-xl transition-all"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Subject Timer Component
const SubjectTimer = ({ subject, onToggle, onDelete }) => {
  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className={`relative flex items-center justify-between py-5 px-6 rounded-2xl transition-all group ${
      subject.isRunning 
        ? 'bg-gradient-to-r from-orange-500/15 to-orange-600/10 border-2 border-orange-500/30 shadow-lg shadow-orange-500/10' 
        : 'bg-white/5 border-2 border-white/5 hover:border-orange-500/20 hover:bg-white/10'
    }`}>
      <div className="flex items-center gap-5 flex-1">
        <button
          onClick={onToggle}
          className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all transform hover:scale-105 active:scale-95 shadow-lg ${
            subject.isRunning 
              ? 'bg-gradient-to-br from-orange-500 to-orange-600 shadow-orange-500/40 animate-pulse' 
              : 'bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-orange-500/30'
          }`}
        >
          {subject.isRunning ? (
            <Pause className="w-7 h-7 text-white" />
          ) : (
            <Play className="w-7 h-7 text-white ml-0.5" />
          )}
        </button>
        <div>
          <span className="text-white font-semibold text-xl">{subject.name}</span>
          {subject.isRunning && (
            <div className="flex items-center gap-2 mt-1">
              <div className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-pulse"></div>
              <span className="text-orange-400 text-xs font-medium">In progress</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-6">
        <span className={`font-mono text-3xl font-bold tabular-nums transition-colors ${
          subject.isRunning ? 'text-orange-400' : 'text-white'
        }`}>
          {formatTime(subject.time)}
        </span>
        <button
          onClick={onDelete}
          className="text-gray-500 hover:text-red-400 hover:bg-red-400/10 p-3 rounded-xl transition-all opacity-0 group-hover:opacity-100"
          title="Delete subject"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default StudyTimer;