import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Calendar, DollarSign, LogOut, TrendingUp, UserPlus, Bell, Armchair, Camera, CheckCircle, XCircle, Eye, AlertCircle, X, Send, UserCheck, Clock, Grid3x3, User, Filter } from 'lucide-react';
import RegisterStudentModal from './RegisterStudentModal';

// ManageSeatsModal Component
const ManageSeatsModal = ({ onClose, onRegisterNew }) => {
  const TOTAL_SEATS = 70;
  const TIME_SLOTS = ['6AM-12PM', '12PM-6PM', '6PM-12AM'];
  
  const [seats, setSeats] = useState([]);
  const [students, setStudents] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/students/all', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setStudents(data.students);
        generateSeats(data.students);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateSeats = (studentsList) => {
    const seatArray = [];
    for (let i = 1; i <= TOTAL_SEATS; i++) {
      const studentsOnSeat = studentsList.filter(s => s.seatNumber === i);
      const occupiedSlots = studentsOnSeat.map(s => s.timeSlot);
      const availableSlots = TIME_SLOTS.filter(slot => !occupiedSlots.includes(slot));
      
      seatArray.push({
        number: i,
        students: studentsOnSeat,
        occupiedSlots: occupiedSlots,
        availableSlots: availableSlots,
        fullyOccupied: availableSlots.length === 0
      });
    }
    setSeats(seatArray);
  };

  const filteredSeats = seats.filter(seat => {
    if (filter === 'available') return seat.students.length === 0;
    if (filter === 'occupied') return seat.students.length > 0;
    return true;
  });

  const handleRegisterForSeat = (seatNumber) => {
    if (onRegisterNew) {
      onRegisterNew(seatNumber, null);
      onClose();
    }
  };

  const stats = {
    total: seats.length,
    available: seats.filter(s => s.students.length === 0).length,
    occupied: seats.filter(s => s.students.length > 0).length,
    fullyOccupied: seats.filter(s => s.fullyOccupied).length
  };

  const getStatusColor = (daysRemaining) => {
    if (daysRemaining > 5) return 'text-green-600';
    if (daysRemaining > 0) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-8">
          <div className="animate-spin w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading seats...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[98vw] max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white bg-opacity-20 p-2 rounded-lg">
              <Grid3x3 size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Seat Management Dashboard</h2>
              <p className="text-sm text-purple-100">View and manage all {TOTAL_SEATS} seats with complete details</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition-colors"
          >
            <X size={22} />
          </button>
        </div>

        {/* Stats Bar */}
        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-white rounded-xl px-4 py-3 shadow-sm">
              <div className="text-xs font-medium text-gray-600 mb-1">Total Seats</div>
              <div className="text-2xl font-bold text-gray-800">{stats.total}</div>
            </div>
            <div className="bg-white rounded-xl px-4 py-3 shadow-sm">
              <div className="text-xs font-medium text-blue-700 mb-1">Available</div>
              <div className="text-2xl font-bold text-blue-600">{stats.available}</div>
            </div>
            <div className="bg-white rounded-xl px-4 py-3 shadow-sm">
              <div className="text-xs font-medium text-blue-700 mb-1">Occupied</div>
              <div className="text-2xl font-bold text-blue-600">{stats.occupied}</div>
            </div>
            <div className="bg-white rounded-xl px-4 py-3 shadow-sm">
              <div className="text-xs font-medium text-red-700 mb-1">Fully Booked</div>
              <div className="text-2xl font-bold text-red-600">{stats.fullyOccupied}</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-3">
          <Filter size={18} className="text-purple-600" />
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              filter === 'all' 
                ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All ({stats.total})
          </button>
          <button
            onClick={() => setFilter('available')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              filter === 'available' 
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Available ({stats.available})
          </button>
          <button
            onClick={() => setFilter('occupied')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              filter === 'occupied' 
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Occupied ({stats.occupied})
          </button>
        </div>

        {/* Seats Grid with Full Details */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredSeats.map(seat => (
              <div
                key={seat.number}
                className="bg-white border-2 border-gray-200 rounded-xl overflow-hidden hover:border-purple-400 transition-all hover:shadow-xl"
              >
                {/* Seat Header */}
                <div className={`px-4 py-3 flex items-center justify-between ${
                  seat.fullyOccupied 
                    ? 'bg-gradient-to-r from-red-500 to-red-600 text-white' 
                    : seat.students.length > 0
                      ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white'
                      : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                }`}>
                  <div className="flex items-center gap-2">
                    <Armchair size={18} />
                    <span className="font-bold text-lg">Seat {seat.number}</span>
                  </div>
                  {seat.students.length > 0 && (
                    <span className="text-xs font-semibold bg-white bg-opacity-30 px-2 py-1 rounded">
                      {seat.occupiedSlots.length}/3
                    </span>
                  )}
                </div>

                {/* If seat is completely empty, show single Register button */}
                {seat.students.length === 0 ? (
                  <div className="p-6">
                    <div className="text-center mb-4">
                      {/* SVG Chair Icon */}
                      <div className="w-20 h-20 mx-auto mb-3">
                        <svg viewBox="0 0 100 100" className="w-full h-full text-blue-500">
                          <rect x="20" y="60" width="60" height="8" fill="currentColor" rx="2"/>
                          <rect x="25" y="68" width="8" height="25" fill="currentColor" rx="2"/>
                          <rect x="67" y="68" width="8" height="25" fill="currentColor" rx="2"/>
                          <rect x="15" y="30" width="70" height="35" fill="currentColor" rx="3"/>
                          <rect x="15" y="15" width="8" height="50" fill="currentColor" rx="2"/>
                          <rect x="77" y="15" width="8" height="50" fill="currentColor" rx="2"/>
                          <rect x="15" y="15" width="70" height="10" fill="currentColor" rx="2"/>
                        </svg>
                      </div>
                      <p className="text-gray-700 font-medium mb-1">Seat Available</p>
                      <p className="text-sm text-gray-500">All time slots are free</p>
                    </div>
                    <button
                      onClick={() => handleRegisterForSeat(seat.number)}
                      className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-md"
                    >
                      <UserPlus size={18} />
                      Register Student
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Show occupied slots with student names and register buttons for free slots */}
                    <div className="p-3 space-y-2">
                      {TIME_SLOTS.map(slot => {
                        const student = seat.students.find(s => s.timeSlot === slot);
                        
                        if (student) {
                          // Show student details for occupied slot
                          return (
                            <div
                              key={slot}
                              className="border-2 border-orange-200 bg-orange-50 rounded-lg overflow-hidden"
                            >
                              <div className="px-3 py-1.5 bg-orange-100 flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                  <Clock size={12} className="text-orange-700" />
                                  <span className="text-xs font-semibold text-gray-800">{slot}</span>
                                </div>
                                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-orange-600 text-white">
                                  Occupied
                                </span>
                              </div>
                              
                              <div className="px-3 py-2">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <User size={12} className="text-gray-600" />
                                    <span className="text-xs font-semibold text-gray-900 truncate">
                                      {student.name}
                                    </span>
                                  </div>
                                  <div className="text-xs text-gray-600 space-y-0.5 pl-5">
                                    <div className="truncate">📱 {student.phone}</div>
                                    <div className="flex items-center justify-between">
                                      <span>📋 {student.plan}</span>
                                      <span className={`font-bold ${getStatusColor(student.subscription?.daysRemaining || 0)}`}>
                                        {student.subscription?.daysRemaining || 0}d
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        } else {
                          // Show register button for free slot
                          return (
                            <div
                              key={slot}
                              className="border-2 border-blue-300 bg-blue-50 rounded-lg overflow-hidden"
                            >
                              <div className="px-3 py-1.5 bg-blue-100 flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                  <Clock size={12} className="text-blue-700" />
                                  <span className="text-xs font-semibold text-gray-800">{slot}</span>
                                </div>
                                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-600 text-white">
                                  Free
                                </span>
                              </div>
                              
                              <div className="px-3 py-2">
                                <button
                                  onClick={() => handleRegisterForSeat(seat.number)}
                                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-xs font-medium py-1.5 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-md"
                                >
                                  <UserPlus size={14} />
                                  Register Student
                                </button>
                              </div>
                            </div>
                          );
                        }
                      })}
                    </div>

                    {/* Seat Summary - Only show if partially occupied */}
                    {!seat.fullyOccupied && (
                      <div className="px-3 pb-3">
                        <div className="text-xs text-center py-1.5 rounded-lg font-medium bg-orange-100 text-orange-700">
                          {seat.availableSlots.length} Slot{seat.availableSlots.length > 1 ? 's' : ''} Available
                        </div>
                      </div>
                    )}
                    
                    {/* Full message if all occupied */}
                    {seat.fullyOccupied && (
                      <div className="px-3 pb-3">
                        <div className="text-xs text-center py-1.5 rounded-lg font-medium bg-red-100 text-red-700">
                          All Slots Occupied
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// SendNoticeModal Component (Keep existing code)
const SendNoticeModal = ({ onClose }) => {
  const [noticeText, setNoticeText] = useState('');
  const [sendType, setSendType] = useState('all');
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (sendType === 'specific') {
      fetchStudents();
    }
  }, [sendType]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/students/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (data.success) {
        setStudents(data.students);
      } else {
        setMessage({ type: 'error', text: 'Failed to load students' });
      }
    } catch (error) {
      console.error('Fetch students error:', error);
      setMessage({ type: 'error', text: 'Failed to load students' });
    } finally {
      setLoading(false);
    }
  };

  const handleStudentToggle = (studentId) => {
    setSelectedStudents(prev => {
      if (prev.includes(studentId)) {
        return prev.filter(id => id !== studentId);
      } else {
        return [...prev, studentId];
      }
    });
  };

  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.phone.includes(searchQuery)
  );

  const handleSelectAll = () => {
    const filteredStudentIds = filteredStudents.map(s => s._id);
    if (selectedStudents.length === filteredStudentIds.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(filteredStudentIds);
    }
  };

  const handleSendNotice = async () => {
    if (!noticeText.trim()) {
      setMessage({ type: 'error', text: 'Please enter a notice message' });
      return;
    }

    if (sendType === 'specific' && selectedStudents.length === 0) {
      setMessage({ type: 'error', text: 'Please select at least one student' });
      return;
    }

    setSending(true);
    setMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/notices/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          notice: noticeText,
          sendType: sendType,
          recipients: sendType === 'specific' ? selectedStudents : []
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage({ 
          type: 'success', 
          text: `✅ Notice sent to ${sendType === 'all' ? 'all students' : `${selectedStudents.length} student(s)`}!` 
        });
        
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to send notice' });
      }
    } catch (error) {
      console.error('Send notice error:', error);
      setMessage({ type: 'error', text: 'Failed to send notice' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <Send className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Send Notice</h2>
              <p className="text-orange-100 text-sm">Notify students about important updates</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 p-2 rounded-lg transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notice Message *
            </label>
            <textarea
              value={noticeText}
              onChange={(e) => setNoticeText(e.target.value)}
              placeholder="Type your notice here... (e.g., Library will be closed on Sunday for maintenance)"
              rows="5"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
              maxLength={500}
            />
            <p className="text-xs text-gray-500 mt-1">
              {noticeText.length} / 500 characters
            </p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Send To *
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  setSendType('all');
                  setSelectedStudents([]);
                }}
                className={`p-4 rounded-xl border-2 transition-all ${
                  sendType === 'all'
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 hover:border-orange-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    sendType === 'all' ? 'bg-orange-500' : 'bg-gray-200'
                  }`}>
                    <Users className={`w-6 h-6 ${
                      sendType === 'all' ? 'text-white' : 'text-gray-600'
                    }`} />
                  </div>
                  <div className="text-left">
                    <p className={`font-semibold ${
                      sendType === 'all' ? 'text-orange-700' : 'text-gray-700'
                    }`}>
                      All Students
                    </p>
                    <p className="text-xs text-gray-500">Send to everyone</p>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSendType('specific')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  sendType === 'specific'
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 hover:border-orange-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    sendType === 'specific' ? 'bg-orange-500' : 'bg-gray-200'
                  }`}>
                    <UserCheck className={`w-6 h-6 ${
                      sendType === 'specific' ? 'text-white' : 'text-gray-600'
                    }`} />
                  </div>
                  <div className="text-left">
                    <p className={`font-semibold ${
                      sendType === 'specific' ? 'text-orange-700' : 'text-gray-700'
                    }`}>
                      Specific Students
                    </p>
                    <p className="text-xs text-gray-500">Choose recipients</p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {sendType === 'specific' && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-medium text-gray-700">
                  Select Students ({selectedStudents.length} selected)
                </label>
                {students.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="text-sm text-orange-600 hover:text-orange-700 font-medium"
                  >
                    {selectedStudents.length === filteredStudents.length ? 'Deselect All' : 'Select All'}
                  </button>
                )}
              </div>

              <div className="mb-3">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name or phone..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div className="border border-gray-200 rounded-lg max-h-64 overflow-y-auto">
                {loading ? (
                  <div className="p-8 text-center">
                    <div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                    <p className="text-gray-600 text-sm">Loading students...</p>
                  </div>
                ) : filteredStudents.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                    <p>No students found</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {filteredStudents.map((student) => (
                      <label
                        key={student._id}
                        className="flex items-center gap-3 p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={selectedStudents.includes(student._id)}
                          onChange={() => handleStudentToggle(student._id)}
                          className="w-5 h-5 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{student.name}</p>
                          <p className="text-sm text-gray-600">
                            {student.phone} • Seat #{student.seatNumber || 'N/A'}
                          </p>
                        </div>
                        {student.plan && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                            {student.plan}
                          </span>
                        )}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {message.text && (
            <div className={`mb-4 p-4 rounded-lg flex items-center gap-3 ${
              message.type === 'success' 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {message.type === 'success' ? (
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
              )}
              <span className="text-sm font-medium">{message.text}</span>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={sending}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSendNotice}
              disabled={sending || !noticeText.trim()}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {sending ? (
                <>
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Send Notice
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [user, setUser] = useState(null);
  const [showScreenshotModal, setShowScreenshotModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [seatNumber, setSeatNumber] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showSeatsModal, setShowSeatsModal] = useState(false);
  const [prefilledSeat, setPrefilledSeat] = useState(null);
  const [prefilledTimeSlot, setPrefilledTimeSlot] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{"name": "Aditya"}');
    setUser(userData);
    fetchPendingPayments();
  }, []);

  const fetchPendingPayments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/payments/pending', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (data.success) {
        setPendingPayments(data.payments);
      }
    } catch (error) {
      console.error('Fetch payments error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleViewScreenshot = (payment) => {
    setSelectedPayment(payment);
    setShowScreenshotModal(true);
    setSeatNumber('');
    setRejectionReason('');
  };

  const handleRegisterNewFromSeat = (seatNum, timeSlot) => {
    setPrefilledSeat(seatNum);
    setPrefilledTimeSlot(timeSlot);
    setShowRegisterModal(true);
  };

  const handleApprovePayment = async () => {
    if (!seatNumber || seatNumber < 1 || seatNumber > 70) {
      alert('Please enter a valid seat number (1-70)');
      return;
    }

    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:5000/api/payments/verify/${selectedPayment._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ 
            seatNumber: parseInt(seatNumber),
            transactionNote: 'Approved by admin'
          })
        }
      );

      const data = await response.json();
      if (data.success) {
        alert(`✅ Payment approved! Seat ${seatNumber} assigned to ${selectedPayment.studentName}`);
        setShowScreenshotModal(false);
        fetchPendingPayments();
      } else {
        alert('Error: ' + data.message);
      }
    } catch (error) {
      console.error('Approve error:', error);
      alert('Failed to approve payment');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectPayment = async () => {
    if (!rejectionReason.trim()) {
      alert('Please enter a rejection reason');
      return;
    }

    if (!confirm('Are you sure you want to reject this payment?')) {
      return;
    }

    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:5000/api/payments/reject/${selectedPayment._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ reason: rejectionReason })
        }
      );

      const data = await response.json();
      if (data.success) {
        alert('❌ Payment rejected. Student has been notified.');
        setShowScreenshotModal(false);
        fetchPendingPayments();
      } else {
        alert('Error: ' + data.message);
      }
    } catch (error) {
      console.error('Reject error:', error);
      alert('Failed to reject payment');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Keep existing */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <img 
                src="/Logo.jpeg" 
                alt="Genius Library" 
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Genius Library</h1>
                <p className="text-sm text-gray-600">Study Zone - Which makes you Genius</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 text-white mb-8">
          <h2 className="text-3xl font-bold mb-2">{user?.name}'s Dashboard 🎯</h2>
          <p className="text-purple-100">Manage library seats and student registrations</p>
        </div>

        {/* Payment Verification Alert */}
        {pendingPayments.length > 0 && (
          <div className="bg-orange-50 border-l-4 border-orange-500 rounded-lg p-6 mb-8">
            <div className="flex items-center gap-4">
              <div className="bg-orange-100 p-3 rounded-lg">
                <AlertCircle className="w-6 h-6 text-orange-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-orange-900 mb-1">
                  {pendingPayments.length} Payment{pendingPayments.length > 1 ? 's' : ''} Awaiting Verification
                </h4>
                <p className="text-orange-700 text-sm">
                  Students have submitted payment screenshots. Review and approve them below.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            icon={<Users className="w-8 h-8" />}
            title="Active Students"
            value="89"
            change="+5 today"
            color="blue"
            trend="up"
          />
          <StatCard
            icon={<Armchair className="w-8 h-8" />}
            title="Occupied Seats"
            value="52/70"
            change="74% occupancy"
            color="purple"
            trend="neutral"
          />
          <StatCard
            icon={<DollarSign className="w-8 h-8" />}
            title="Monthly Revenue"
            value="₹1.2L"
            change="+12% this month"
            color="orange"
            trend="up"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <ActionCard
            title="Register Student"
            description="Add new student & assign seat"
            icon={<UserPlus className="w-10 h-10" />}
            color="blue"
            onClick={() => setShowRegisterModal(true)}
          />
          <ActionCard
            title="Manage Seats"
            description="View and allocate seats"
            icon={<Armchair className="w-10 h-10" />}
            color="purple"
            onClick={() => setShowSeatsModal(true)}
          />
          <ActionCard
            title="Send Notice"
            description="Notify all students"
            icon={<Bell className="w-10 h-10" />}
            color="orange"
            onClick={() => setShowNoticeModal(true)}
          />
        </div>

        {/* Payment Verification Section */}
        {loading ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center mb-6">
            <div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Loading pending payments...</p>
          </div>
        ) : pendingPayments.length > 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-orange-100 p-2 rounded-lg">
                  <Camera className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Payment Verification</h3>
                  <p className="text-sm text-gray-600">{pendingPayments.length} pending approvals</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {pendingPayments.map((payment) => (
                <div key={payment._id} className="border border-gray-200 rounded-lg p-4 hover:border-orange-300 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                        <Camera className="w-6 h-6 text-orange-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-900 font-semibold">{payment.studentName}</p>
                        <p className="text-sm text-gray-600">{payment.studentPhone}</p>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-sm text-gray-500">Amount: <span className="font-semibold text-gray-900">₹{payment.amount}</span></span>
                          <span className="text-sm text-gray-500">Plan: <span className="font-semibold text-gray-900">{payment.plan.toUpperCase()}</span></span>
                          <span className="text-sm text-gray-500">{new Date(payment.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewScreenshot(payment)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center mb-6">
            <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No pending payment verifications</p>
          </div>
        )}

        {/* Management Sections - Keep existing */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Recent Registrations</h3>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                View All →
              </button>
            </div>
            <div className="space-y-3">
              <StudentItem 
                name="Rahul Kumar" 
                plan="12 hrs/day" 
                seat="15"
                status="Active" 
              />
              <StudentItem 
                name="Priya Singh" 
                plan="6 hrs/day" 
                seat="08"
                status="Active" 
              />
              <StudentItem 
                name="Amit Sharma" 
                plan="24 hrs/day" 
                seat="42"
                status="Active" 
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Seat Overview</h3>
              <button 
                onClick={() => setShowSeatsModal(true)}
                className="text-purple-600 hover:text-purple-700 text-sm font-medium"
              >
                View Seat Map →
              </button>
            </div>
            
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700 font-medium">Total Seats</span>
                <span className="text-gray-600 text-sm">52/70 Occupied</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-purple-600 to-pink-600 h-3 rounded-full transition-all"
                  style={{ width: '74%' }}
                />
              </div>
              <p className="text-sm text-gray-500 mt-2">18 seats available</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-green-700">52</p>
                <p className="text-sm text-green-600">Occupied</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-blue-700">18</p>
                <p className="text-sm text-blue-600">Available</p>
              </div>
            </div>
          </div>
        </div>

        {/* Plans Overview */}
        <div className="mt-6 bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Student Plans Distribution</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <PlanCard
              duration="6 Hours/Day"
              students={32}
              price="₹200/month"
              color="blue"
            />
            <PlanCard
              duration="12 Hours/Day"
              students={41}
              price="₹350/month"
              color="purple"
            />
            <PlanCard
              duration="24 Hours/Day"
              students={16}
              price="₹500/month"
              color="orange"
            />
          </div>
        </div>
      </main>

      {/* Screenshot Modal - Keep existing code */}
      {showScreenshotModal && selectedPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 rounded-t-2xl">
              <h3 className="text-2xl font-bold text-white">Payment Verification</h3>
              <p className="text-orange-100 text-sm mt-1">{selectedPayment.studentName} • {selectedPayment.studentPhone}</p>
            </div>
            
            <div className="p-6">
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-sm text-gray-600">Amount</p>
                    <p className="text-2xl font-bold text-gray-800">₹{selectedPayment.amount}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Plan</p>
                    <p className="text-2xl font-bold text-orange-600">{selectedPayment.plan.toUpperCase()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Hours</p>
                    <p className="text-2xl font-bold text-gray-800">{selectedPayment.planHours}h</p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-sm font-medium text-gray-700 mb-2">Payment Screenshot:</p>
                <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
                  <img 
                    src={selectedPayment.screenshot} 
                    alt="Payment Screenshot"
                    className="w-full max-h-96 object-contain bg-gray-50"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assign Seat Number (1-70):
                </label>
                <input
                  type="number"
                  min="1"
                  max="70"
                  value={seatNumber}
                  onChange={(e) => setSeatNumber(e.target.value)}
                  placeholder="Enter seat number"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rejection Reason (if rejecting):
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Enter reason for rejection..."
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleRejectPayment}
                  disabled={actionLoading}
                  className="flex-1 bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <XCircle className="w-5 h-5" />
                  {actionLoading ? 'Processing...' : 'Reject'}
                </button>
                <button
                  onClick={handleApprovePayment}
                  disabled={actionLoading}
                  className="flex-1 bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <CheckCircle className="w-5 h-5" />
                  {actionLoading ? 'Processing...' : 'Approve & Assign Seat'}
                </button>
              </div>

              <button
                onClick={() => setShowScreenshotModal(false)}
                disabled={actionLoading}
                className="w-full mt-3 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition disabled:opacity-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {showNoticeModal && (
        <SendNoticeModal onClose={() => setShowNoticeModal(false)} />
      )}

      {showRegisterModal && (
        <RegisterStudentModal 
          onClose={() => {
            setShowRegisterModal(false);
            setPrefilledSeat(null);
            setPrefilledTimeSlot(null);
          }}
          onSuccess={() => {
            fetchPendingPayments();
          }}
          defaultSeatNumber={prefilledSeat}
          defaultTimeSlot={prefilledTimeSlot}
        />
      )}

      {showSeatsModal && (
        <ManageSeatsModal 
          onClose={() => setShowSeatsModal(false)}
          onRegisterNew={handleRegisterNewFromSeat}
        />
      )}
    </div>
  );
};

// Helper Components
const StatCard = ({ icon, title, value, change, color, trend }) => {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600'
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className={`inline-flex p-3 rounded-lg ${colors[color]} mb-4`}>
        {icon}
      </div>
      <h3 className="text-gray-600 text-sm font-medium mb-1">{title}</h3>
      <p className="text-2xl font-bold text-gray-900 mb-2">{value}</p>
      <div className="flex items-center gap-1">
        {trend === 'up' && <TrendingUp className="w-4 h-4 text-green-600" />}
        <p className="text-sm text-gray-600">{change}</p>
      </div>
    </div>
  );
};

const ActionCard = ({ title, description, icon, color, onClick }) => {
  const colors = {
    blue: 'from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700',
    purple: 'from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700',
    orange: 'from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700'
  };

  return (
    <button 
      onClick={onClick}
      className={`bg-gradient-to-r ${colors[color]} text-white rounded-xl p-6 text-left hover:shadow-lg transition-all transform hover:-translate-y-1`}
    >
      <div className="flex items-start gap-4">
        <div className="bg-white/20 p-3 rounded-lg">{icon}</div>
        <div>
          <h4 className="text-lg font-bold mb-1">{title}</h4>
          <p className="text-white/80 text-sm">{description}</p>
        </div>
      </div>
    </button>
  );
};

const PlanCard = ({ duration, students, price, color }) => {
  const colors = {
    blue: 'border-blue-200 bg-blue-50',
    purple: 'border-purple-200 bg-purple-50',
    orange: 'border-orange-200 bg-orange-50'
  };

  const textColors = {
    blue: 'text-blue-700',
    purple: 'text-purple-700',
    orange: 'text-orange-700'
  };

  return (
    <div className={`border-2 rounded-xl p-4 ${colors[color]}`}>
      <div className="flex items-center gap-2 mb-2">
        <Calendar className={`w-5 h-5 ${textColors[color]}`} />
        <h4 className={`font-bold ${textColors[color]}`}>{duration}</h4>
      </div>
      <p className="text-2xl font-bold text-gray-900 mb-1">{students} students</p>
      <p className="text-gray-600 text-sm">{price}</p>
    </div>
  );
};

export default AdminDashboard;