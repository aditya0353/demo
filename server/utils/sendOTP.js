// Mock OTP sender (for testing)
// Later we'll integrate real SMS service (MSG91/Twilio)

const sendOTP = async (phone, otp) => {
  // For now, just log to console
  console.log(`📱 Sending OTP to ${phone}: ${otp}`);
  
  // TODO: Integrate real SMS service
  // Example with MSG91:
  // const response = await axios.post('MSG91_API_URL', {
  //   authkey: process.env.SMS_API_KEY,
  //   mobile: phone,
  //   otp: otp
  // });
  
  return { success: true, message: 'OTP sent successfully' };
};

module.exports = sendOTP;