import { useState } from 'react';
import { ArrowLeft, Armchair, Clock, User, Calendar, Filter, Search, AlertCircle } from 'lucide-react';

const SeatManagement = ({ onBack }) => {
  const [selectedDate, setSelectedDate] = useState('2026-01-02');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data - In real app, this will come from backend
  const seats = Array.from({ length: 70 }, (_, i) => {
    const seatNumber = i + 1;
    const isOccupied = seatNumber <= 52;
    
    // Generate mock bookings based on seat number
    let timeSlots = [];
    if (isOccupied) {
      const planType = seatNumber % 3; // 0=6hrs, 1=12hrs, 2=24hrs
      
      if (planType === 0) {
        // 6 hours - Two slots per day
        timeSlots = [
          {
            slot: 'Morning',
            time: '6:00 AM - 12:00 PM',
            studentName: `Rahul Kumar ${seatNumber}`,
            phone: `98765432${String(seatNumber).padStart(2, '0')}`,
            subscriptionEnd: '2026-01-31',
            daysLeft: 29
          },
          {
            slot: 'Evening',
            time: '12:00 PM - 6:00 PM',
            studentName: seatNumber % 2 === 0 ? `Priya Singh ${seatNumber}` : null,
            phone: seatNumber % 2 === 0 ? `87654321${String(seatNumber).padStart(2, '0')}` : null,
            subscriptionEnd: seatNumber % 2 === 0 ? '2026-01-25' : null,
            daysLeft: seatNumber % 2 === 0 ? 23 : null
          }
        ];
      } else if (planType === 1) {
        // 12 hours - Two slots per day
        timeSlots = [
          {
            slot: 'Day',
            time: '6:00 AM - 6:00 PM',
            studentName: `Amit Sharma ${seatNumber}`,
            phone: `76543210${String(seatNumber).padStart(2, '0')}`,
            subscriptionEnd: '2026-02-15',
            daysLeft: 44
          },
          {
            slot: 'Night',
            time: '6:00 PM - 6:00 AM',
            studentName: seatNumber % 3 === 0 ? `Neha Gupta ${seatNumber}` : null,
            phone: seatNumber % 3 === 0 ? `65432109${String(seatNumber).padStart(2, '0')}` : null,
            subscriptionEnd: seatNumber % 3 === 0 ? '2026-02-01' : null,
            daysLeft: seatNumber % 3 === 0 ? 30 : null
          }
        ];
      } else {
        // 24 hours - Full day
        timeSlots = [
          {
            slot: 'Full Day',
            time: '24 Hours Access',
            studentName: `Vikram Singh ${seatNumber}`,
            phone: `54321098${String(seatNumber).padStart(2, '0')}`,
            subscriptionEnd: '2026-03-01',
            daysLeft: 58
          }
        ];
      }
    }
    
    return {
      id: seatNumber,
      seatNumber: seatNumber,
      timeSlots: timeSlots,
      planType: isOccupied ? (seatNumber % 3 === 0 ? '6hrs' : seatNumber % 3 === 1 ? '12hrs' : '24hrs') : null
    };
  });

  // Filter seats
  const filteredSeats = seats.filter(seat => {
    const hasOccupiedSlot = seat.timeSlots.some(slot => slot.studentName);
    const matchesStatus = 
      filterStatus === 'all' ||
      (filterStatus === 'occupied' && hasOccupiedSlot) ||
      (filterStatus === 'available' && !hasOccupiedSlot);
    
    const matchesSearch = 
      !searchQuery ||
      seat.seatNumber.toString().includes(searchQuery) ||
      seat.timeSlots.some(slot => 
        slot.studentName?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    
    return matchesStatus && matchesSearch;
  });

  const stats = {
    total: 70,
    occupied: seats.filter(s => s.timeSlots.some(slot => slot.studentName)).length,
    available: seats.filter(s => !s.timeSlots.some(slot => slot.studentName)).length
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack || (() => window.history.back())}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                <Armchair className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Seat Management</h1>
                <p className="text-sm text-gray-600">Manage all 70 seats with time slot bookings</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard title="Total Seats" value={stats.total} color="blue" />
          <StatCard title="Occupied" value={stats.occupied} color="green" />
          <StatCard title="Available" value={stats.available} color="purple" />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="grid md:grid-cols-3 gap-4">
            {/* Date Picker */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Select Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Filter className="w-4 h-4 inline mr-1" />
                Filter by Status
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="all">All Seats</option>
                <option value="occupied">Occupied Only</option>
                <option value="available">Available Only</option>
              </select>
            </div>

            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Search className="w-4 h-4 inline mr-1" />
                Search Seat/Student
              </label>
              <input
                type="text"
                placeholder="Seat number or student name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Seats Grid */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Showing {filteredSeats.length} of {stats.total} Seats
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredSeats.map((seat) => (
              <SeatCard key={seat.id} seat={seat} />
            ))}
          </div>

          {filteredSeats.length === 0 && (
            <div className="text-center py-12">
              <Armchair className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No seats found matching your criteria</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ title, value, color }) => {
  const colors = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200'
  };

  return (
    <div className={`${colors[color]} border-2 rounded-xl p-6`}>
      <h3 className="text-sm font-medium mb-2">{title}</h3>
      <p className="text-4xl font-bold">{value}</p>
    </div>
  );
};

// Seat Card Component with Time Slots
const SeatCard = ({ seat }) => {
  const hasAnyBooking = seat.timeSlots.some(slot => slot.studentName);
  const allSlotsBooked = seat.timeSlots.length > 0 && seat.timeSlots.every(slot => slot.studentName);

  return (
    <div className={`border-2 rounded-xl p-5 transition-all hover:shadow-md ${
      allSlotsBooked ? 'border-red-200 bg-red-50' : 
      hasAnyBooking ? 'border-orange-200 bg-orange-50' : 
      'border-green-200 bg-green-50'
    }`}>
      {/* Seat Header */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            allSlotsBooked ? 'bg-red-100' : 
            hasAnyBooking ? 'bg-orange-100' : 
            'bg-green-100'
          }`}>
            <Armchair className={`w-7 h-7 ${
              allSlotsBooked ? 'text-red-600' : 
              hasAnyBooking ? 'text-orange-600' : 
              'text-green-600'
            }`} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Seat #{seat.seatNumber}</h3>
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${
              allSlotsBooked ? 'bg-red-200 text-red-700' : 
              hasAnyBooking ? 'bg-orange-200 text-orange-700' : 
              'bg-green-200 text-green-700'
            }`}>
              {allSlotsBooked ? 'Fully Booked' : hasAnyBooking ? 'Partially Available' : 'Available'}
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Plan Type</p>
          <p className="text-sm font-bold text-gray-900">
            {seat.planType === '6hrs' ? '6 Hours' : seat.planType === '12hrs' ? '12 Hours' : seat.planType === '24hrs' ? '24 Hours' : 'N/A'}
          </p>
        </div>
      </div>

      {/* Time Slots */}
      {seat.timeSlots.length > 0 ? (
        <div className="space-y-3">
          {seat.timeSlots.map((slot, index) => (
            <TimeSlotCard key={index} slot={slot} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg p-4 text-center">
          <p className="text-sm text-gray-600 mb-3">This seat is completely available</p>
          <button className="w-full px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg text-sm font-medium hover:from-purple-700 hover:to-pink-700 transition-all">
            Assign to Student
          </button>
        </div>
      )}
    </div>
  );
};

// Time Slot Card Component
const TimeSlotCard = ({ slot }) => {
  const isOccupied = slot.studentName !== null;

  return (
    <div className={`rounded-lg p-4 border-2 ${
      isOccupied 
        ? 'bg-white border-red-300' 
        : 'bg-white border-green-300'
    }`}>
      {/* Slot Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Clock className={`w-5 h-5 ${isOccupied ? 'text-red-600' : 'text-green-600'}`} />
          <div>
            <p className="text-sm font-bold text-gray-900">{slot.slot}</p>
            <p className="text-xs text-gray-600">{slot.time}</p>
          </div>
        </div>
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
          isOccupied 
            ? 'bg-red-100 text-red-700' 
            : 'bg-green-100 text-green-700'
        }`}>
          {isOccupied ? 'Occupied' : 'Available'}
        </span>
      </div>

      {/* Student Details or Available Button */}
      {isOccupied ? (
        <div className="space-y-2">
          <div className="flex items-start gap-2 bg-gray-50 rounded p-2">
            <User className="w-4 h-4 text-gray-500 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">{slot.studentName}</p>
              <p className="text-xs text-gray-500">{slot.phone}</p>
            </div>
          </div>

          {/* Subscription Timeline */}
          <div className="bg-blue-50 rounded p-3 border border-blue-200">
            <div className="flex items-start gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs font-medium text-blue-900">Subscription Ends</p>
                <p className="text-sm font-bold text-blue-700">{slot.subscriptionEnd}</p>
                <p className="text-xs text-blue-600 mt-1">
                  {slot.daysLeft} days remaining
                </p>
              </div>
            </div>
            {/* Timeline Progress Bar */}
            <div className="w-full bg-blue-200 rounded-full h-2 mt-2">
              <div 
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all" 
                style={{ width: `${Math.min((slot.daysLeft / 30) * 100, 100)}%` }} 
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 mt-2">
            <button className="flex-1 px-3 py-1.5 bg-purple-50 text-purple-600 border border-purple-300 rounded text-xs font-medium hover:bg-purple-100 transition-colors">
              Extend
            </button>
            <button className="flex-1 px-3 py-1.5 bg-red-50 text-red-600 border border-red-300 rounded text-xs font-medium hover:bg-red-100 transition-colors">
              Release
            </button>
          </div>
        </div>
      ) : (
        <button className="w-full px-3 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded text-sm font-medium hover:from-green-600 hover:to-green-700 transition-all">
          Book This Slot
        </button>
      )}
    </div>
  );
};

export default SeatManagement;