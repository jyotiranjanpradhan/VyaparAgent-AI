import axios from 'axios';

const API = 'http://localhost:5000/api';

async function run() {
  try {
    console.log('Fetching inventory...');
    const inv = await axios.get(`${API}/inventory`);
    console.log('Inventory count:', inv.data.length);

    // Attempt to order 1000 units of product id 1
    console.log('Creating order for 1000 units of product 1...');
    const resp = await axios.post(`${API}/orders`, {
      customerName: 'Test Customer',
      productId: 1,
      quantity: 1000
    });

    console.log('Order response:', JSON.stringify(resp.data, null, 2));
  } catch (err) {
    if (err.response) {
      console.error('Error response:', err.response.data);
    } else {
      console.error(err.message);
    }
    process.exit(1);
  }
}

run();
