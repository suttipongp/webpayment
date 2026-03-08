document.addEventListener('DOMContentLoaded', function () {
  const qrForm = document.getElementById('qrForm');
  const phoneInput = document.getElementById('phone');
  const qrcodeDiv = document.getElementById('qrcode');

  // Phone input validation and formatting
  phoneInput.addEventListener('input', function (e) {
    // Remove any non-digit characters
    let value = e.target.value.replace(/\D/g, '');

    // Make sure it starts with '0'
    if (value.length > 0 && value[0] !== '0') {
      value = '0' + value.substring(0, 9);
    }

    // Limit to 10 digits for Thai phone numbers
    if (value.length > 10) {
      value = value.substring(0, 10);
    }

    // Update the input value
    e.target.value = value;
  });

  phoneInput.addEventListener('blur', function () {
    // Validate on blur
    const phonePattern = /^0[6-9][0-9]{8}$/;
    const value = phoneInput.value;

    if (value && !phonePattern.test(value)) {
      phoneInput.setCustomValidity('กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง (เช่น 0812345678)');
    } else {
      phoneInput.setCustomValidity('');
    }
  });

  qrForm.addEventListener('submit', function (e) {
    e.preventDefault();

    // Validate phone number
    const phonePattern = /^0[6-9][0-9]{8}$/;
    const phoneValue = phoneInput.value;

    if (!phonePattern.test(phoneValue)) {
      alert('กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง (เช่น 0812345678)');
      phoneInput.focus();
      return;
    }

    // Clear previous QR code
    qrcodeDiv.innerHTML = '';

    // Get form values
    const phone = phoneValue.trim();
    const amount = parseFloat(document.getElementById('amount').value);
    const size = parseInt(document.getElementById('size').value);

    // Generate PromptPay payload
    const payload = generatePromptPayPayload(phone, amount);

    // Generate QR code
    QRCode.toCanvas(
      document.createElement('canvas'),
      payload,
      {
        width: size,
        margin: 4,
        errorCorrectionLevel: 'M'
      },
      function (error, canvas) {
        if (error) {
          console.error('Error generating QR code:', error);
          alert('เกิดข้อผิดพลาดในการสร้าง QR code');
          return;
        }

        qrcodeDiv.appendChild(canvas);

        // Add download button
        const downloadBtn = document.createElement('button');
        downloadBtn.textContent = 'ดาวน์โหลด QR';
        downloadBtn.className = 'download-btn';
        downloadBtn.onclick = function () {
          const link = document.createElement('a');
          link.download = 'promptpay-qr.png';
          link.href = canvas.toDataURL('image/png');
          link.click();
        };

        qrcodeDiv.appendChild(downloadBtn);
      }
    );
  });

  // Function to generate PromptPay payload
  function generatePromptPayPayload(phoneNumber, amount) {
    // Sanitize phone number
    let target = phoneNumber.replace(/\D/g, '');

    // Format target (Phone or ID)
    // Assume phone number for now (starts with 0)
    let targetType = '01'; // Mobile Number
    if (target.length >= 10 && target.startsWith('0')) {
      // Convert 08x... to 668x...
      target = '0066' + target.substring(1);
    }

    // Tag 29: Merchant Account Information
    const targetBlock = '0016A000000677010111' + // AID
      targetType +
      ('00' + target.length).slice(-2) +
      target;

    const targetLen = ('00' + targetBlock.length).slice(-2);

    let payload = '000201' + // Payload Format Indicator
      (amount ? '010212' : '010211') + // Point of Initiation Method (12=Dynamic, 11=Static)
      '29' + targetLen + targetBlock +
      '5802TH' + // Country Code
      '5303764'; // Transaction Currency (THB)

    // Add amount if provided
    if (amount && !isNaN(amount)) {
      const amtStr = amount.toFixed(2);
      const amtLen = ('00' + amtStr.length).slice(-2);
      payload += '54' + amtLen + amtStr;
    }

    // Add CRC
    payload += '6304'; // Checksum ID and Length
    const crc = crc16(payload);

    return payload + crc;
  }

  // CRC16-CCITT (0xFFFF) implementation
  function crc16(data) {
    let crc = 0xFFFF;
    for (let i = 0; i < data.length; i++) {
      let x = ((crc >> 8) ^ data.charCodeAt(i)) & 0xFF;
      x ^= x >> 4;
      crc = ((crc << 8) ^ (x << 12) ^ (x << 5) ^ x) & 0xFFFF;
    }
    return ('0000' + crc.toString(16).toUpperCase()).slice(-4);
  }
});
