import { useState } from 'react';
import { X, Send, CheckCircle, AlertCircle, Bell, Users } from 'lucide-react';
import { getApiUrl } from '../../config';

const SendNoticeModal = ({ onClose, students }) => {
  const [noticeData, setNoticeData] = useState({
    message: '',
    sendTo: 'all',
    selectedStudents: []
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNoticeData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'sendTo' && value === 'all') {
      setNoticeData(prev => ({ ...prev, selectedStudents: [] }));
    }
  };

  const handleStudentSelect = (studentId) => {
    setNoticeData(prev => {
      const isSelected = prev.selectedStudents.includes(studentId);
      return {
        ...prev,
        selectedStudents: isSelected
          ? prev.selectedStudents.filter(id => id !== studentId)
          : [...prev.selectedStudents, studentId]
      };
    });
  };

  const handleSelectAll = () => {
    if (noticeData.selectedStudents.length === students.length) {
      setNoticeData(prev => ({ ...prev, selectedStudents: [] }));
    } else {
      setNoticeData(prev => ({ 
        ...prev, 
        selectedStudents: students.map(s => s._id) 
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!noticeData.message.trim()) {
      setMessage({ type: 'error', text: 'Please enter a notice message' });
      return;
    }

    if (noticeData.sendTo === 'specific' && noticeData.selectedStudents.length === 0) {
      setMessage({ type: 'error', text: 'Please select at least one student' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('token');
      
      // FIXED: Correct field names matching backend
      const payload = {
        notice: noticeData.message,           // Backend expects "notice"
        sendType: noticeData.sendTo,          // Backend expects "sendType"
        recipients: noticeData.sendTo === 'specific' ? noticeData.selectedStudents : []  // Backend expects "recipients"
      };

      console.log('🔍 Sending notice:', payload);

      const response = await fetch(getApiUrl('/api/notices/send'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      console.log('📥 Response:', data);

      if (data.success) {
        setMessage({ type: 'success', text: data.message || 'Notice sent successfully!' });
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to send notice' });
      }
    } catch (error) {
      console.error('❌ Error:', error);
      setMessage({ type: 'error', text: 'Error sending notice. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-purple-500 to-pink-600 text-white p-6 rounded-t-2xl flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <Bell size={28} />
            <h2 className="text-2xl font-bold">Send Notice</h2>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-white/20 p-2 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {message.text && (
            <div className={`p-4 rounded-lg flex items-center gap-3 ${
              message.type === 'success' 
                ? 'bg-green-50 text-green-800 border border-green-200' 
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {message.type === 'success' ? (
                <CheckCircle size={20} className="flex-shrink-0" />
              ) : (
                <AlertCircle size={20} className="flex-shrink-0" />
              )}
              <p className="text-sm">{message.text}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notice Message *
            </label>
            <textarea
              name="message"
              value={noticeData.message}
              onChange={handleChange}
              rows="5"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              placeholder="Enter your notice message here..."
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              {noticeData.message.length} / 500 characters
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Send To *
            </label>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:bg-purple-50 hover:border-purple-300 transition-colors">
                <input
                  type="radio"
                  name="sendTo"
                  value="all"
                  checked={noticeData.sendTo === 'all'}
                  onChange={handleChange}
                  className="w-4 h-4 text-purple-600"
                />
                <div className="flex items-center gap-2 flex-1">
                  <Users className="text-purple-600" size={20} />
                  <div>
                    <p className="font-medium text-gray-800">All Students</p>
                    <p className="text-xs text-gray-500">Send to everyone ({students.length} students)</p>
                  </div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:bg-purple-50 hover:border-purple-300 transition-colors">
                <input
                  type="radio"
                  name="sendTo"
                  value="specific"
                  checked={noticeData.sendTo === 'specific'}
                  onChange={handleChange}
                  className="w-4 h-4 text-purple-600"
                />
                <div className="flex items-center gap-2 flex-1">
                  <Users className="text-purple-600" size={20} />
                  <div>
                    <p className="font-medium text-gray-800">Specific Students</p>
                    <p className="text-xs text-gray-500">Choose individual students</p>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {noticeData.sendTo === 'specific' && (
            <div className="border-2 border-purple-200 rounded-lg p-4 bg-purple-50">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                  <Users size={18} className="text-purple-600" />
                  Select Students
                </h3>
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                >
                  {noticeData.selectedStudents.length === students.length ? 'Deselect All' : 'Select All'}
                </button>
              </div>
              
              <div className="max-h-60 overflow-y-auto space-y-2">
                {students.map(student => (
                  <label
                    key={student._id}
                    className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:bg-purple-50 hover:border-purple-300 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={noticeData.selectedStudents.includes(student._id)}
                      onChange={() => handleStudentSelect(student._id)}
                      className="w-4 h-4 text-purple-600 rounded"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{student.name}</p>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span>📱 {student.phone}</span>
                        {student.seatNumber && <span>💺 Seat #{student.seatNumber}</span>}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
              
              <p className="text-sm text-purple-700 mt-3 font-medium">
                {noticeData.selectedStudents.length} student(s) selected
              </p>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> Students will see this notice in their notifications section immediately after you send it.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg hover:from-purple-600 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  Sending...
                </>
              ) : (
                <>
                  <Send size={20} />
                  Send Notice
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SendNoticeModal;