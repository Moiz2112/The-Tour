const net = require('net');

// Simple MongoDB wire protocol mock server
const server = net.createServer((socket) => {
  console.log('MongoDB client connected');
  
  socket.on('data', (data) => {
    // MongoDB wire protocol response
    // This is a minimal implementation to make mongoose connect
    socket.write(data); // Echo back for now
  });

  socket.on('end', () => {
    console.log('MongoDB client disconnected');
  });

  socket.on('error', (err) => {
    console.error('Socket error:', err);
  });
});

server.listen(27017, 'localhost', () => {
  console.log('Mock MongoDB server listening on localhost:27017');
});

server.on('error', (err) => {
  console.error('Server error:', err);
});

process.on('SIGINT', () => {
  console.log('Shutting down mock MongoDB server...');
  server.close();
  process.exit(0);
});
