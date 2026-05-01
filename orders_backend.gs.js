// POST request handler: Accepts a JSON payload
function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    let headers = [];
    if (sheet.getLastColumn() > 0) {
      headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    }
    
    // Parse the incoming JSON data
    let body;
    if (e && e.postData && e.postData.contents) {
      body = JSON.parse(e.postData.contents);
    } else {
      return ContentService.createTextOutput(JSON.stringify({ error: "No post data found" }))
                           .setMimeType(ContentService.MimeType.JSON);
    }

    const action = body.action || "create";

    if (action === "create") {
      // 1) Auto-generate a unique Order ID and Timestamp
      const orderId = "ORD-" + new Date().getTime() + "-" + Math.floor(Math.random() * 1000);
      const timestamp = new Date().toISOString();
      const status = "To Pay"; // Default status for new orders
      
      const newRowData = [];
      const orderData = body.order;
      
      // Add standard columns
      orderData.orderId = orderId;
      orderData.timestamp = timestamp;
      orderData.status = status;
      
      // Auto-create header columns if they don't exist
      for (const key in orderData) {
        if (!headers.includes(key)) {
          sheet.getRange(1, headers.length + 1).setValue(key);
          headers.push(key);
        }
      }

      // Map JSON data to corresponding columns
      for (let i = 0; i < headers.length; i++) {
        const headerName = headers[i];
        newRowData.push(orderData[headerName] || "");
      }
      
      sheet.appendRow(newRowData);
      
      return ContentService.createTextOutput(JSON.stringify({ success: true, message: "Order created successfully", orderId: orderId }))
                           .setMimeType(ContentService.MimeType.JSON);
    
    } else if (action === "update_status") {
      // 2) Update order status 
      const orderId = body.orderId;
      const newStatus = body.status;
      
      if (!orderId || !newStatus) {
         return ContentService.createTextOutput(JSON.stringify({ error: "Missing orderId or status" }))
                              .setMimeType(ContentService.MimeType.JSON);
      }
      
      const idColIndex = headers.indexOf("orderId");
      const statusColIndex = headers.indexOf("status");
      
      if (idColIndex === -1 || statusColIndex === -1) {
         return ContentService.createTextOutput(JSON.stringify({ error: "Could not find orderId or status column in sheet" }))
                              .setMimeType(ContentService.MimeType.JSON);
      }
      
      const data = sheet.getDataRange().getValues();
      let updated = false;
      for (let i = 1; i < data.length; i++) {
        if (data[i][idColIndex] == orderId) {
          sheet.getRange(i + 1, statusColIndex + 1).setValue(newStatus);
          updated = true;
          break;
        }
      }
      
      if (updated) {
        return ContentService.createTextOutput(JSON.stringify({ success: true, message: "Order status updated" }))
                             .setMimeType(ContentService.MimeType.JSON);
      } else {
        return ContentService.createTextOutput(JSON.stringify({ error: "Order not found" }))
                             .setMimeType(ContentService.MimeType.JSON);
      }

    } else if (action === "delete") {
      // 3) Delete an order entirely from the sheet
      const orderId = body.orderId;
      if (!orderId) {
        return ContentService.createTextOutput(JSON.stringify({ error: "Missing orderId" }))
                             .setMimeType(ContentService.MimeType.JSON);
      }

      const idColIndex = headers.indexOf("orderId");
      if (idColIndex === -1) {
        return ContentService.createTextOutput(JSON.stringify({ error: "Sheet doesn't have an orderId column yet" }))
                             .setMimeType(ContentService.MimeType.JSON);
      }

      const data = sheet.getDataRange().getValues();
      let deleted = false;
      // Start from the bottom up to safely delete rows without shifting iterators
      for (let i = data.length - 1; i > 0; i--) {
        if (data[i][idColIndex] == orderId) {
          sheet.deleteRow(i + 1);
          deleted = true;
          break;
        }
      }

      if (deleted) {
         return ContentService.createTextOutput(JSON.stringify({ success: true, message: "Order deleted successfully" }))
                              .setMimeType(ContentService.MimeType.JSON);
      } else {
         return ContentService.createTextOutput(JSON.stringify({ error: "Order not found" }))
                              .setMimeType(ContentService.MimeType.JSON);
      }
    } else if (action === "signup") {
      // 4) User Sign Up
      const userSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Users") || SpreadsheetApp.getActiveSpreadsheet().insertSheet("Users");
      
      // Ensure headers exist
      if (userSheet.getLastColumn() === 0) {
        userSheet.getRange(1, 1, 1, 5).setValues([["timestamp", "firstname", "lastname", "email", "password"]]);
      }
      
      const userHeaders = userSheet.getRange(1, 1, 1, userSheet.getLastColumn()).getValues()[0];
      const userData = body.userData;
      const email = userData.email.toLowerCase().trim();
      
      // Check if email already exists
      const emailColIndex = userHeaders.indexOf("email");
      const existingData = userSheet.getDataRange().getValues();
      for (let i = 1; i < existingData.length; i++) {
        if (existingData[i][emailColIndex].toString().toLowerCase().trim() === email) {
          return ContentService.createTextOutput(JSON.stringify({ error: "Email already registered" }))
                               .setMimeType(ContentService.MimeType.JSON);
        }
      }
      
      // Append new user
      const timestamp = new Date().toISOString();
      const newRow = [];
      userData.timestamp = timestamp;
      userData.email = email; // saved trimmed/lowercase
      
      for (let i = 0; i < userHeaders.length; i++) {
        newRow.push(userData[userHeaders[i]] || "");
      }
      
      userSheet.appendRow(newRow);
      
      return ContentService.createTextOutput(JSON.stringify({ success: true, message: "Registration successful" }))
                           .setMimeType(ContentService.MimeType.JSON);

    } else if (action === "login") {
      // 5) User Login
      const userSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Users");
      if (!userSheet) {
        return ContentService.createTextOutput(JSON.stringify({ error: "User database not initialized" }))
                             .setMimeType(ContentService.MimeType.JSON);
      }
      
      const userHeaders = userSheet.getRange(1, 1, 1, userSheet.getLastColumn()).getValues()[0];
      const email = body.email.toLowerCase().trim();
      const password = body.password;
      
      const emailColIndex = userHeaders.indexOf("email");
      const passColIndex = userHeaders.indexOf("password");
      const data = userSheet.getDataRange().getValues();
      
      for (let i = 1; i < data.length; i++) {
        if (data[i][emailColIndex].toString().toLowerCase().trim() === email && data[i][passColIndex].toString() === password) {
          const userObj = {};
          for (let j = 0; j < userHeaders.length; j++) {
            if (userHeaders[j] !== "password") { // Don't return password
              userObj[userHeaders[j]] = data[i][j];
            }
          }
          return ContentService.createTextOutput(JSON.stringify({ success: true, user: userObj }))
                               .setMimeType(ContentService.MimeType.JSON);
        }
      }
      
      return ContentService.createTextOutput(JSON.stringify({ error: "Invalid email or password" }))
                           .setMimeType(ContentService.MimeType.JSON);

    } else {
      return ContentService.createTextOutput(JSON.stringify({ error: "Unknown action" }))
                           .setMimeType(ContentService.MimeType.JSON);
    }
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ error: error.message }))
                         .setMimeType(ContentService.MimeType.JSON);
  }
}

// GET request handler: Returns orders, filtered by email if provided
function doGet(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify([]))
                           .setMimeType(ContentService.MimeType.JSON);
    }
    
    const headers = data[0];
    const results = [];
    
    // Check if an email parameter was passed via the URL query string
    const targetEmail = e.parameter.email;
    const emailColIndex = headers.indexOf("email");

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      
      // If filtering by email, skip rows that don't match
      if (targetEmail && emailColIndex !== -1) {
        if (String(row[emailColIndex]).toLowerCase().trim() !== String(targetEmail).toLowerCase().trim()) {
           continue; 
        }
      }

      const rowObj = {};
      for (let j = 0; j < headers.length; j++) {
        rowObj[headers[j]] = row[j];
      }
      results.push(rowObj);
    }
    
    // Serve JSON mapping headers to values
    return ContentService.createTextOutput(JSON.stringify(results))
                         .setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ error: error.message }))
                         .setMimeType(ContentService.MimeType.JSON);
  }
}

// Required to allow cross-origin requests
function doOptions(e) {
  return ContentService.createTextOutput("")
    .setMimeType(ContentService.MimeType.JSON)
    .setHeader("Access-Control-Allow-Origin", "*")
    .setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
    .setHeader("Access-Control-Allow-Headers", "Content-Type");
}
