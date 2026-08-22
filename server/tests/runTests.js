/* ==========================================================================
   DAYFLOW HRMS - Automated Verification Test Suite
   ========================================================================== */

import http from 'http';

const BASE_URL = 'http://localhost:5000/api';

function request(method, path, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${BASE_URL}${path}`);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, body });
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Running Dayflow HRMS Backend API Verification Tests...\n');
  let passed = 0;
  let failed = 0;

  try {
    // Test 1: Health Check
    const health = await request('GET', '/health');
    if (health.status === 200 && health.body.status === 'online') {
      console.log('✅ TEST 1 PASSED: API Health Endpoint is online');
      passed++;
    } else {
      console.error('❌ TEST 1 FAILED:', health);
      failed++;
    }

    // Test 2: Admin Login
    const adminLogin = await request('POST', '/auth/login', {
      email: 'admin@dayflow.com',
      password: 'Admin@123'
    });

    let adminToken = null;
    if (adminLogin.status === 200 && adminLogin.body.token && adminLogin.body.user.role === 'ADMIN') {
      adminToken = adminLogin.body.token;
      console.log('✅ TEST 2 PASSED: Admin Login & JWT Issuance successful');
      passed++;
    } else {
      console.error('❌ TEST 2 FAILED:', adminLogin);
      failed++;
    }

    // Test 3: Employee Login
    const empLogin = await request('POST', '/auth/login', {
      email: 'harsith@dayflow.com',
      password: 'Employee@123'
    });

    let empToken = null;
    if (empLogin.status === 200 && empLogin.body.token && empLogin.body.user.role === 'EMPLOYEE') {
      empToken = empLogin.body.token;
      console.log('✅ TEST 3 PASSED: Employee Login & JWT Issuance successful');
      passed++;
    } else {
      console.error('❌ TEST 3 FAILED:', empLogin);
      failed++;
    }

    // Test 4: RBAC Server-Side Enforcement (Employee calling Admin route must get 403 Forbidden)
    const rbacCheck = await request('GET', '/employees', null, empToken);
    if (rbacCheck.status === 403) {
      console.log('✅ TEST 4 PASSED: RBAC Server-Side Enforcement (Employee denied /employees -> 403 Forbidden)');
      passed++;
    } else {
      console.error('❌ TEST 4 FAILED: Expected 403 Forbidden, got:', rbacCheck.status);
      failed++;
    }

    // Test 5: Admin Employee List
    const adminEmpList = await request('GET', '/employees', null, adminToken);
    if (adminEmpList.status === 200 && Array.isArray(adminEmpList.body.employees)) {
      console.log(`✅ TEST 5 PASSED: Admin fetched ${adminEmpList.body.employees.length} employees`);
      passed++;
    } else {
      console.error('❌ TEST 5 FAILED:', adminEmpList);
      failed++;
    }

    // Test 6: Attendance Check-In / History
    const attMy = await request('GET', '/attendance/my', null, empToken);
    if (attMy.status === 200 && Array.isArray(attMy.body.attendance)) {
      console.log('✅ TEST 6 PASSED: Employee Attendance history fetched');
      passed++;
    } else {
      console.error('❌ TEST 6 FAILED:', attMy);
      failed++;
    }

    // Summary
    console.log(`\n=======================================================`);
    console.log(`📊 TEST VERIFICATION SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log(`=======================================================\n`);

  } catch (err) {
    console.error('Test execution error:', err);
  }
}

runTests();
