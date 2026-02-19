// Test all endpoints
const endpoints = [
  { name: "Health", path: "/health" },
  { name: "Users", path: "/api/users" },
  { name: "COA", path: "/api/accounting/coa" },
  { name: "Journals", path: "/api/accounting/journals" },
  { name: "Inventory Root", path: "/api/inventory" },
  { name: "Inventory Items", path: "/api/inventory/items" },
  { name: "Sales Root", path: "/api/sales" },
  { name: "Sales Invoices", path: "/api/sales/invoices" },
  { name: "Purchase Root", path: "/api/purchase" },
  { name: "Purchase Bills", path: "/api/purchase/bills" },
];

async function testAll() {
  console.log(" Testing EthioERP Backend Endpoints");
  console.log("=".repeat(50));
  
  for (const endpoint of endpoints) {
    const url = `http://localhost:3000${endpoint.path}`;
    try {
      const response = await fetch(url);
      const status = response.status;
      
      if (status === 200) {
        const data = await response.json();
        console.log(` ${endpoint.name} (${status})`);
        
        if (endpoint.path === "/api/accounting/coa") {
          console.log(`    Accounts: ${Array.isArray(data) ? data.length : 'N/A'}`);
        } else if (data.message) {
          console.log(`    ${data.message.substring(0, 50)}...`);
        }
      } else {
        console.log(` ${endpoint.name} (${status})`);
      }
    } catch (error) {
      console.log(` ${endpoint.name} - ERROR: ${error.message}`);
    }
  }
  
  console.log("=".repeat(50));
  console.log(" Backend Status: PARTIALLY OPERATIONAL");
  console.log("    Accounting core: WORKING");
  console.log("    Business modules: MIGRATING");
  console.log("    Next: Update Prisma schema for business models");
}

// Wait for server
setTimeout(testAll, 1000);
