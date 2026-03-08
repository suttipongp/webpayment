document.addEventListener('DOMContentLoaded', function () {
  const receiveForm = document.getElementById('receiveForm');
  const phoneInput = document.getElementById('receivePhone');
  const accountNumberInput = document.getElementById('accountNumber');
  const qrcodeDiv = document.getElementById('receiveQrcode');
  const savedInfo = document.getElementById('savedInfo');
  const bankDetails = document.getElementById('bankDetails');
  const bankDetailsContent = document.getElementById('bankDetailsContent');
  const promptpaySection = document.getElementById('promptpaySection');
  const bankSection = document.getElementById('bankSection');
  const methodPromptpay = document.getElementById('methodPromptpay');
  const methodBank = document.getElementById('methodBank');
  const verifyAccountBtn = document.getElementById('verifyAccountBtn');
  const accountVerificationResult = document.getElementById('accountVerificationResult');
  const useAPICheckbox = document.getElementById('useAPI');
  const savedAccountsSelect = document.getElementById('savedAccounts');
  const deleteAccountBtn = document.getElementById('deleteAccountBtn');
  const saveAccountCheckbox = document.getElementById('saveAccount');
  const isDefaultCheckbox = document.getElementById('isDefaultAccount');

  // Bank names mapping
  const bankNamesMap = {
    'bangkok': 'ธนาคารกรุงเทพ',
    'bbl': 'ธนาคารกรุงเทพ',
    'kbank': 'ธนาคารกสิกรไทย',
    'ktb': 'ธนาคารกรุงไทย',
    'scb': 'ธนาคารไทยพาณิชย์',
    'bay': 'ธนาคารกรุงศรี',
    'tmb': 'ธนาคารทหารไทยธนชาต',
    'gsb': 'ธนาคารออมสิน',
    'kktb': 'ธนาคารเกียรตินาคิน',
    'baac': 'ธ.ก.ส.',
    'cimb': 'ธนาคารซีไอเอ็มบี ไทย',
    'uob': 'ธนาคารยูโอบี',
    'tisco': 'ธนาคารทิสโก้',
    'lhfg': 'ธนาคารแลนด์แอนด์เฮ้าส์',
    'icbc': 'ธนาคารไอซีบีซี',
    'other': 'ธนาคารอื่นๆ'
  };

  // Generate Bank Grid
  const bankGrid = document.getElementById('bankGrid');
  const bankInput = document.getElementById('bankName');

  // Bank configuration from css-finances-main
  const bankConfig = {
    'kbank': { color: '#138f2d', name: 'กสิกร', fullName: 'ธนาคารกสิกรไทย', logo: 'assets/kbank.svg' },
    'scb': { color: '#4e2e7f', name: 'ไทยพาณิชย์', fullName: 'ธนาคารไทยพาณิชย์', logo: 'assets/scb.svg' },
    'ktb': { color: '#1ba5e1', name: 'กรุงไทย', fullName: 'ธนาคารกรุงไทย', logo: 'assets/ktb.svg' },
    'bbl': { color: '#1e4598', name: 'กรุงเทพ', fullName: 'ธนาคารกรุงเทพ', logo: 'assets/bbl.svg' },
    'bay': { color: '#fec43b', name: 'กรุงศรี', fullName: 'ธนาคารกรุงศรีอยุธยา', logo: 'assets/bay.svg' },
    'ttb': { color: '#ffffff', name: 'TTB', fullName: 'ธนาคารทหารไทยธนชาต', logo: 'assets/ttb.svg' },
    'gsb': { color: '#eb198d', name: 'ออมสิน', fullName: 'ธนาคารออมสิน', logo: 'assets/gsb.svg' },
    'other': { color: '#6b7280', name: 'อื่นๆ', fullName: 'ธนาคารอื่นๆ', logo: null }
  };


  const popularBanks = ['kbank', 'scb', 'ktb', 'bbl', 'bay', 'ttb', 'gsb', 'other'];

  popularBanks.forEach(bankCode => {
    const config = bankConfig[bankCode];

    const card = document.createElement('div');
    card.className = 'bank-option-card';
    card.dataset.value = bankCode;

    if (config.logo) {
      // Use SVG logo (SVGs are white, need colored background)
      card.innerHTML = `
        <div class="bank-logo-wrapper" style="background: ${config.color};">
          <img src="${config.logo}" alt="${config.name}" class="bank-logo" 
               onerror="this.parentElement.innerHTML='<span class=\\'bank-abbr\\'>${bankCode.toUpperCase()}</span>';">
        </div>
        <span class="bank-name-text">${config.name}</span>
      `;
    } else {
      // For "other" - use emoji
      card.innerHTML = `
        <div class="bank-logo-wrapper" style="background: ${config.color};">
          <span class="bank-emoji">🏦</span>
        </div>
        <span class="bank-name-text">${config.name}</span>
      `;
    }

    card.addEventListener('click', function () {
      // Remove selected class from all
      document.querySelectorAll('.bank-option-card').forEach(c => c.classList.remove('selected'));
      // Add to this
      this.classList.add('selected');
      // Update hidden input
      bankInput.value = bankCode;
    });

    bankGrid.appendChild(card);
  });

  // Load saved accounts AFTER bank grid is created
  loadSavedAccounts();

  console.log('receive.js loaded successfully');

  // Handle payment method selection
  methodPromptpay.addEventListener('change', function () {
    if (this.checked) {
      promptpaySection.classList.remove('hidden');
      bankSection.classList.add('hidden');
      // Make promptpay fields required and bank fields optional
      phoneInput.setAttribute('required', '');
      accountNumberInput.removeAttribute('required');
      bankInput.removeAttribute('required');
      document.getElementById('accountName').removeAttribute('required');
    }
  });

  methodBank.addEventListener('change', function () {
    if (this.checked) {
      promptpaySection.classList.add('hidden');
      bankSection.classList.remove('hidden');
      // Make bank fields required and promptpay fields optional
      phoneInput.removeAttribute('required');
      accountNumberInput.setAttribute('required', '');
      bankInput.setAttribute('required', '');
      document.getElementById('accountName').setAttribute('required', '');
    }
  });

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

  // Account number validation
  accountNumberInput.addEventListener('input', function (e) {
    // Remove any non-digit characters
    let value = e.target.value.replace(/\D/g, '');

    // Limit to 15 digits max
    if (value.length > 15) {
      value = value.substring(0, 15);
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

  accountNumberInput.addEventListener('blur', function () {
    // Validate on blur
    const accountPattern = /^[0-9]{10,15}$/;
    const value = accountNumberInput.value;

    if (value && !accountPattern.test(value)) {
      accountNumberInput.setCustomValidity('เลขบัญชีควรเป็นตัวเลข 10-15 หลัก');
    } else {
      accountNumberInput.setCustomValidity('');
    }
  });

  // Saved accounts management
  savedAccountsSelect.addEventListener('change', handleAccountSelection);
  deleteAccountBtn.addEventListener('click', deleteSelectedAccount);

  verifyAccountBtn.addEventListener('click', async function () {
    const bankCode = bankInput.value;
    const accountNumber = accountNumberInput.value;

    if (!bankCode) {
      alert('กรุณาเลือกธนาคาร');
      return;
    }

    if (!accountNumber || accountNumber.length < 10) {
      alert('กรุณากรอกเลขบัญชีที่ถูกต้อง');
      return;
    }

    // Show verification in progress
    accountVerificationResult.innerHTML = `
      <div class="alert alert-info">
        <div class="spinner-border spinner-border-sm" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        กำลังตรวจสอบบัญชี...
      </div>
    `;
    accountVerificationResult.classList.remove('d-none');

    try {
      // Call the bank API to verify the account
      const result = await BankAPI.verifyAccount(bankCode, accountNumber);

      if (result.success && result.accountExists) {
        // Check if we have a saved account selected
        const selectedAccountIndex = savedAccountsSelect.value;
        const savedAccounts = JSON.parse(localStorage.getItem('savedBankAccounts') || '[]');
        const savedAccount = selectedAccountIndex !== 'new' ? savedAccounts[selectedAccountIndex] : null;

        // Use saved account name if available, otherwise use API result
        const displayName = savedAccount ? savedAccount.name : result.accountHolder;

        // Account exists, show success message
        accountVerificationResult.innerHTML = `
          <div class="alert alert-success">
            <strong>ตรวจสอบสำเร็จ</strong><br>
            ชื่อบัญชี: ${displayName}<br>
            ประเภทบัญชี: ${result.accountType}
          </div>
        `;

        // Auto-fill account name only if no saved account or field is empty
        const accountNameField = document.getElementById('accountName');
        if (!savedAccount && !accountNameField.value) {
          accountNameField.value = result.accountHolder;
        }
      } else {
        // Account doesn't exist or error occurred
        accountVerificationResult.innerHTML = `
          <div class="alert alert-warning">
            <strong>ไม่พบข้อมูลบัญชี</strong><br>
            กรุณาตรวจสอบเลขบัญชีและธนาคารที่เลือก
          </div>
        `;
      }
    } catch (error) {
      // Error occurred
      accountVerificationResult.innerHTML = `
        <div class="alert alert-danger">
          <strong>เกิดข้อผิดพลาด</strong><br>
          ไม่สามารถเชื่อมต่อกับระบบธนาคารได้ในขณะนี้
        </div>
      `;
      console.error('Account verification error:', error);
    }
  });

  receiveForm.addEventListener('submit', async function (e) {
    e.preventDefault();

    const isPromptpayMethod = methodPromptpay.checked;
    const useAPI = useAPICheckbox.checked;
    const amount = parseFloat(document.getElementById('receiveAmount').value);
    const size = parseInt(document.getElementById('receiveSize').value);

    // Validate based on selected payment method
    if (isPromptpayMethod) {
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

      // Show loading indicator
      qrcodeDiv.innerHTML = `
          <div class="text-center my-4">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-2">กำลังสร้าง QR Code...</p>
          </div>
        `;

      try {
        let payload;
        let apiResponse = null;

        // Use API if checked and available
        if (useAPI) {
          try {
            // Initialize Bank API for PromptPay
            await BankAPI.initialize('scb', { /* credentials would go here */ });

            // Generate QR via API
            apiResponse = await BankAPI.generateQR('scb', {
              useStandardQR: true,
              accountNumber: phoneValue.trim(),
              amount: amount,
              reference: `PP${Date.now()}`
            });

            payload = apiResponse.qrData;
          } catch (apiError) {
            console.error('Bank API error:', apiError);
            // Fallback to local generation
            payload = generatePromptPayPayload(phoneValue.trim(), amount);
          }
        } else {
          // Local generation
          payload = generatePromptPayPayload(phoneValue.trim(), amount);
        }

        // Generate QR code
        generateQRCode(payload, size, amount, {
          type: 'promptpay',
          phone: phoneValue.trim(),
          amount: amount,
          apiResponse: apiResponse
        });

      } catch (error) {
        qrcodeDiv.innerHTML = `
            <div class="alert alert-danger">
              เกิดข้อผิดพลาดในการสร้าง QR Code: ${error.message}
            </div>
          `;
        console.error('QR generation error:', error);
      }
    } else {
      // Bank account flow
      const bankName = bankInput.value;
      const accountValue = accountNumberInput.value;
      const accountName = document.getElementById('accountName').value.trim();

      if (!bankName) {
        alert('กรุณาเลือกธนาคาร');
        // Scroll to bank grid
        bankGrid.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      if (!accountValue || accountValue.length < 10) {
        alert('กรุณากรอกเลขบัญชีที่ถูกต้อง');
        accountNumberInput.focus();
        return;
      }

      if (!accountName) {
        alert('กรุณากรอกชื่อบัญชี');
        document.getElementById('accountName').focus();
        return;
      }

      // Save account if requested
      if (document.getElementById('saveAccount').checked) {
        saveAccountToStorage({
          bank: bankName,
          number: accountValue,
          name: accountName,
          isDefault: document.getElementById('isDefaultAccount').checked
        });
      }

      // Clear previous QR code
      qrcodeDiv.innerHTML = '';

      // Show loading indicator
      qrcodeDiv.innerHTML = `
        <div class="text-center my-4">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <p class="mt-2">กำลังสร้าง QR Code...</p>
        </div>
      `;

      try {
        let payload;
        let apiResponse = null;

        // Use API if checked and available
        if (useAPI) {
          try {
            // Initialize Bank API
            await BankAPI.initialize(bankName, { /* credentials would go here */ });

            // Generate QR via API
            apiResponse = await BankAPI.generateQR(bankName, {
              useStandardQR: true,
              bankCode: bankName,
              accountNumber: accountValue,
              accountName: accountName,
              amount: amount,
              reference: `BA${Date.now()}`
            });

            payload = apiResponse.qrData;
          } catch (apiError) {
            console.error('Bank API error:', apiError);
            // Fallback to local generation
            payload = generateBankTransferPayload(bankName, accountValue, accountName, amount);
          }
        } else {
          // Local generation
          payload = generateBankTransferPayload(bankName, accountValue, accountName, amount);
        }

        // Generate QR code
        generateQRCode(payload, size, amount, {
          type: 'bank',
          bank: bankName,
          accountNumber: accountValue,
          accountName: accountName,
          amount: amount,
          apiResponse: apiResponse
        });

      } catch (error) {
        qrcodeDiv.innerHTML = `
          <div class="alert alert-danger">
            เกิดข้อผิดพลาดในการสร้าง QR Code: ${error.message}
          </div>
        `;
        console.error('QR generation error:', error);
      }
    }
  });

  function generateQRCode(payload, size, amount, details) {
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
          qrcodeDiv.innerHTML = `
            <div class="alert alert-danger">
              เกิดข้อผิดพลาดในการสร้าง QR code
            </div>
          `;
          return;
        }

        // Clear loading indicator
        qrcodeDiv.innerHTML = '';

        // Add the QR canvas
        qrcodeDiv.appendChild(canvas);

        // If we have API data, show reference info
        if (details.apiResponse) {
          const apiInfo = document.createElement('div');
          apiInfo.className = 'alert alert-info mt-3';
          apiInfo.innerHTML = `
            <strong>ข้อมูลการชำระเงิน</strong><br>
            รหัสอ้างอิง: ${details.apiResponse.reference}<br>
            QR Code หมดอายุ: ${new Date(details.apiResponse.expiryTime).toLocaleString('th-TH')}
          `;
          qrcodeDiv.appendChild(apiInfo);
        }

        savedInfo.style.display = 'block';

        // Display payment details
        if (details.type === 'bank') {
          displayBankDetails(details.bank, details.accountNumber, details.accountName, details.amount);
        } else {
          displayPromptPayDetails(details.phone, details.amount);
        }

        // Add controls container
        const controlsDiv = document.createElement('div');
        controlsDiv.className = 'qr-controls mt-3 d-flex flex-wrap justify-content-center gap-2';
        qrcodeDiv.appendChild(controlsDiv);

        // Add download button
        const downloadBtn = document.createElement('button');
        downloadBtn.textContent = 'ดาวน์โหลด QR';
        downloadBtn.className = 'btn btn-success';
        downloadBtn.onclick = function () {
          const link = document.createElement('a');
          const prefix = details.type === 'bank' ? 'bank' : 'promptpay';
          link.download = `${prefix}-receive-${amount.toFixed(0)}บาท.png`;
          link.href = canvas.toDataURL('image/png');
          link.click();
        };

        controlsDiv.appendChild(downloadBtn);

        // Add share button for mobile
        if (navigator.share) {
          const shareBtn = document.createElement('button');
          shareBtn.textContent = 'แชร์ QR';
          shareBtn.className = 'btn btn-primary';
          shareBtn.onclick = async function () {
            try {
              let shareText = '';

              if (details.type === 'bank') {
                const bankNameText = bankNamesMap[details.bank] || 'ธนาคาร';
                shareText = `โอนเงินให้ฉัน ${details.amount} บาท\n${bankNameText}: ${details.accountNumber}\nชื่อบัญชี: ${details.accountName}`;

                if (details.apiResponse) {
                  shareText += `\nรหัสอ้างอิง: ${details.apiResponse.reference}`;
                }
              } else {
                shareText = `โอนเงินให้ฉันทาง PromptPay ${details.amount} บาท\nเบอร์โทร: ${details.phone}`;

                if (details.apiResponse) {
                  shareText += `\nรหัสอ้างอิง: ${details.apiResponse.reference}`;
                }
              }

              canvas.toBlob(async function (blob) {
                const file = new File([blob], "payment-qr.png", { type: "image/png" });
                await navigator.share({
                  title: 'QR รับเงิน',
                  text: shareText,
                  files: [file]
                });
              });
            } catch (err) {
              console.error('Error sharing:', err);
            }
          };

          controlsDiv.appendChild(shareBtn);
        }
      }
    );
  }

  function displayBankDetails(bankName, accountNumber, accountName, amount) {
    const bankNameText = bankNamesMap[bankName] || 'ธนาคาร';

    bankDetailsContent.innerHTML = `
      <div class="bank-detail-row">
        <div class="bank-detail-label">วิธีรับเงิน:</div>
        <div class="bank-detail-value">บัญชีธนาคาร</div>
      </div>
      <div class="bank-detail-row">
        <div class="bank-detail-label">ธนาคาร:</div>
        <div class="bank-detail-value">${bankNameText}</div>
      </div>
      <div class="bank-detail-row">
        <div class="bank-detail-label">เลขที่บัญชี:</div>
        <div class="bank-detail-value">${formatAccountNumber(accountNumber)}</div>
      </div>
      <div class="bank-detail-row">
        <div class="bank-detail-label">ชื่อบัญชี:</div>
        <div class="bank-detail-value">${accountName}</div>
      </div>
      <div class="bank-detail-row">
        <div class="bank-detail-label">จำนวนเงิน:</div>
        <div class="bank-detail-value">${amount.toFixed(2)} บาท</div>
      </div>
    `;

    bankDetails.style.display = 'block';
  }

  function displayPromptPayDetails(phone, amount) {
    bankDetailsContent.innerHTML = `
      <div class="bank-detail-row">
        <div class="bank-detail-label">วิธีรับเงิน:</div>
        <div class="bank-detail-value">PromptPay</div>
      </div>
      <div class="bank-detail-row">
        <div class="bank-detail-label">เบอร์โทรศัพท์:</div>
        <div class="bank-detail-value">${formatPhoneNumber(phone)}</div>
      </div>
      <div class="bank-detail-row">
        <div class="bank-detail-label">จำนวนเงิน:</div>
        <div class="bank-detail-value">${amount.toFixed(2)} บาท</div>
      </div>
    `;

    bankDetails.style.display = 'block';
  }

  function formatPhoneNumber(phone) {
    // Format: 08X-XXX-XXXX
    return `${phone.substring(0, 3)}-${phone.substring(3, 6)}-${phone.substring(6)}`;
  }

  function formatAccountNumber(number) {
    // Format account number with spaces for readability
    // Example: 1234567890 -> 123-4-56789-0
    if (number.length === 10) {
      return `${number.substring(0, 3)}-${number.substring(3, 4)}-${number.substring(4, 9)}-${number.substring(9)}`;
    } else {
      // Simple spacing every 3 digits for other lengths
      return number.replace(/(\d{3})(?=\d)/g, '$1-');
    }
  }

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
      (amount ? '010212' : '010211') + // Point of Initiation Method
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

  // --- Saved Accounts Functions ---

  function loadSavedAccounts() {
    const accounts = JSON.parse(localStorage.getItem('savedBankAccounts') || '[]');
    const defaultAccount = accounts.find(acc => acc.isDefault);

    // Clear existing options except "New"
    while (savedAccountsSelect.options.length > 1) {
      savedAccountsSelect.remove(1);
    }

    accounts.forEach((acc, index) => {
      const option = document.createElement('option');
      option.value = index;
      const bankName = bankNamesMap[acc.bank] || acc.bank;
      option.text = `${bankName} - ${acc.number} (${acc.name})${acc.isDefault ? ' [Default]' : ''}`;
      savedAccountsSelect.add(option);
    });

    // Select default if exists and no selection made yet (or new)
    if (defaultAccount && savedAccountsSelect.value === 'new') {
      const defaultIndex = accounts.findIndex(acc => acc.isDefault);
      savedAccountsSelect.value = defaultIndex;
      handleAccountSelection();
    }
  }

  function handleAccountSelection() {
    const selectedValue = savedAccountsSelect.value;
    const deleteBtn = document.getElementById('deleteAccountBtn');

    if (selectedValue === 'new') {
      // Clear fields
      bankInput.value = '';
      document.querySelectorAll('.bank-option-card').forEach(c => c.classList.remove('selected'));

      accountNumberInput.value = '';
      document.getElementById('accountName').value = '';
      deleteBtn.style.display = 'none';
      document.getElementById('saveAccount').checked = false;
      document.getElementById('isDefaultAccount').checked = false;
    } else {
      // Load selected account
      const accounts = JSON.parse(localStorage.getItem('savedBankAccounts') || '[]');
      const account = accounts[selectedValue];

      if (account) {
        bankInput.value = account.bank;
        // Update visual selection
        document.querySelectorAll('.bank-option-card').forEach(c => {
          if (c.dataset.value === account.bank) {
            c.classList.add('selected');
          } else {
            c.classList.remove('selected');
          }
        });

        accountNumberInput.value = account.number;
        document.getElementById('accountName').value = account.name;
        deleteBtn.style.display = 'inline-block';

        // Uncheck save options as it's already saved
        document.getElementById('saveAccount').checked = false;
        document.getElementById('isDefaultAccount').checked = account.isDefault;
      }
    }
  }

  function deleteSelectedAccount() {
    const selectedValue = savedAccountsSelect.value;
    if (selectedValue === 'new') return;

    if (confirm('คุณต้องการลบบัญชีนี้ใช่หรือไม่?')) {
      const accounts = JSON.parse(localStorage.getItem('savedBankAccounts') || '[]');
      accounts.splice(selectedValue, 1);
      localStorage.setItem('savedBankAccounts', JSON.stringify(accounts));

      loadSavedAccounts();
      savedAccountsSelect.value = 'new';
      handleAccountSelection();
    }
  }

  function saveAccountToStorage(accountData) {
    let accounts = JSON.parse(localStorage.getItem('savedBankAccounts') || '[]');

    // If setting as default, clear other defaults
    if (accountData.isDefault) {
      accounts.forEach(acc => acc.isDefault = false);
    }

    // Check if account already exists (by number and bank)
    const existingIndex = accounts.findIndex(acc =>
      acc.bank === accountData.bank && acc.number === accountData.number
    );

    if (existingIndex >= 0) {
      accounts[existingIndex] = accountData;
    } else {
      accounts.push(accountData);
    }

    localStorage.setItem('savedBankAccounts', JSON.stringify(accounts));
    loadSavedAccounts();

    // Select the saved account
    const newIndex = existingIndex >= 0 ? existingIndex : accounts.length - 1;
    savedAccountsSelect.value = newIndex;
    handleAccountSelection();
  }

  // Function to generate a text-based payload for bank transfers
  function generateBankTransferPayload(bankName, accountNumber, accountName, amount) {
    // Simulate Bill Payment (Tag 30) for Bank Account
    // This creates a valid QR structure, though the Biller ID is simulated

    // Map bank name to a code (simplified)
    const bankCodes = {
      'kbank': '0004', 'ktb': '0006', 'scb': '0014', 'bay': '0025',
      'bbl': '0002', 'gsb': '0030', 'tmb': '0011'
    };
    const bankCode = bankCodes[bankName] || '0000';

    // Pad bank code to create a dummy Biller ID (15 digits)
    const billerId = (bankCode + '0000000000000').substring(0, 15);
    const ref1 = accountNumber.replace(/\D/g, '');

    let payload = '000201'; // Format
    payload += (amount ? '010212' : '010211'); // Dynamic/Static

    const targetBlock = '0016A000000677010112' + // Bill Payment AID
      '01' + ('00' + billerId.length).slice(-2) + billerId +
      '02' + ('00' + ref1.length).slice(-2) + ref1;

    payload += '30' + ('00' + targetBlock.length).slice(-2) + targetBlock;

    payload += '5802TH';
    payload += '5303764'; // THB

    if (amount && !isNaN(amount)) {
      const amtStr = amount.toFixed(2);
      payload += '54' + ('00' + amtStr.length).slice(-2) + amtStr;
    }

    payload += '6304';
    payload += crc16(payload);

    return payload;
  }
});

