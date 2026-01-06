import React, { useState } from 'react';
import { Calendar, Users, DollarSign, Clock, BookOpen, LogOut, Home, Settings, Plus, Edit, Trash2, CheckCircle, XCircle, Search, Filter, Download, Bell, TrendingUp, AlertCircle } from 'lucide-react';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAddDesk, setShowAddDesk] = useState(false);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  // State management
  // Generate 70 desks
  const generateDesks = () => {
    const desks = [];
    const statuses = ['available', 'occupied', 'available', 'available', 'available']; // More available than occupied
    const occupiedNames = ['Raj Kumar', 'Priya Singh', 'Amit Patel', 'Sneha Sharma', 'Vikram Singh', 'Ananya Roy', 'Rohit Gupta', 'Kavya Reddy', 'Arjun Mehta', 'Pooja Nair'];
    const timeSlots = ['Full Day', '6 Hours', '12 Hours'];
    const times6Hour = [
      { start: '06:00', end: '12:00' },
      { start: '09:00', end: '15:00' },
      { start: '14:00', end: '20:00' },
      { start: '17:00', end: '23:00' }
    ];
    const times12Hour = [
      { start: '06:00', end: '18:00' },
      { start: '08:00', end: '20:00' },
      { start: '11:00', end: '23:00' }
    ];

    for (let i = 1; i <= 70; i++) {
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      
      const desk = {
        id: i,
        number: `D${i}`,
        status: status,
        location: 'Main Hall',
        priceFullDay: 500,
        price6Hour: 200,
        price12Hour: 350,
        amenities: 'Power outlet, Light, AC'
      };

      // Add occupied desk details
      if (status === 'occupied') {
        const randomName = occupiedNames[Math.floor(Math.random() * occupiedNames.length)];
        const randomTimeSlot = timeSlots[Math.floor(Math.random() * timeSlots.length)];
        desk.occupiedBy = randomName;
        desk.startDate = '2025-01-01';
        desk.endDate = '2025-01-31';
        desk.timeSlot = randomTimeSlot;
        
        if (randomTimeSlot === '6 Hours') {
          const randomTime = times6Hour[Math.floor(Math.random() * times6Hour.length)];
          desk.startTime = randomTime.start;
          desk.endTime = randomTime.end;
        } else if (randomTimeSlot === '12 Hours') {
          const randomTime = times12Hour[Math.floor(Math.random() * times12Hour.length)];
          desk.startTime = randomTime.start;
          desk.endTime = randomTime.end;
        }
      }

      desks.push(desk);
    }
    return desks;
  };

  const [desks, setDesks] = useState(generateDesks());

  const [students, setStudents] = useState([
    { id: 1, name: 'Raj Kumar', email: 'raj@email.com', phone: '9876543210', deskNumber: 'D2', startDate: '2025-01-01', endDate: '2025-01-31', status: 'active', monthlyFee: 500, timeSlot: 'Full Day', photo: null },
    { id: 2, name: 'Priya Singh', email: 'priya@email.com', phone: '9876543211', deskNumber: 'D19', startDate: '2025-01-01', endDate: '2025-01-31', status: 'active', monthlyFee: 250, timeSlot: '6 Hours', startTime: '09:00', endTime: '15:00', photo: null },
    { id: 3, name: 'Amit Sharma', email: 'amit@email.com', phone: '9876543212', deskNumber: null, startDate: null, endDate: null, status: 'inactive', monthlyFee: 0, photo: null },
  ]);

  const [payments, setPayments] = useState([
    { id: 1, studentName: 'Raj Kumar', amount: 500, date: '2025-01-01', method: 'UPI', status: 'completed', transactionId: 'TXN001' },
    { id: 2, studentName: 'Priya Singh', amount: 600, date: '2025-01-01', method: 'Cash', status: 'completed', transactionId: 'TXN002' },
  ]);

  // Statistics
  const totalDesks = desks.length;
  const occupiedDesks = desks.filter(d => d.status === 'occupied').length;
  const availableDesks = desks.filter(d => d.status === 'available').length;
  const maintenanceDesks = desks.filter(d => d.status === 'maintenance').length;
  const totalRevenue = payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0);
  const activeStudents = students.filter(s => s.status === 'active').length;

  // Handlers
  const updateDeskStatus = (id, newStatus) => {
    setDesks(desks.map(d => d.id === id ? { ...d, status: newStatus } : d));
  };

  const deleteDesk = (id) => {
    if (window.confirm('Are you sure you want to delete this desk?')) {
      setDesks(desks.filter(d => d.id !== id));
    }
  };

  const removeStudent = (id) => {
    if (window.confirm('Are you sure you want to remove this student?')) {
      const student = students.find(s => s.id === id);
      // Free up the desk
      if (student.deskNumber) {
        setDesks(desks.map(d => 
          d.number === student.deskNumber 
            ? { ...d, status: 'available', occupiedBy: null }
            : d
        ));
      }
      setStudents(students.filter(s => s.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-gradient-to-b from-indigo-900 to-indigo-800 text-white shadow-2xl z-50">
        <div className="p-6">
          <div className="flex items-center mb-8">
            <div className="bg-white rounded-full p-2 mr-3">
              <BookOpen className="text-indigo-900" size={28} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Admin Panel</h2>
              <p className="text-indigo-300 text-sm">Genius Library</p>
            </div>
          </div>

          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition-all ${activeTab === 'dashboard' ? 'bg-white text-indigo-900 shadow-lg' : 'hover:bg-indigo-800'}`}
            >
              <Home size={20} className="mr-3" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('desks')}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition-all ${activeTab === 'desks' ? 'bg-white text-indigo-900 shadow-lg' : 'hover:bg-indigo-800'}`}
            >
              <Calendar size={20} className="mr-3" />
              Manage Desks
            </button>
            <button
              onClick={() => setActiveTab('students')}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition-all ${activeTab === 'students' ? 'bg-white text-indigo-900 shadow-lg' : 'hover:bg-indigo-800'}`}
            >
              <Users size={20} className="mr-3" />
              Students
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition-all ${activeTab === 'payments' ? 'bg-white text-indigo-900 shadow-lg' : 'hover:bg-indigo-800'}`}
            >
              <DollarSign size={20} className="mr-3" />
              Payments
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition-all ${activeTab === 'settings' ? 'bg-white text-indigo-900 shadow-lg' : 'hover:bg-indigo-800'}`}
            >
              <Settings size={20} className="mr-3" />
              Settings
            </button>
          </nav>
        </div>

        <div className="absolute bottom-6 left-6 right-6">
          <div className="bg-indigo-800 rounded-lg p-4 mb-4">
            <p className="text-xs text-indigo-300 mb-1">Total Revenue</p>
            <p className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</p>
          </div>
          <button className="w-full flex items-center justify-center px-4 py-3 bg-red-500 hover:bg-red-600 rounded-lg transition-all">
            <LogOut size={20} className="mr-2" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              {activeTab === 'dashboard' && 'Dashboard Overview'}
              {activeTab === 'desks' && 'Desk Management'}
              {activeTab === 'students' && 'Student Management'}
              {activeTab === 'payments' && 'Payment History'}
              {activeTab === 'settings' && 'Settings'}
            </h1>
            <p className="text-gray-600 mt-1">Genius Library Center - Admin Control Panel</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-3 bg-white rounded-lg shadow hover:shadow-md transition-all">
              <Bell size={20} className="text-gray-600" />
            </button>
            <div className="flex items-center bg-white rounded-lg shadow px-4 py-2">
              <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center mr-3">
                <span className="text-indigo-600 font-bold">A</span>
              </div>
              <div>
                <p className="font-semibold text-gray-800">Admin User</p>
                <p className="text-xs text-gray-600">Owner</p>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg transform transition-all hover:scale-105">
                <div className="flex items-center justify-between mb-2">
                  <Calendar size={32} />
                  <span className="text-3xl font-bold">{totalDesks}</span>
                </div>
                <p className="text-blue-100">Total Desks</p>
                <div className="mt-3 pt-3 border-t border-blue-400 text-sm">
                  <span className="text-blue-100">{availableDesks} Available</span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg transform transition-all hover:scale-105">
                <div className="flex items-center justify-between mb-2">
                  <Users size={32} />
                  <span className="text-3xl font-bold">{activeStudents}</span>
                </div>
                <p className="text-green-100">Active Students</p>
                <div className="mt-3 pt-3 border-t border-green-400 text-sm">
                  <span className="text-green-100">{occupiedDesks} Desks Occupied</span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg transform transition-all hover:scale-105">
                <div className="flex items-center justify-between mb-2">
                  <DollarSign size={32} />
                  <span className="text-3xl font-bold">₹{totalRevenue.toLocaleString()}</span>
                </div>
                <p className="text-purple-100">Total Revenue</p>
                <div className="mt-3 pt-3 border-t border-purple-400 text-sm flex items-center">
                  <TrendingUp size={16} className="mr-1" />
                  <span className="text-purple-100">This Month</span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl p-6 text-white shadow-lg transform transition-all hover:scale-105">
                <div className="flex items-center justify-between mb-2">
                  <Users size={32} />
                  <span className="text-3xl font-bold">{maintenanceDesks}</span>
                </div>
                <p className="text-yellow-100">Maintenance</p>
                <div className="mt-3 pt-3 border-t border-yellow-400 text-sm">
                  <span className="text-yellow-100">Desks Under Repair</span>
                </div>
              </div>

              {/* Recent Payments */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-800">Recent Payments</h3>
                  <button 
                    onClick={() => setActiveTab('payments')}
                    className="text-indigo-600 hover:text-indigo-700 text-sm font-semibold"
                  >
                    View All →
                  </button>
                </div>
                <div className="space-y-3">
                  {payments.slice(0, 4).map(payment => (
                    <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all">
                      <div>
                        <p className="font-semibold text-gray-800">{payment.studentName}</p>
                        <p className="text-sm text-gray-600">{payment.date} • {payment.method}</p>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                        ₹{payment.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Activity & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Active Students */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-800">Active Students</h3>
                  <button 
                    onClick={() => setActiveTab('students')}
                    className="text-indigo-600 hover:text-indigo-700 text-sm font-semibold"
                  >
                    View All →
                  </button>
                </div>
                <div className="space-y-3">
                  {students.filter(s => s.status === 'active').map(student => (
                    <div key={student.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center mr-3">
                          <span className="text-indigo-600 font-bold">{student.name.charAt(0)}</span>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{student.name}</p>
                          <p className="text-sm text-gray-600">Desk {student.deskNumber}</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                        ₹{student.monthlyFee}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Desks Management Tab */}
        {activeTab === 'desks' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search desks..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                <button className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all">
                  <Filter size={20} className="mr-2" />
                  Filter
                </button>
              </div>
              <button 
                onClick={() => setShowAddDesk(true)}
                className="flex items-center px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg"
              >
                <Plus size={20} className="mr-2" />
                Add New Desk
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {desks.map(desk => (
                <div key={desk.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-bold text-gray-800">Desk {desk.number}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      desk.status === 'available' ? 'bg-green-100 text-green-800' :
                      desk.status === 'occupied' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {desk.status}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    <p className="text-gray-600"><span className="font-semibold">Location:</span> {desk.location}</p>
                    <div className="border-t border-gray-200 pt-2">
                      <p className="text-sm font-semibold text-gray-700 mb-1">Pricing:</p>
                      <p className="text-sm text-gray-600">• 6 Hours: ₹{desk.price6Hour}/day</p>
                      <p className="text-sm text-gray-600">• 12 Hours: ₹{desk.price12Hour}/day</p>
                      <p className="text-sm text-gray-600">• Full Day: ₹{desk.priceFullDay}/day</p>
                    </div>
                    <p className="text-gray-600 text-sm"><span className="font-semibold">Amenities:</span> {desk.amenities}</p>
                    {desk.occupiedBy && (
                      <div className="border-t border-gray-200 pt-2">
                        <p className="text-gray-600"><span className="font-semibold">Occupied by:</span> {desk.occupiedBy}</p>
                        <p className="text-gray-600"><span className="font-semibold">Time Slot:</span> {desk.timeSlot}</p>
                        {desk.startTime && <p className="text-gray-600"><span className="font-semibold">Time:</span> {desk.startTime} - {desk.endTime}</p>}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button className="flex-1 flex items-center justify-center px-3 py-2 bg-indigo-100 text-indigo-600 rounded-lg hover:bg-indigo-200 transition-all text-sm">
                      <Edit size={16} className="mr-1" />
                      Edit
                    </button>
                    <button 
                      onClick={() => deleteDesk(desk.id)}
                      className="flex items-center justify-center px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-all text-sm"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Students Tab */}
        {activeTab === 'students' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search students..."
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                <button className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all">
                  <Filter size={20} className="mr-2" />
                  Filter
                </button>
              </div>
              <div className="flex gap-3">
                <button className="flex items-center px-4 py-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-all">
                  <Download size={20} className="mr-2" />
                  Export
                </button>
                <button 
                  onClick={() => setShowAddStudent(true)}
                  className="flex items-center px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg"
                >
                  <Plus size={20} className="mr-2" />
                  Add Student
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left">Student</th>
                    <th className="px-6 py-4 text-left">Contact</th>
                    <th className="px-6 py-4 text-left">Desk</th>
                    <th className="px-6 py-4 text-left">Time Slot</th>
                    <th className="px-6 py-4 text-left">Period</th>
                    <th className="px-6 py-4 text-left">Fee</th>
                    <th className="px-6 py-4 text-left">Status</th>
                    <th className="px-6 py-4 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(student => (
                    <tr key={student.id} className="border-b hover:bg-gray-50 transition-all">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center mr-3">
                            <span className="text-indigo-600 font-bold">{student.name.charAt(0)}</span>
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{student.name}</p>
                            <p className="text-sm text-gray-600">{student.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{student.phone}</td>
                      <td className="px-6 py-4">
                        {student.deskNumber ? (
                          <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full font-semibold">
                            {student.deskNumber}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {student.timeSlot ? (
                          <div>
                            <p className="font-semibold text-gray-800">{student.timeSlot}</p>
                            {student.startTime && <p className="text-xs text-gray-600">{student.startTime} - {student.endTime}</p>}
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm">
                        {student.startDate ? `${student.startDate} to ${student.endDate}` : '-'}
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-800">₹{student.monthlyFee}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          student.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button className="p-2 bg-indigo-100 text-indigo-600 rounded-lg hover:bg-indigo-200 transition-all">
                            <Edit size={16} />
                          </button>
                          <button 
                            onClick={() => removeStudent(student.id)}
                            className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-all">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Payments Tab */}
        {activeTab === 'payments' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-gray-600 mb-1">Total Revenue (This Month)</p>
                <p className="text-3xl font-bold text-indigo-600">₹{totalRevenue.toLocaleString()}</p>
              </div>
              <button className="flex items-center px-6 py-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-all">
                <Download size={20} className="mr-2" />
                Export Report
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left">Transaction ID</th>
                    <th className="px-6 py-4 text-left">Student Name</th>
                    <th className="px-6 py-4 text-left">Amount</th>
                    <th className="px-6 py-4 text-left">Date</th>
                    <th className="px-6 py-4 text-left">Method</th>
                    <th className="px-6 py-4 text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map(payment => (
                    <tr key={payment.id} className="border-b hover:bg-gray-50 transition-all">
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm text-gray-600">{payment.transactionId}</span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-800">{payment.studentName}</td>
                      <td className="px-6 py-4 font-bold text-indigo-600">₹{payment.amount}</td>
                      <td className="px-6 py-4 text-gray-600">{payment.date}</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                          {payment.method}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                          {payment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="max-w-4xl">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Library Settings</h3>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Library Name</label>
                  <input
                    type="text"
                    defaultValue="Genius Library Center"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
                  <textarea
                    defaultValue="123 Study Street, Varanasi, Uttar Pradesh"
                    rows="3"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                    <input
                      type="tel"
                      defaultValue="+91 9876543210"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      defaultValue="info@geniuslibrary.com"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Operating Hours</label>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="time"
                      defaultValue="06:00"
                      className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                    <input
                      type="time"
                      defaultValue="23:00"
                      className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Tax Rate (%)</label>
                  <input
                    type="number"
                    defaultValue="18"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <button className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg">
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;