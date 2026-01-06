const Notice = require('../models/Notice');
const Student = require('../models/Student');

// Send notice to students
exports.sendNotice = async (req, res) => {
  try {
    console.log('📥 Received notice request:');
    console.log('Body:', JSON.stringify(req.body, null, 2));
    console.log('User:', req.user);

    // Accept both old and new field names for compatibility
    const noticeMessage = req.body.notice || req.body.message;
    const sendType = req.body.sendType || req.body.sendTo;
    const recipients = req.body.recipients || req.body.studentIds || [];

    console.log('Parsed values:');
    console.log('- noticeMessage:', noticeMessage);
    console.log('- sendType:', sendType);
    console.log('- recipients:', recipients);

    // Validate
    if (!noticeMessage || noticeMessage.trim() === '') {
      console.log('❌ Validation failed: Notice message is empty');
      return res.status(400).json({
        success: false,
        message: 'Notice message is required'
      });
    }

    if (!sendType || !['all', 'specific'].includes(sendType)) {
      console.log('❌ Validation failed: Invalid send type');
      return res.status(400).json({
        success: false,
        message: 'Invalid send type'
      });
    }

    if (sendType === 'specific' && (!recipients || recipients.length === 0)) {
      console.log('❌ Validation failed: No recipients selected');
      return res.status(400).json({
        success: false,
        message: 'Please select at least one student'
      });
    }

    console.log('✅ Validation passed');

    // Get recipient list
    let studentIds = [];
    if (sendType === 'all') {
      const allStudents = await Student.find({}, '_id');
      studentIds = allStudents.map(s => s._id);
      console.log(`📤 Sending to all students (${studentIds.length} students)`);
    } else {
      studentIds = recipients;
      console.log(`📤 Sending to ${studentIds.length} specific students`);
    }

    // Create notice
    const notice = new Notice({
      notice: noticeMessage,
      sendType: sendType,
      recipients: studentIds,
      sentBy: req.user.id,
      sentAt: new Date()
    });

    await notice.save();
    console.log('✅ Notice created successfully');
    console.log('Notice ID:', notice._id);

    res.status(201).json({
      success: true,
      message: 'Notice sent successfully',
      notice: {
        id: notice._id,
        message: notice.notice,
        sentTo: sendType,
        recipientCount: studentIds.length
      }
    });

  } catch (error) {
    console.error('❌ Error in sendNotice:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send notice',
      error: error.message
    });
  }
};

// Get all notices (for admin)
exports.getAllNotices = async (req, res) => {
  try {
    const notices = await Notice.find()
      .populate('sentBy', 'name email')
      .sort({ sentAt: -1 })
      .limit(50);

    res.json({
      success: true,
      notices
    });
  } catch (error) {
    console.error('Error fetching notices:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notices',
      error: error.message
    });
  }
};

// Get notices for a specific student
exports.getStudentNotices = async (req, res) => {
  try {
    const studentId = req.user.id;

    const notices = await Notice.find({
      $or: [
        { sendType: 'all' },
        { recipients: studentId }
      ]
    })
      .populate('sentBy', 'name')
      .sort({ sentAt: -1 })
      .limit(50);

    res.json({
      success: true,
      notices
    });
  } catch (error) {
    console.error('Error fetching student notices:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notices',
      error: error.message
    });
  }
};