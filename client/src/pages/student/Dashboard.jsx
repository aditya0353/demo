import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Clock, Play, Calendar, CreditCard, Activity, Upload, X, Bell } from 'lucide-react';
import PaymentQR from '../../components/PaymentQR';
import PaymentSubmission from '../../components/PaymentSubmission';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [showPaymentQR, setShowPaymentQR] = useState(false);
  const [showPaymentSubmission, setShowPaymentSubmission] = useState(false);
  const [showNotices, setShowNotices] = useState(false);
  const [notices, setNotices] = useState([]);
  const [loadingNotices, setLoadingNotices] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      navigate('/');
      return;
    }
    
    setUser(JSON.parse(userData));
    setLoading(false);
  }, [navigate]);

  // Fetch notices from backend
  const fetchNotices = async () => {
    setLoadingNotices(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/notices/student', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        setNotices(data.notices || []);
      } else {
        setNotices([]);
      }
    } catch (error) {
      console.error('Error fetching notices:', error);
      setNotices([]);
    } finally {
      setLoadingNotices(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  // Calculate student data from user object
  const getStudentData = () => {
    if (!user) return null;

    const subscriptionEnd = user.subscriptionEnd ? new Date(user.subscriptionEnd) : new Date();
    const today = new Date();
    const daysRemaining = Math.max(0, Math.ceil((subscriptionEnd - today) / (1000 * 60 * 60 * 24)));
    
    // Map plan to display format
    const planDisplay = {
      '6hrs': '6 Hours/Day',
      '12hrs': '12 Hours/Day',
      '24hrs': '24 Hours/Day'
    }[user.plan] || user.plan;

    return {
      seatNumber: user.seatNumber || 'Not Assigned',
      plan: planDisplay,
      studyHours: user.timeSlot || 'Full Day Access',
      subscriptionEnd: subscriptionEnd.toISOString().split('T')[0],
      monthlyFee: 350,
      daysRemaining,
      subscriptionStart: user.subscriptionStart ? new Date(user.subscriptionStart).toISOString().split('T')[0] : 'N/A',
      payments: [
        { id: 1, amount: 350, date: '2026-01-01', method: 'UPI', status: 'Paid' },
      ],
      activities: [
        { id: 1, type: 'registration', text: 'Account created successfully', time: 'Recently' },
      ]
    };
  };

  const handleOpenNotices = () => {
    setShowNotices(true);
    fetchNotices();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const studentData = getStudentData();
  if (!studentData) return null;

  const progressPercentage = Math.max(0, Math.min(100, ((31 - studentData.daysRemaining) / 31) * 100));
  const showExpiryAlert = studentData.daysRemaining <= 7;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-3">
              <img 
                src="/Logo.jpeg" 
                alt="Genius Library" 
                className="w-12 h-12 rounded-xl object-cover"
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Genius Library</h1>
                <p className="text-sm text-gray-600">Study Zone - Which makes you Genius</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name || 'Student'}! 👋
          </h2>
          <p className="text-gray-600">Here's your study overview for today</p>
        </div>

        {/* Study Timer Button - Large CTA */}
        <button
          onClick={() => navigate('/student/timer')}
          className="w-full bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-8 text-white mb-8 shadow-xl hover:from-orange-600 hover:to-orange-700 transition-all transform hover:scale-[1.02]"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur">
                <Clock className="w-10 h-10 text-white" />
              </div>
              <div className="text-left">
                <p className="text-sm text-orange-100">Start Your</p>
                <h3 className="text-3xl font-bold">Study Timer</h3>
                <p className="text-orange-100 text-sm mt-1">Track your study sessions</p>
              </div>
            </div>
            <Play className="w-12 h-12" />
          </div>
        </button>

        {/* Expiry Alert */}
        {showExpiryAlert && (
          <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-6 mb-8">
            <div className="flex items-start gap-4">
              <div className="bg-red-100 p-3 rounded-lg">
                <Calendar className="w-6 h-6 text-red-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-red-900 mb-1">Subscription Expiring Soon!</h4>
                <p className="text-red-700 text-sm mb-3">
                  Your subscription will expire in {studentData.daysRemaining} days. Renew now to continue your studies.
                </p>
                <button 
                  onClick={() => setShowPaymentQR(true)}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                >
                  Renew Subscription
                </button>
              </div>
            </div>
          </div>
        )}

        {/* My Seat Card */}
        <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl p-8 text-white shadow-xl mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-bold">My Seat 🪑</h3>
            <div className="bg-white/20 px-4 py-2 rounded-full backdrop-blur">
              <span className="font-bold text-lg">Seat #{studentData.seatNumber}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-white/10 p-4 rounded-xl backdrop-blur">
              <p className="text-purple-100 text-sm mb-1">Plan</p>
              <p className="font-bold text-lg">{studentData.plan}</p>
            </div>
            <div className="bg-white/10 p-4 rounded-xl backdrop-blur">
              <p className="text-purple-100 text-sm mb-1">Study Hours</p>
              <p className="font-bold text-lg">{studentData.studyHours}</p>
            </div>
            <div className="bg-white/10 p-4 rounded-xl backdrop-blur">
              <p className="text-purple-100 text-sm mb-1">Valid Till</p>
              <p className="font-bold text-lg">{studentData.subscriptionEnd}</p>
            </div>
            <div className="bg-white/10 p-4 rounded-xl backdrop-blur">
              <p className="text-purple-100 text-sm mb-1">Monthly Fee</p>
              <p className="font-bold text-lg">₹{studentData.monthlyFee}</p>
            </div>
          </div>
        </div>

        {/* Days Remaining Card */}
        <div className="bg-white rounded-2xl p-6 shadow-lg mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-gray-600 text-sm mb-1">Days Remaining</h4>
              <p className="text-4xl font-bold text-gray-900">{studentData.daysRemaining}</p>
            </div>
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
              <Calendar className="w-10 h-10 text-white" />
            </div>
          </div>
          <div className="bg-gray-200 rounded-full h-3 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full transition-all"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {Math.round(progressPercentage)}% of month completed
          </p>
        </div>

        {/* Quick Actions - REMOVED My Schedule */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <button 
            onClick={handleOpenNotices}
            className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all text-left group"
          >
            <div className="flex items-start gap-4">
              <div className="bg-blue-100 p-3 rounded-xl group-hover:scale-110 transition-transform">
                <Bell className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Notifications</h4>
                <p className="text-sm text-gray-600">View updates</p>
              </div>
            </div>
          </button>

          <button 
            onClick={() => setShowPaymentQR(true)}
            className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all text-left group"
          >
            <div className="flex items-start gap-4">
              <div className="bg-green-100 p-3 rounded-xl group-hover:scale-110 transition-transform">
                <CreditCard className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Make Payment</h4>
                <p className="text-sm text-gray-600">Renew subscription</p>
              </div>
            </div>
          </button>

          <button 
            onClick={() => setShowPaymentSubmission(true)}
            className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all text-left group"
          >
            <div className="flex items-start gap-4">
              <div className="bg-orange-100 p-3 rounded-xl group-hover:scale-110 transition-transform">
                <Upload className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Submit Payment</h4>
                <p className="text-sm text-gray-600">Upload screenshot</p>
              </div>
            </div>
          </button>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Plan Details */}
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Plan Details 📋</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                <span className="text-gray-600">Plan Type</span>
                <span className="font-semibold text-gray-900">{studentData.plan}</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                <span className="text-gray-600">Study Hours</span>
                <span className="font-semibold text-gray-900">{studentData.studyHours}</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                <span className="text-gray-600">Monthly Fee</span>
                <span className="font-semibold text-gray-900">₹{studentData.monthlyFee}</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                <span className="text-gray-600">Seat Number</span>
                <span className="font-semibold text-gray-900">#{studentData.seatNumber}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Start Date</span>
                <span className="font-semibold text-gray-900">{studentData.subscriptionStart}</span>
              </div>
            </div>
          </div>

          {/* Payment History */}
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Payment History 💳</h3>
            <div className="space-y-3">
              {studentData.payments.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div>
                    <p className="font-semibold text-gray-900">₹{payment.amount}</p>
                    <p className="text-sm text-gray-600">{payment.date} • {payment.method}</p>
                  </div>
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                    {payment.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>


      </main>

      {/* Payment QR Modal */}
      {showPaymentQR && (
        <PaymentQR
          plan={user?.plan || '12hrs'}
          amount={studentData.monthlyFee}
          onClose={() => setShowPaymentQR(false)}
        />
      )}

      {/* Payment Submission Modal */}
      {showPaymentSubmission && (
        <PaymentSubmission
          plan={user?.plan || '12hrs'}
          onClose={() => setShowPaymentSubmission(false)}
        />
      )}

      {/* Notices Modal */}
      {showNotices && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-lg">
                  <Bell className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Recent Notices</h2>
                  <p className="text-blue-100 text-sm">Important updates from admin</p>
                </div>
              </div>
              <button
                onClick={() => setShowNotices(false)}
                className="text-white hover:bg-white/20 p-2 rounded-lg transition"
                aria-label="Close"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Notices List */}
            <div className="p-6 overflow-y-auto max-h-[calc(80vh-120px)]">
              {loadingNotices ? (
                <div className="text-center py-12">
                  <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading notices...</p>
                </div>
              ) : notices.length === 0 ? (
                <div className="text-center py-12">
                  <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Bell className="w-10 h-10 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Notices Yet</h3>
                  <p className="text-gray-600">You don't have any notices at the moment.</p>
                  <p className="text-sm text-gray-500 mt-2">Check back later for updates from admin.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {notices.map((notice) => (
                    <div 
                      key={notice._id} 
                      className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-5 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start gap-3">
                        <div className="bg-blue-500 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
                          <Bell className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="text-gray-900 font-medium mb-2 leading-relaxed">
                            {notice.notice}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-gray-600">
                            <span>📅 {new Date(notice.sentAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric'
                            })}</span>
                            <span>🕐 {new Date(notice.sentAt).toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;